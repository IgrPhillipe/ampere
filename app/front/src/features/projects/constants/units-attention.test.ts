import { describe, expect, it } from "vitest";

import { getUnitsPendingAttention } from "./units-attention";

const validation = (pendingCount: number) => ({
	canCalculate: pendingCount === 0,
	pendingCount,
	totalGroups: 2,
	totalUnits: 12,
	totalDeclaredLoadKw: 80,
});

describe("getUnitsPendingAttention", () => {
	it("counts the pending groups in the title", () => {
		expect(getUnitsPendingAttention(validation(2))).toEqual({
			severity: "critical",
			title: "02 pendências nas unidades",
			details: [
				"O projeto foi enviado com grupos que ainda bloqueiam o cálculo",
			],
		});
		expect(getUnitsPendingAttention(validation(1))?.title).toBe(
			"01 pendência nas unidades",
		);
	});

	it("has nothing to say about units without pendings", () => {
		expect(getUnitsPendingAttention(validation(0))).toBeNull();
		expect(getUnitsPendingAttention(undefined)).toBeNull();
	});

	it("leaves the details without a final period", () => {
		const [detail] = getUnitsPendingAttention(validation(3))?.details ?? [];

		expect(detail).not.toMatch(/\.$/);
	});
});
