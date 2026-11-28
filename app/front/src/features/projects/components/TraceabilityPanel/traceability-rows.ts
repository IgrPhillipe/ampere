import { formatDecimal, formatKva } from "@features/shared";
import type { Calculation } from "@services/calculation";

const OUTSIDE_TABLES = "Com a distribuidora";

const cable = ({ circuits, cableSectionMm2 }: Calculation["traceability"]) =>
	circuits === null || cableSectionMm2 === null
		? OUTSIDE_TABLES
		: `${circuits > 1 ? `${circuits} × ` : ""}${formatDecimal(cableSectionMm2, 0)} mm²`;

const breaker = ({ breakerAmps, breakerPoles }: Calculation["traceability"]) =>
	breakerAmps === null
		? OUTSIDE_TABLES
		: `${formatDecimal(breakerAmps, 0)} A ${breakerPoles}`;

/** The sizing the calculation reaches, label and value, in the order of the norm. */
export const traceabilityRowsOf = (
	calculation: Calculation,
): [string, string][] => [
	["Demanda calculada", formatKva(calculation.totals.calculatedKva)],
	[
		"Mínimo por tensão",
		calculation.totals.minimumKva === null
			? "Fora das Tabelas 1 e 2"
			: formatKva(calculation.totals.minimumKva),
	],
	["Tensão de fornecimento", calculation.traceability.voltage],
	[
		"Corrente projetada",
		`${formatDecimal(calculation.traceability.currentAmps, 1)} A`,
	],
	["Padrão de entrada", calculation.traceability.entranceStandard],
	["Proteção geral", breaker(calculation.traceability)],
	["Ramal de entrada", cable(calculation.traceability)],
];
