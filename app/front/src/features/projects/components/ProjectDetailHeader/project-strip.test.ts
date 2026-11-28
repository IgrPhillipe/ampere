import type { ProjectStatus } from "@services/projects";
import { describe, expect, it } from "vitest";

import { makeProjectDetail } from "@/test/fixtures/project-detail";

import {
	type CellOptions,
	cellsOf,
	demandOf,
	detailsOf,
} from "./project-strip";

const designer: CellOptions = {
	reviewing: false,
	correcting: false,
	showReviewer: true,
	metrics: [],
};

const analyst: CellOptions = {
	...designer,
	reviewing: true,
	showReviewer: false,
	metrics: [{ label: "Apontamentos", value: "01 bloqueante" }],
};

const labelsOf = (status: ProjectStatus, options: CellOptions) =>
	cellsOf(makeProjectDetail({ status }), options).map(({ label }) => label);

describe("cellsOf", () => {
	it.each<[ProjectStatus, CellOptions, string[]]>([
		["DRAFT", designer, ["Protocolo", "Normas aplicadas"]],
		[
			"REJECTED",
			designer,
			["Protocolo", "Apontamentos em aberto", "Normas aplicadas"],
		],
		[
			"UNDER_REVIEW",
			designer,
			["Protocolo", "Prazo de retorno", "Normas aplicadas", "Analista"],
		],
		[
			"UNDER_REVIEW",
			analyst,
			["Protocolo", "Prazo de retorno", "Normas aplicadas", "Apontamentos"],
		],
		[
			"UNDER_REVIEW",
			{ ...analyst, showReviewer: true },
			[
				"Protocolo",
				"Prazo de retorno",
				"Normas aplicadas",
				"Apontamentos",
				"Analista",
			],
		],
		[
			"APPROVED",
			designer,
			["Protocolo", "Válido até", "Normas aplicadas", "Demanda aprovada"],
		],
	])("keeps two to five cells on a %s project", (status, options, labels) => {
		expect(labelsOf(status, options)).toEqual(labels);
	});

	it("numbers the version a rejected project is corrected into", () => {
		const [protocol] = cellsOf(
			makeProjectDetail({ status: "REJECTED", reviewCycle: 1 }),
			{ ...designer, correcting: true },
		);

		expect(protocol.value).toBe("2026-1004 v02");
	});
});

describe("demandOf", () => {
	it("words a project without a calculation", () => {
		expect(demandOf({ demandKva: null })).toBe("Sem cálculo");
		expect(demandOf({ demandKva: 61.2 })).toBe("61,2 kVA");
	});
});

describe("detailsOf", () => {
	it("leaves out what the strip already shows", () => {
		const project = makeProjectDetail({ reviewerName: "Alice Analista" });
		const labels = detailsOf(project, false, cellsOf(project, designer)).map(
			({ label }) => label,
		);

		expect(labels).not.toContain("Enviado em");
		expect(labels).not.toContain("Analista");
		expect(labels).toContain("Demanda");
	});

	it("dates the receipt for the analyst", () => {
		const project = makeProjectDetail({ status: "APPROVED" });
		const labels = detailsOf(project, true, cellsOf(project, analyst)).map(
			({ label }) => label,
		);

		expect(labels).toContain("Recebido em");
		expect(labels).not.toContain("Demanda");
	});
});
