import type { Calculation } from "@services/calculation";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
	idleMutation,
	loadedQuery,
	makeFinding,
	makeProjectDetail,
	signInAs,
} from "@/test/fixtures/project-detail";

import { ProjectWorkspaceContext } from "../../components";
import { CalculationPage } from "./CalculationPage";

const state = vi.hoisted(() => ({
	project: undefined as unknown,
	findings: [] as unknown[],
	outdated: false,
}));

const calculation: Calculation = {
	id: "9",
	projectId: "4",
	calculatedAt: "2026-10-20T12:00:00Z",
	standards: {
		main: { name: "DIS-NOR-053", revision: "REV 06" },
		secondary: { name: "DIS-NOR-030", revision: "REV 07" },
	},
	steps: [
		{
			index: 3,
			code: "Dc",
			title: "Demanda das Cargas Comerciais",
			applies: true,
			formula: "a = 158,40",
			details: [],
			valueKva: 158.4,
			reference: null,
		},
	],
	totals: {
		calculatedKva: 158.4,
		minimumKva: 165,
		finalKva: 165,
		minimumApplied: true,
	},
	traceability: {
		voltage: "380/220 V",
		connectionType: "Trifásico",
		entranceStandard: "Coletivo",
		currentAmps: 240.7,
		serviceEntranceBand: null,
		circuits: 1,
		cableSectionMm2: 150,
		breakerAmps: 250,
		breakerPoles: "tripolar",
	},
	composition: [{ code: "Dc", valueKva: 158.4, percent: 100 }],
	checks: [
		{
			code: "EV_NETWORK_STUDY",
			status: "WARNING",
			message: "Recarga acima de 20 kW exige estudo da rede.",
		},
	],
	checksCount: 1,
	warningsCount: 1,
	outdated: false,
	appliedTables: [],
};

vi.mock("@tanstack/react-router", () => ({
	useNavigate: () => vi.fn(),
	Link: ({ children }: { children: ReactNode }) => <a href="/">{children}</a>,
}));

vi.mock("@services/projects", async (importOriginal) => ({
	...(await importOriginal<typeof import("@services/projects")>()),
	useGetProject: () => loadedQuery({ data: state.project }),
}));

vi.mock("@services/project-review", async (importOriginal) => ({
	...(await importOriginal<typeof import("@services/project-review")>()),
	useGetFindingList: () => loadedQuery({ data: state.findings }),
}));

vi.mock("@services/consumer-units", async (importOriginal) => ({
	...(await importOriginal<typeof import("@services/consumer-units")>()),
	useGetConsumerUnitGroupValidation: () =>
		loadedQuery({
			data: {
				canCalculate: true,
				pendingCount: 0,
				totalGroups: 1,
				totalUnits: 48,
				totalDeclaredLoadKw: 144,
			},
		}),
}));

vi.mock("@services/calculation", async (importOriginal) => ({
	...(await importOriginal<typeof import("@services/calculation")>()),
	useGetLatestCalculation: () =>
		loadedQuery({ data: { ...calculation, outdated: state.outdated } }),
	useRunCalculation: () => idleMutation(),
}));

const renderPage = (reviewing: boolean) =>
	render(
		<QueryClientProvider client={new QueryClient()}>
			<ProjectWorkspaceContext
				value={{ reviewing, registrar: reviewing ? { onCheck: vi.fn() } : {} }}
			>
				<CalculationPage projectId="4" />
			</ProjectWorkspaceContext>
		</QueryClientProvider>,
	);

const SECTIONS = [
	"Verificação Automática Concluída",
	"Decomposição do Cálculo",
	"Dimensionamento",
	"Composição das Cargas",
];

/** The page's own sections, in reading order, without the steps inside them. */
const headings = () =>
	screen
		.getAllByRole("heading")
		.map((heading) => heading.textContent)
		.filter((text) => SECTIONS.includes(text ?? ""));

describe("CalculationPage", () => {
	beforeEach(() => {
		signInAs("user");
		state.project = makeProjectDetail();
		state.findings = [];
		state.outdated = false;
	});

	it("keeps the footer and the recalculation away from the manager consulting", () => {
		signInAs("admin");
		state.project = makeProjectDetail({ status: "REJECTED", ownerId: "2" });
		state.outdated = true;
		renderPage(true);

		expect(
			screen.queryByRole("button", { name: /Ir para o Memorial/ }),
		).not.toBeInTheDocument();
		expect(
			screen.queryByRole("button", { name: /Recalcular/ }),
		).not.toBeInTheDocument();
	});

	it("leaves the designer's findings notice out of the analyst's view", () => {
		signInAs("reviewer");
		state.project = makeProjectDetail({ status: "REJECTED" });
		state.findings = [
			makeFinding({
				stage: "CALCULATION",
				status: "OPEN",
				documentType: null,
				calculationStepCode: "Dc",
			}),
		];
		renderPage(true);

		expect(
			screen.queryByRole("heading", { name: /Apontamentos? Nesta Seção/ }),
		).not.toBeInTheDocument();
	});

	it("leads the analyst through the checks, the breakdown and the sizing", () => {
		renderPage(true);

		expect(headings()).toEqual(SECTIONS);
		expect(screen.queryByText("Resultado")).not.toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: "Virar Apontamento" }),
		).toBeVisible();
		expect(
			screen.getByText("Corrente projetada").nextElementSibling,
		).toHaveTextContent("240,7 A");
	});

	it("keeps the result panel for the designer", () => {
		renderPage(false);

		expect(screen.getByText("Resultado")).toBeInTheDocument();
		expect(
			screen.queryByRole("heading", { name: "Dimensionamento" }),
		).not.toBeInTheDocument();
		expect(headings()).toEqual([
			"Decomposição do Cálculo",
			"Composição das Cargas",
			"Verificação Automática Concluída",
		]);
	});
});
