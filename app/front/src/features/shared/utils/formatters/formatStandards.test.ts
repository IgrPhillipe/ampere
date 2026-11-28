import { describe, expect, it } from "vitest";

import { formatStandards } from "./formatStandards";

const standards = [
	{ name: "DIS-NOR-053", revision: "REV 06" },
	{ name: "DIS-NOR-030", revision: "REV 07" },
];

describe("formatStandards", () => {
	it("joins the main standard and the others", () => {
		expect(formatStandards(standards)).toMatchObject({
			label: "DIS-NOR-053 REV 06 e DIS-NOR-030 REV 07",
			main: "DIS-NOR-053 REV 06",
			mainName: "DIS-NOR-053",
			mainRevision: "REV 06",
			others: "e DIS-NOR-030 REV 07",
		});
	});

	it("calls a draft's standards current", () => {
		expect(formatStandards(standards).status).toBe("vigente");
	});

	it("dates the standards fixed at the first submission", () => {
		expect(formatStandards(standards, "2026-10-22T12:00:00Z").status).toBe(
			"fixada em 22/10/2026",
		);
	});

	it("leaves the others out when there is only one standard", () => {
		expect(formatStandards(standards.slice(0, 1))).toMatchObject({
			label: "DIS-NOR-053 REV 06",
			others: undefined,
		});
	});
});
