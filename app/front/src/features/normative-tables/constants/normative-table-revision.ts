import { formatDate, padCount } from "@features/shared";
import type {
	NormativeTable,
	NormativeTableCode,
	NormativeTableRow,
} from "@services/normative-tables";

const numberFormat = new Intl.NumberFormat("pt-BR", {
	maximumFractionDigits: 4,
});

export const formatNormativeNumber = (value: number) =>
	numberFormat.format(value);

/** The revisions count from 1, in the order they took effect. */
export const formatRevision = (number: number) => `Revisão ${padCount(number)}`;

export const formatCount = (count: number, one: string, many: string) =>
	`${padCount(count)} ${count === 1 ? one : many}`;

/** From the approval to the approval of the revision that replaced it. */
export const formatValidity = ({
	status,
	verifiedAt,
	supersededAt,
}: Pick<NormativeTable, "status" | "verifiedAt" | "supersededAt">) => {
	if (!verifiedAt) return null;
	if (supersededAt)
		return `${formatDate(verifiedAt)} a ${formatDate(supersededAt)}`;

	// A superseded revision without its end date would read as still in effect.
	return status === "PUBLISHED"
		? `Desde ${formatDate(verifiedAt)}`
		: `${formatDate(verifiedAt)}, fim não registrado`;
};

/** The band as the printed table says it, like the back end's "25 a 50" or "acima de 100". */
const formatBand = ({ lowerBound, upperBound, label }: NormativeTableRow) => {
	if (label) return label;
	if (upperBound == null)
		return lowerBound == null
			? ""
			: `acima de ${formatNormativeNumber(lowerBound)}`;
	if (lowerBound == null) return `até ${formatNormativeNumber(upperBound)}`;
	if (lowerBound === upperBound) return formatNormativeNumber(upperBound);

	return `${formatNormativeNumber(lowerBound)} a ${formatNormativeNumber(upperBound)}`;
};

/** What the row stands for: its key, its band, or both. */
export const formatRowEntry = (
	row: NormativeTableRow,
	definition?: NormativeTableCode,
) => {
	const key = row.key
		? (definition?.keys.find(({ code }) => code === row.key)?.label ?? row.key)
		: "";
	const band = formatBand(row);

	return [key, band].filter(Boolean).join(", ") || "Linha única";
};

export interface RowValue {
	label: string;
	value: string;
}

export const rowValues = (
	row: NormativeTableRow,
	definition?: NormativeTableCode,
): RowValue[] =>
	[row.value, row.secondValue, row.thirdValue].flatMap((value, index) =>
		value == null
			? []
			: [
					{
						label: definition?.valueLabels[index] ?? `Valor ${index + 1}`,
						value: formatNormativeNumber(value),
					},
				],
	);
