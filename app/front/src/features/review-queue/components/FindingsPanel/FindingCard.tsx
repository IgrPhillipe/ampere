import { Button } from "@components/ui/button";
import {
	describeFindingReference,
	FindingAnswer,
	type FindingReferenceOptions,
	FindingSummary,
} from "@features/projects";
import { padCount } from "@features/shared";
import type {
	Finding,
	FindingResolution,
	FindingStatus,
} from "@services/project-review";

import { isDraftFinding } from "../ReviewDecision/review-decision";
import { findingEditButtonId } from "./finding-focus-ids";

const designerAnswers = {
	DRAFT: null,
	OPEN: "Sem resposta do projetista.",
	FIXED: "O projetista marcou o apontamento como corrigido.",
	CONTESTED: "O projetista contestou o apontamento.",
	RESOLVED: null,
} as const satisfies Record<FindingStatus, string | null>;

export interface FindingCardActions {
	onEdit: (finding: Finding) => void;
	onDelete: (finding: Finding) => void;
	onResolve: (finding: Finding, resolution: FindingResolution) => void;
}

interface FindingActionsProps extends FindingCardActions {
	finding: Finding;
	/** The row's number in its list, which names each action. */
	index: number;
	pendingId?: string;
}

/** The row's own actions: edit or delete a draft, accept or reopen what the designer answered. */
export const FindingActions = ({
	finding,
	index,
	pendingId,
	onEdit,
	onDelete,
	onResolve,
}: FindingActionsProps) => {
	const isPending = pendingId === finding.id;
	const link = "h-auto px-0";
	// The visible text comes first, so a voice command still reaches the action.
	const named = (action: string, joiner = "") =>
		`${action} ${joiner}apontamento ${padCount(index)}`;

	if (isDraftFinding(finding)) {
		return (
			<>
				<Button
					id={findingEditButtonId(finding.id)}
					type="button"
					variant="link"
					size="sm"
					className={link}
					aria-label={named("Editar")}
					disabled={isPending}
					onClick={() => onEdit(finding)}
				>
					Editar
				</Button>
				<Button
					type="button"
					variant="destructive-ghost"
					size="sm"
					className={link}
					aria-label={named("Excluir")}
					disabled={isPending}
					onClick={() => onDelete(finding)}
				>
					Excluir
				</Button>
			</>
		);
	}

	return (
		<>
			{finding.status === "RESOLVED" ? null : (
				<Button
					type="button"
					variant="link"
					size="sm"
					className={link}
					aria-label={
						finding.respondedAt
							? named("Aceitar Correção", "do ")
							: named("Aceitar")
					}
					disabled={isPending}
					onClick={() => onResolve(finding, "ACCEPT")}
				>
					{finding.respondedAt ? "Aceitar Correção" : "Aceitar"}
				</Button>
			)}
			{finding.status === "OPEN" ? null : (
				<Button
					type="button"
					variant="link"
					size="sm"
					className={link}
					aria-label={named("Reabrir")}
					disabled={isPending}
					onClick={() => onResolve(finding, "REOPEN")}
				>
					Reabrir
				</Button>
			)}
		</>
	);
};

interface FindingCardProps {
	finding: Finding;
	/** An adjustment the approval left unresolved: the designer does not answer it. */
	reservation?: boolean;
	referenceOptions: FindingReferenceOptions;
}

/** The whole finding with the designer's answer, for reading what the row cuts short. */
export const FindingCard = ({
	finding,
	reservation = false,
	referenceOptions,
}: FindingCardProps) => (
	<div className="flex flex-col gap-4">
		<FindingSummary
			finding={finding}
			reference={describeFindingReference(finding, referenceOptions)}
			showVersion={!isDraftFinding(finding)}
			reservation={reservation}
		/>

		<FindingAnswer
			title="Resposta do Projetista"
			text={finding.response}
			fallback={
				reservation
					? "Ressalva da aprovação: o projetista não responde."
					: (designerAnswers[finding.status] ?? undefined)
			}
			respondedAt={finding.respondedAt}
		/>
	</div>
);
