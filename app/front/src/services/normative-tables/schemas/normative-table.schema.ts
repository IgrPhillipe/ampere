import { apiResponseSchema } from "@features/shared";
import { z } from "zod";

export const normativeStandardSchema = z.enum(["DIS-NOR-053", "DIS-NOR-030"]);

export type NormativeStandard = z.infer<typeof normativeStandardSchema>;

export const normativeTableSortSchema = z.enum([
	"code",
	"registeredAt",
	"verifiedAt",
]);

export type NormativeTableSort = z.infer<typeof normativeTableSortSchema>;

export const normativeTableStatusSchema = z.enum([
	"DRAFT",
	"PUBLISHED",
	"SUPERSEDED",
]);

export type NormativeTableStatus = z.infer<typeof normativeTableStatusSchema>;

export const normativeTableKeySchema = z.object({
	code: z.string(),
	label: z.string(),
});

export type NormativeTableKey = z.infer<typeof normativeTableKeySchema>;

export const normativeTableCodeSchema = z.object({
	code: z.string(),
	standard: normativeStandardSchema,
	identification: z.string(),
	title: z.string(),
	item: z.string(),
	page: z.string(),
	keys: z.array(normativeTableKeySchema),
	// Null means the table is looked up by key only, without ranges.
	argumentLabel: z.string().nullable(),
	valueLabels: z.array(z.string()).min(1).max(3),
});

export type NormativeTableCode = z.infer<typeof normativeTableCodeSchema>;

export const normativeTableRowSchema = z.object({
	key: z.string().nullish(),
	lowerBound: z.number().nullish(),
	upperBound: z.number().nullish(),
	value: z.number(),
	secondValue: z.number().nullish(),
	thirdValue: z.number().nullish(),
	label: z.string().nullish(),
});

export type NormativeTableRow = z.infer<typeof normativeTableRowSchema>;

export const normativeTableSchema = z.object({
	id: z.string(),
	standard: z.object({ name: z.string(), revision: z.string() }),
	code: z.string(),
	title: z.string(),
	identification: z.string(),
	item: z.string(),
	page: z.string(),
	version: z.number().int().nonnegative(),
	status: normativeTableStatusSchema,
	rowCount: z.number().int().nonnegative(),
	// The e-mails tell who may publish; the names are what the screen shows.
	registeredBy: z.string(),
	registeredByName: z.string(),
	registeredAt: z.string(),
	verifiedBy: z.string().nullish(),
	verifiedByName: z.string().nullish(),
	verifiedAt: z.string().nullish(),
	// Set when a newer revision took effect, which ends this one's validity.
	supersededAt: z.string().nullish(),
	rows: z.array(normativeTableRowSchema).optional(),
});

export type NormativeTable = z.infer<typeof normativeTableSchema>;

/** One line per table code: the revision it shows and the draft still waiting for review. */
export const normativeTableListItemSchema = normativeTableSchema.extend({
	revisionCount: z.number().int().positive(),
	pendingRevision: normativeTableSchema.nullish(),
});

export type NormativeTableListItem = z.infer<
	typeof normativeTableListItemSchema
>;

export const normativeTableRowChangeSchema = z.object({
	before: normativeTableRowSchema,
	after: normativeTableRowSchema,
});

export type NormativeTableRowChange = z.infer<
	typeof normativeTableRowChangeSchema
>;

/** Rows paired by key and band: a band that moved is one removed and one included. */
export const normativeTableComparisonSchema = z.object({
	from: normativeTableSchema,
	to: normativeTableSchema,
	included: z.array(normativeTableRowSchema),
	removed: z.array(normativeTableRowSchema),
	changed: z.array(normativeTableRowChangeSchema),
});

export type NormativeTableComparison = z.infer<
	typeof normativeTableComparisonSchema
>;

export const normativeTableComparisonResponseSchema = apiResponseSchema(
	normativeTableComparisonSchema,
);

export const normativeTableCodeListResponseSchema = apiResponseSchema(
	z.array(normativeTableCodeSchema),
);

export type NormativeTableCodeListResponse = z.infer<
	typeof normativeTableCodeListResponseSchema
>;

export const normativeTableListResponseSchema = apiResponseSchema(
	z.array(normativeTableListItemSchema),
);

export type NormativeTableListResponse = z.infer<
	typeof normativeTableListResponseSchema
>;

export const normativeTableRevisionListResponseSchema = apiResponseSchema(
	z.array(normativeTableSchema),
);

export type NormativeTableRevisionListResponse = z.infer<
	typeof normativeTableRevisionListResponseSchema
>;

export const normativeTableResponseSchema =
	apiResponseSchema(normativeTableSchema);

export type NormativeTableResponse = z.infer<
	typeof normativeTableResponseSchema
>;
