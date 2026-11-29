import type { AttentionMessage } from "@components/AttentionIndicator";
import { padCount } from "@features/shared";
import type { GroupValidation } from "@services/consumer-units";

/** What a submitted project's units still owe, for the analyst's line above the groups. */
export const getUnitsPendingAttention = (
	validation: GroupValidation | undefined,
): AttentionMessage | null => {
	const count = validation?.pendingCount ?? 0;
	if (count === 0) return null;

	return {
		severity: "critical",
		title: `${padCount(count)} ${count === 1 ? "pendência nas unidades" : "pendências nas unidades"}`,
		details: ["O projeto foi enviado com grupos que ainda bloqueiam o cálculo"],
	};
};
