import type { AttentionMessage } from "@components/AttentionIndicator";
import type { NormativeTableListItem } from "@services/normative-tables";

/** The revision the action opens: the draft waiting behind a published one, or the line itself. */
export const getNormativeTableTarget = <
	T extends Pick<NormativeTableListItem, "pendingRevision">,
>(
	table: T,
) => table.pendingRevision ?? table;

/** A draft waits on a second person, so only someone else's draft is a pending task. */
export const getNormativeTableAction = (
	table: Pick<
		NormativeTableListItem,
		"status" | "registeredBy" | "pendingRevision"
	>,
	email: string | undefined,
) => {
	const target = getNormativeTableTarget(table);

	if (target.status !== "DRAFT")
		return { label: "Ver Tabela", required: false };

	const isOwnDraft = target.registeredBy.toLowerCase() === email?.toLowerCase();

	return isOwnDraft
		? { label: "Editar", required: false }
		: { label: "Revisar", required: true };
};

/** The gutter bar: someone else's draft waiting for this person's review. */
export const getNormativeTableAttention = (
	table: Pick<
		NormativeTableListItem,
		"status" | "registeredBy" | "registeredByName" | "pendingRevision"
	>,
	email: string | undefined,
	canReview: boolean,
): AttentionMessage | null =>
	canReview && getNormativeTableAction(table, email).required
		? {
				severity: "warning",
				title: "Aguardando sua revisão",
				details: [
					`Cadastrada por ${getNormativeTableTarget(table).registeredByName}`,
				],
				action: "Confira a revisão para aprová-la.",
			}
		: null;
