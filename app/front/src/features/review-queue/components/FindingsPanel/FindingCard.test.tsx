import type { FindingReferenceOptions } from "@features/projects";
import type { Finding } from "@services/project-review";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { FindingActions, FindingCard } from "./FindingCard";

const finding: Finding = {
	id: "1",
	projectId: "4",
	severity: "ADJUSTMENT",
	stage: "DOCUMENTS",
	consumerUnitGroupId: null,
	calculationStepCode: null,
	documentType: "ART",
	description: "Atualizar a data da ART.",
	standardItem: null,
	authorId: "2",
	authorName: "Admin Teste",
	createdAt: "2026-10-04T13:00:00Z",
	version: 1,
	status: "OPEN",
	response: null,
	respondedAt: null,
};

const referenceOptions: FindingReferenceOptions = {
	PROJECT_DATA: {},
	CONSUMER_UNITS: {},
	CALCULATION: {},
	DOCUMENTS: { ART: "ART" },
};

const renderCard = (overrides: Partial<Finding>, reservation = false) =>
	render(
		<FindingCard
			finding={{ ...finding, ...overrides }}
			reservation={reservation}
			referenceOptions={referenceOptions}
		/>,
	);

const renderActions = (overrides: Partial<Finding>) =>
	render(
		<FindingActions
			finding={{ ...finding, ...overrides }}
			index={3}
			onEdit={vi.fn()}
			onDelete={vi.fn()}
			onResolve={vi.fn()}
		/>,
	);

describe("FindingCard", () => {
	it("reads an unresolved finding of an approved project as a reservation", () => {
		renderCard({}, true);

		expect(screen.getByText("Ressalva")).toBeInTheDocument();
		expect(
			screen.getByText("Ressalva da aprovação: o projetista não responde."),
		).toBeInTheDocument();
		expect(screen.queryByText("Aberto")).not.toBeInTheDocument();
	});

	it("shows the designer's answer without acting on it", () => {
		renderCard({
			status: "FIXED",
			response: "Data atualizada.",
			respondedAt: "2026-10-06T12:00:00Z",
		});

		expect(screen.getByText("Data atualizada.")).toBeInTheDocument();
		expect(screen.queryByRole("button")).not.toBeInTheDocument();
	});
});

describe("FindingActions", () => {
	it("edits or deletes a draft", () => {
		renderActions({ status: "DRAFT" });

		expect(
			screen.getByRole("button", { name: "Editar apontamento 03" }),
		).toHaveTextContent("Editar");
		expect(
			screen.getByRole("button", { name: "Excluir apontamento 03" }),
		).toHaveTextContent("Excluir");
	});

	it("accepts a finding the designer never answered", () => {
		renderActions({});

		expect(
			screen.getByRole("button", { name: "Aceitar apontamento 03" }),
		).toHaveTextContent("Aceitar");
		expect(
			screen.queryByRole("button", { name: /^Reabrir/ }),
		).not.toBeInTheDocument();
	});

	it("accepts the correction of an answered finding or reopens it", () => {
		renderActions({
			status: "FIXED",
			response: "Data atualizada.",
			respondedAt: "2026-10-06T12:00:00Z",
		});

		expect(
			screen.getByRole("button", {
				name: "Aceitar Correção do apontamento 03",
			}),
		).toHaveTextContent("Aceitar Correção");
		expect(
			screen.getByRole("button", { name: "Reabrir apontamento 03" }),
		).toHaveTextContent("Reabrir");
	});
});
