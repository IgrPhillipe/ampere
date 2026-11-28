import type {
	NormativeTable,
	NormativeTableListItem,
} from "@services/normative-tables";

/** The Quadro 37 in effect, typed by the admin and approved by the verifier. */
export const makeNormativeTable = (
	overrides: Partial<NormativeTable> = {},
): NormativeTable => ({
	id: "1",
	standard: { name: "DIS-NOR-053", revision: "REV 06" },
	code: "Q37_SAFETY_FACTOR",
	title: "Fator de segurança",
	identification: "Quadro 37",
	item: "Anexo I, item 5",
	page: "108",
	version: 0,
	status: "PUBLISHED",
	rowCount: 1,
	registeredBy: "admin@ampere.com",
	registeredByName: "Ana Gestora",
	registeredAt: "2026-07-01T12:00:00Z",
	verifiedBy: "conferente@ampere.com",
	verifiedByName: "Bruno Conferente",
	verifiedAt: "2026-07-10T12:00:00Z",
	...overrides,
});

export const makeNormativeTableListItem = (
	overrides: Partial<NormativeTableListItem> = {},
): NormativeTableListItem => ({
	...makeNormativeTable(),
	revisionCount: 1,
	pendingRevision: null,
	...overrides,
});
