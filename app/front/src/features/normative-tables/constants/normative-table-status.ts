import type { NormativeTableStatus } from "@services/normative-tables";

export const normativeTableStatusLabels = {
	DRAFT: "Aguardando Revisão",
	PUBLISHED: "Vigente",
	SUPERSEDED: "Substituída",
} as const satisfies Record<NormativeTableStatus, string>;

export const normativeTableStatusBadgeVariants = {
	DRAFT: "warning",
	PUBLISHED: "success",
	SUPERSEDED: "neutral",
} as const satisfies Record<NormativeTableStatus, string>;

export const pendingRevisionLabel = "Revisão Pendente";

export const pendingRevisionBadgeVariant = "warning";
