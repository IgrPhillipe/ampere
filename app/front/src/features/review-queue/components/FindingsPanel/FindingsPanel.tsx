import { SectionHeading } from "@components/SectionHeading";
import { Button } from "@components/ui/button";
import { Skeleton } from "@components/ui/skeleton";
import {
	type AsidePlacement,
	describeFindingReference,
	FindingDialog,
	type FindingReferenceOptions,
	FindingRow,
	isReservation,
} from "@features/projects";
import { padCount } from "@features/shared";
import { cn } from "@lib/utils";
import type { Finding, FindingStage } from "@services/project-review";
import type { ProjectDetail } from "@services/projects";
import { ChevronDown, Plus } from "lucide-react";
import { type ReactNode, useState } from "react";

import { useFindingFocus } from "../../hooks/useFindingFocus";
import type { FindingFormValues } from "../../schemas";
import type { FindingEditor, FindingOutcome } from "../../types";
import { isDraftFinding } from "../ReviewDecision/review-decision";
import {
	FindingActions,
	FindingCard,
	type FindingCardActions,
} from "./FindingCard";
import { FindingForm } from "./FindingForm";
import { COMPOSER_TRIGGER_ID, findingRowId } from "./finding-focus-ids";

const OUTCOME_MESSAGES = {
	created: "Apontamento registrado.",
	accepted: "Correção aceita.",
	reopened: "Apontamento reaberto.",
	deleted: "Apontamento excluído.",
} as const satisfies Record<FindingOutcome["kind"], string>;

interface FindingsPanelProps extends FindingCardActions {
	findings?: Finding[];
	isLoading?: boolean;
	/** The list failed to load: a retry takes the skeleton's place. */
	isError?: boolean;
	onRetry?: () => void;
	editable: boolean;
	/** On an approved project, the unresolved findings are reservations. */
	project?: Pick<ProjectDetail, "status">;
	editor: FindingEditor;
	currentStage?: FindingStage;
	autoFocusForm?: boolean;
	referenceOptions: FindingReferenceOptions;
	isSaving: boolean;
	pendingId?: string;
	/** What just happened to a finding: the focus follows it and the list announces it. */
	outcome?: FindingOutcome;
	onStart: () => void;
	onSubmit: (values: FindingFormValues) => void;
	onCancelEdit: () => void;
	onDraftChange?: (values: Partial<FindingFormValues>) => void;
	/** The screen's conclusion above the list, such as the automatic triage. */
	conclusion?: ReactNode;
	/** `below` spreads the list and the composer side by side under the section. */
	placement?: AsidePlacement;
	className?: string;
}

