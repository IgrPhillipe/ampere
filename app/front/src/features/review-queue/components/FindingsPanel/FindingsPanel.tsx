import { ConclusionField } from "@components/ConclusionField";
import { SectionHeading } from "@components/SectionHeading";
import { Button } from "@components/ui/button";
import { Skeleton } from "@components/ui/skeleton";
import {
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
import { useEffect, useRef, useState } from "react";

import type { FindingFormValues } from "../../schemas";
import type { FindingEditor } from "../../types";
import { isDraftFinding } from "../ReviewDecision/review-decision";
import {
	FindingActions,
	FindingCard,
	type FindingCardActions,
} from "./FindingCard";
import { FindingForm } from "./FindingForm";

const rowId = (finding: Pick<Finding, "id">) => `apontamento-${finding.id}`;
const composerId = "novo-apontamento";

interface FindingsPanelProps extends FindingCardActions {
	findings?: Finding[];
	isLoading?: boolean;
	editable: boolean;
	/** On an approved project, the unresolved findings are reservations. */
	project?: Pick<ProjectDetail, "status">;
	editor: FindingEditor;
	currentStage?: FindingStage;
	autoFocusForm?: boolean;
	referenceOptions: FindingReferenceOptions;
	isSaving: boolean;
	pendingId?: string;
	/** The finding just registered: focus goes to its row and the list announces it. */
	createdId?: string;
	onStart: () => void;
	onSubmit: (values: FindingFormValues) => void;
	onCancelEdit: () => void;
	onDraftChange?: (values: Partial<FindingFormValues>) => void;
	/** Warnings of the automatic checks; shown as the screen's conclusion when given. */
	triageAlerts?: number;
	/** `below` spreads the list and the composer side by side under the section. */
	placement?: "side" | "below";
	className?: string;
}

export const FindingsPanel = ({
	findings,
	isLoading = false,
	editable,
	project,
	editor,
	currentStage,
	autoFocusForm = false,
	referenceOptions,
	isSaving,
	pendingId,
	createdId,
	onStart,
	onSubmit,
	onCancelEdit,
	onDraftChange,
	triageAlerts,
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
	// A finding edited from another section keeps its list open.
	const editingElsewhere = elsewhere.some(
		(finding) => finding.id === editingId,
	);
	const reservationOf = (finding: Finding) =>
		project ? isReservation(finding, project) : false;

	const [showsElsewhere, setShowsElsewhere] = useState(false);
	const elsewhereOpen = showsElsewhere || editingElsewhere;
	const [openedId, setOpenedId] = useState<string | null>(null);
	const opened = findings?.find((finding) => finding.id === openedId);
	const trigger = useRef<HTMLButtonElement>(null);
	// Where focus returns once the composer closes: its trigger, or the edited row's Editar.
	const returnFocus = useRef<string | null>(null);

	useEffect(() => {
		if (editor.mode !== "idle" || !returnFocus.current) return;

		const target = returnFocus.current;
		returnFocus.current = null;
		(document.getElementById(target) ?? trigger.current)?.focus();
	}, [editor]);

	// A finding registered for another section opens that list once, where it first shows up.
	const [revealedId, setRevealedId] = useState<string>();
	if (
		createdId &&
		revealedId !== createdId &&
		findings?.some((finding) => finding.id === createdId)
	) {
		setRevealedId(createdId);
		if (elsewhere.some((finding) => finding.id === createdId)) {
			setShowsElsewhere(true);
		}
	}

	const focusedCreated = useRef<string | undefined>(undefined);

	useEffect(() => {
		if (!createdId || focusedCreated.current === createdId) return;

		const row = document.getElementById(rowId({ id: createdId }));
		if (!row) return;

		focusedCreated.current = createdId;
		row.focus();
	}, [createdId, findings]);

	// A row edited from another section stays reachable once the form closes.
	const keepEditedRowOpen = () => {
		if (editingElsewhere) setShowsElsewhere(true);
	};

	const submit = (values: FindingFormValues) => {
		keepEditedRowOpen();
		// A saved edit goes back to its row; a new one to the trigger until its row arrives.
		returnFocus.current =
			editor.mode === "edit"
				? `${rowId({ id: editor.findingId })}-editar`
				: "novo-apontamento-botao";
		onSubmit(values);
	};

	const cancel = () => {
		keepEditedRowOpen();
		returnFocus.current =
			editor.mode === "edit"
				? `${rowId({ id: editor.findingId })}-editar`
				: "novo-apontamento-botao";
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

	const renderList = (items: Finding[]) => (
		<ul className="flex flex-col">
			{items.map((finding, position) =>
				finding.id === editingId ? (
					<li key={finding.id} className="border-b border-border">
						{form}
					</li>
				) : (
					<FindingRow
						key={finding.id}
						id={rowId(finding)}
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
									pendingId={pendingId}
									{...actions}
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

	const list =
		isLoading || !findings ? (
			<div aria-busy="true" className="flex flex-col gap-3 pt-4">
				<Skeleton className="h-5 w-40" />
				<Skeleton className="h-16 w-full" />
			</div>
		) : (
			<>
				<section aria-label="Nesta Seção" className="flex flex-col pt-4">
					{inSection.length === 0 ? (
						<p className="border-b border-border py-4 text-sm text-muted-foreground">
							{currentStage
								? "Nenhum apontamento nesta seção."
								: "Nenhum apontamento registrado."}
						</p>
					) : (
						renderList(inSection)
					)}
				</section>

				{elsewhere.length > 0 ? (
					<section
						aria-labelledby="outras-secoes-titulo"
						className="flex flex-col pt-4"
					>
						<h3 id="outras-secoes-titulo">
							<button
								type="button"
								aria-expanded={elsewhereOpen}
								aria-controls="outras-secoes-lista"
								onClick={() => setShowsElsewhere((shows) => !shows)}
								className={cn(
									subheading,
									"flex w-full items-center justify-between gap-3 py-1.5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
								)}
							>
								Outras Seções {padCount(elsewhere.length)}
								<ChevronDown
									aria-hidden="true"
									className={cn(
										"size-3.5 transition-transform",
										elsewhereOpen && "rotate-180",
									)}
								/>
							</button>
						</h3>
						<div id="outras-secoes-lista">
							{elsewhereOpen ? renderList(elsewhere) : null}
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
					id="novo-apontamento-botao"
					type="button"
					variant="link"
					className="h-auto self-start px-0"
					aria-expanded={false}
					aria-controls={composerId}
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
			{triageAlerts !== undefined && placement === "side" ? (
				<ConclusionField
					label="Triagem automática"
					value={padCount(triageAlerts)}
					caption={
						triageAlerts === 1
							? "Alerta para conferência humana"
							: "Alertas para conferência humana"
					}
					className="mb-9.5"
				/>
			) : null}

			<div className="flex flex-col">
				<SectionHeading
					id="apontamentos-titulo"
					meta={
						findings
							? currentStage
								? `Nesta Seção ${padCount(inSection.length)}`
								: padCount(findings.length)
							: undefined
					}
				>
					Apontamentos
				</SectionHeading>
				{/* Kept mounted so the announcement is heard when the text arrives. */}
				{editable ? (
					<p role="status" className="sr-only">
						{/* A new node per finding, so every registration is announced again. */}
						{createdId ? (
							<span key={createdId}>Apontamento registrado.</span>
						) : null}
					</p>
				) : null}
				{list}
			</div>

			{/* One place in the tree for both placements, so the history never remounts a draft. */}
			{composer ? (
				<div
					id={composerId}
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