export const FindingsPanel = ({
	findings,
	isLoading = false,
	isError = false,
	onRetry,
	editable,
	project,
	editor,
	currentStage,
	autoFocusForm = false,
	referenceOptions,
	isSaving,
	pendingId,
	outcome,
	onStart,
	onSubmit,
	onCancelEdit,
	onDraftChange,
	conclusion,
	placement = "side",
	className,
	...actions
}: FindingsPanelProps) => {
	const inSection = currentStage
		? (findings?.filter((finding) => finding.stage === currentStage) ?? [])
		: (findings ?? []);
	const elsewhere = currentStage
		? (findings?.filter((finding) => finding.stage !== currentStage) ?? [])
		: [];
	const editingId = editor.mode === "edit" ? editor.findingId : undefined;
	const reservationOf = (finding: Finding) =>
		project ? isReservation(finding, project) : false;

	const {
		elsewhereOpen,
		toggleElsewhere,
		trigger,
		closeComposer,
		beforeDelete,
	} = useFindingFocus({ editor, findings, elsewhere, outcome });
	const [openedId, setOpenedId] = useState<string | null>(null);
	const opened = findings?.find((finding) => finding.id === openedId);

	const submit = (values: FindingFormValues) => {
		closeComposer();
		onSubmit(values);
	};

	const cancel = () => {
		closeComposer();
		onCancelEdit();
	};

	const form =
		editor.mode === "idle" ? null : (
			// A new key replays the highlight each time another section fills the form.
			<section
				key={autoFocusForm ? editor.key : "idle"}
				aria-labelledby="formulario-apontamento-titulo"
				className={cn(
					"-mx-3 px-3 py-3",
					autoFocusForm && "motion-safe:animate-highlight",
				)}
			>
				<h3
					id="formulario-apontamento-titulo"
					className="mb-4 text-base font-medium text-foreground"
				>
					{editor.mode === "edit" ? "Editar Apontamento" : "Novo Apontamento"}
				</h3>
				<FindingForm
					key={editor.key}
					values={editor.values}
					isEditing={editor.mode === "edit"}
					followsTab={editor.mode === "create" && !editor.linked}
					currentStage={currentStage}
					referenceOptions={referenceOptions}
					isPending={isSaving}
					autoFocus={autoFocusForm}
					onSubmit={submit}
					onCancel={cancel}
					onChange={onDraftChange}
				/>
			</section>
		);

	/** `titleId` takes the focus when the list's last row is deleted. */
	const renderList = (items: Finding[], titleId: string) => (
		<ul className="flex flex-col">
			{items.map((finding, position) =>
				finding.id === editingId ? (
					<li key={finding.id} className="border-b border-border">
						{form}
					</li>
				) : (
					<FindingRow
						key={finding.id}
						id={findingRowId(finding.id)}
						finding={finding}
						index={position + 1}
						reference={describeFindingReference(finding, referenceOptions)}
						showVersion={!isDraftFinding(finding)}
						reservation={reservationOf(finding)}
						onOpen={() => setOpenedId(finding.id)}
						actions={
							editable ? (
								<FindingActions
									finding={finding}
									index={position + 1}
									pendingId={pendingId}
									{...actions}
									onDelete={(deleted) => {
										const next = items[position + 1];
										beforeDelete(
											deleted,
											next ? findingRowId(next.id) : titleId,
										);
										actions.onDelete(deleted);
									}}
								/>
							) : undefined
						}
					/>
				),
			)}
		</ul>
	);

	const subheading =
		"font-mono text-2xs tracking-[0.11em] text-faint-foreground uppercase";

	const list = isError ? (
		<div className="flex flex-col items-start gap-3 border-b border-border py-4">
			<p className="text-sm text-muted-foreground">
				Não foi possível carregar os apontamentos.
			</p>
			<Button type="button" variant="outline" size="sm" onClick={onRetry}>
				Tentar Novamente
			</Button>
		</div>
	) : isLoading || !findings ? (
		<div aria-busy="true" className="flex flex-col gap-3 pt-4">
			<Skeleton className="h-5 w-40" />
			<Skeleton className="h-16 w-full" />
		</div>
	) : (
		<>
			<section
				aria-labelledby={currentStage ? "nesta-secao-titulo" : undefined}
				className="flex flex-col pt-4"
			>
				{/* Read like "Outras Seções"; the focus lands here when the list empties. */}
				{currentStage ? (
					<h3
						id="nesta-secao-titulo"
						tabIndex={-1}
						className={cn(subheading, "py-1.5 focus:outline-none")}
					>
						Nesta Seção {padCount(inSection.length)}
					</h3>
				) : null}
				{inSection.length === 0 ? (
					<p className="border-b border-border py-4 text-sm text-muted-foreground">
						{currentStage
							? "Nenhum apontamento nesta seção."
							: "Nenhum apontamento registrado."}
					</p>
				) : (
					renderList(
						inSection,
						currentStage ? "nesta-secao-titulo" : "apontamentos-titulo",
					)
				)}
			</section>

			{elsewhere.length > 0 ? (
				<section
					aria-labelledby="outras-secoes-titulo"
					className="flex flex-col pt-4"
				>
					<h3 id="outras-secoes-titulo">
						<button
							id="outras-secoes-botao"
							type="button"
							aria-expanded={elsewhereOpen}
							aria-controls="outras-secoes-lista"
							onClick={toggleElsewhere}
							className={cn(
								subheading,
								"group/others flex w-full items-center justify-between gap-3 py-1.5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
							)}
						>
							Outras Seções {padCount(elsewhere.length)}
							<ChevronDown
								aria-hidden="true"
								className="size-3.5 transition-transform group-aria-expanded/others:rotate-180"
							/>
						</button>
					</h3>
					<div id="outras-secoes-lista">
						{elsewhereOpen
							? renderList(elsewhere, "outras-secoes-botao")
							: null}
					</div>
				</section>
			) : null}
		</>
	);

	const composer =
		editable && editor.mode !== "edit" ? (
			editor.mode === "create" ? (
				form
			) : (
				<Button
					ref={trigger}
					id={COMPOSER_TRIGGER_ID}
					type="button"
					variant="link"
					className="h-auto self-start px-0"
					onClick={onStart}
				>
					<Plus aria-hidden="true" />
					Novo Apontamento
				</Button>
			)
		) : null;

	return (
		<aside
			aria-labelledby="apontamentos-titulo"
			className={cn(
				"flex flex-col px-6 py-8 md:px-10",
				// The side column is 22rem at lg, so the form keeps a usable width.
				placement === "side" && "lg:px-6 xl:px-10",
				placement === "below" &&
					"@container lg:grid lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start lg:gap-x-12",
				className,
			)}
		>
			{conclusion ? <div className="mb-9.5">{conclusion}</div> : null}

			<div className="flex flex-col">
				<SectionHeading
					id="apontamentos-titulo"
					tabIndex={-1}
					meta={findings ? padCount(findings.length) : undefined}
				>
					Apontamentos
				</SectionHeading>
				{/* Kept mounted so the announcement is heard when the text arrives. */}
				{editable ? (
					<p role="status" className="sr-only">
						{/* A new node per outcome, so a repeated one is announced again. */}
						{outcome ? (
							<span key={outcome.key}>{OUTCOME_MESSAGES[outcome.kind]}</span>
						) : null}
					</p>
				) : null}
				{list}
			</div>

			{/* One place in the tree for both placements, so the history never remounts a draft. */}
			{composer ? (
				<div
					className={cn(
						"flex flex-col",
						placement === "side" ? "pt-4" : "pt-9.5 lg:pt-0",
					)}
				>
					{composer}
				</div>
			) : null}

			<FindingDialog
				finding={opened}
				referenceOf={(finding) =>
					describeFindingReference(finding, referenceOptions)
				}
				onClose={() => setOpenedId(null)}
			>
				{(finding) => (
					<FindingCard
						finding={finding}
						reservation={reservationOf(finding)}
						referenceOptions={referenceOptions}
					/>
				)}
			</FindingDialog>
		</aside>
	);
};
