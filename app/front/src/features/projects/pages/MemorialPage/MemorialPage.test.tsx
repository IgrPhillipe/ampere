import type { Calculation } from "@services/calculation";
import type { ProjectVersion } from "@services/project-versions";
import type { ProjectStatus } from "@services/projects";
import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { httpErrorOf } from "@/test/fixtures/http-error";
import {
	idleMutation,
	loadedQuery,
	makeProjectDetail,
	signInAs,
} from "@/test/fixtures/project-detail";

import { ProjectWorkspaceContext } from "../../components";
import { MemorialPage } from "./MemorialPage";

const state = vi.hoisted(() => ({
	status: "UNDER_REVIEW" as ProjectStatus,
	calculation: "pending" as "pending" | "none" | "ready",
	memorialError: null as unknown,
	exportMutate: vi.fn(),
	download: vi.fn(),
	versions: undefined as ProjectVersion[] | undefined,
	versionsFailed: false,
	versionsEnabled: [] as boolean[],
	versionsRefetch: vi.fn(),
}));

vi.mock("@services/projects", async (importOriginal) => ({
	...(await importOriginal<typeof import("@services/projects")>()),
	useGetProject: () =>
		loadedQuery({ data: makeProjectDetail({ status: state.status }) }),
}));

vi.mock("@services/calculation", async (importOriginal) => ({
	...(await importOriginal<typeof import("@services/calculation")>()),
	useGetLatestCalculation: () => {
		if (state.calculation === "none") return loadedQuery({ data: null });
		if (state.calculation === "ready")
			return loadedQuery({ data: readyCalculation });
		return { ...loadedQuery(undefined), isPending: true };
	},
	useExportCalculationSpreadsheet: () =>
		idleMutation({ mutate: state.exportMutate }),
}));

vi.mock("@features/shared", async (importOriginal) => ({
	...(await importOriginal<typeof import("@features/shared")>()),
	downloadFile: (...args: unknown[]) => state.download(...args),
}));

const readyCalculation = {
	totals: { finalKva: 46 },
	traceability: { currentAmps: 70, breakerAmps: null, cableSectionMm2: null },
} as unknown as Calculation;

vi.mock("@services/submission", async (importOriginal) => ({
	...(await importOriginal<typeof import("@services/submission")>()),
	useGetMemorial: () =>
		state.memorialError
			? { ...loadedQuery(undefined), isError: true, error: state.memorialError }
			: { ...loadedQuery(undefined), isPending: true, error: null },
	useGetSubmission: () => ({ ...loadedQuery(undefined), isPending: true }),
}));

vi.mock("@services/project-versions", async (importOriginal) => ({
	...(await importOriginal<typeof import("@services/project-versions")>()),
	useGetProjectVersionList: (
		_projectId: string,
		{ enabled = true }: { enabled?: boolean } = {},
	) => {
		state.versionsEnabled.push(enabled);
		if (state.versionsFailed)
			return {
				...loadedQuery(undefined),
				isError: true,
				refetch: state.versionsRefetch,
			};
		return state.versions && enabled
			? loadedQuery({ data: state.versions })
			: { ...loadedQuery(undefined), isPending: true };
	},
}));

vi.mock("../../components", async (importOriginal) => ({
	...(await importOriginal<typeof import("../../components")>()),
	SubmissionChecklistPanel: () => <p>Checagem Antes do Envio</p>,
}));

vi.mock("@tanstack/react-router", async (importOriginal) => ({
	...(await importOriginal<typeof import("@tanstack/react-router")>()),
	useNavigate: () => vi.fn(),
	Link: ({ children }: { children: ReactNode }) => <a href="/">{children}</a>,
}));

const versionOf = (number: number): ProjectVersion => ({
	number,
	submittedAt: `2026-08-2${number}T12:00:00Z`,
	authorName: "Ana Lima",
	changeSummary: null,
	demandKva: 46,
	documents: [],
	memorialSha256: "a".repeat(64),
	verificationCode: `7F3A-91C2-04BD-2E7${number}`,
	approvalMemorial: null,
});

describe("MemorialPage", () => {
	beforeEach(() => {
		state.status = "UNDER_REVIEW";
		state.calculation = "pending";
		state.memorialError = null;
		state.exportMutate.mockReset();
		state.download.mockReset();
		state.versions = undefined;
		state.versionsFailed = false;
		state.versionsEnabled = [];
		state.versionsRefetch.mockClear();
	});

	it("labels a submitted memorial neither preview nor official until the versions arrive", () => {
		render(<MemorialPage projectId="4" />);

		expect(
			screen.getByRole("heading", { name: "Memorial" }),
		).toBeInTheDocument();
		expect(screen.queryByText(/Prévia/)).not.toBeInTheDocument();
	});

	it("keeps spreadsheet export disabled when the project has no calculation", () => {
		state.calculation = "none";
		render(<MemorialPage projectId="4" />);

		expect(
			screen.getByRole("button", { name: "Exportar Planilha" }),
		).toBeDisabled();
	});

	it("downloads the spreadsheet of the latest calculation", () => {
		state.calculation = "ready";
		const file = new Blob(["xlsx"]);
		state.exportMutate.mockImplementation((_projectId, options) =>
			options.onSuccess({ blob: file, filename: "2026-1008-calculo.xlsx" }),
		);
		render(<MemorialPage projectId="4" />);

		fireEvent.click(screen.getByRole("button", { name: "Exportar Planilha" }));

		expect(state.exportMutate).toHaveBeenCalledWith("4", expect.anything());
		expect(state.download).toHaveBeenCalledWith(file, "2026-1008-calculo.xlsx");
	});

	it.each([
		["outdated", 409, "Recalcule a demanda antes de gerar o memorial"],
		["failed", 500, "Não foi possível gerar o memorial"],
	])("keeps the spreadsheet export disabled when the memorial is %s", async (_case, status, title) => {
		state.calculation = "ready";
		state.memorialError = await httpErrorOf(status, { status });
		render(<MemorialPage projectId="4" />);

		expect(screen.getByText(title)).toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: "Exportar Planilha" }),
		).toBeDisabled();
	});

	it("names the latest version once the versions arrive", () => {
		state.versions = [versionOf(1), versionOf(2)];
		render(<MemorialPage projectId="4" />);

		expect(
			screen.getByRole("heading", { name: "Memorial do Envio" }),
		).toBeInTheDocument();
		expect(screen.getByText("Oficial, v02")).toBeInTheDocument();
	});

	it("marks the preview of an editable project without asking for the versions", () => {
		state.status = "REJECTED";
		state.versions = [versionOf(1)];
		render(<MemorialPage projectId="4" />);

		expect(screen.getByText("Prévia")).toBeInTheDocument();
		expect(state.versionsEnabled).not.toContain(true);
	});

	it("offers a retry instead of a preview label when the versions fail", () => {
		state.versionsFailed = true;
		render(<MemorialPage projectId="4" />);

		expect(screen.queryByText(/Prévia/)).not.toBeInTheDocument();
		fireEvent.click(screen.getByRole("button", { name: "Tentar Novamente" }));
		expect(state.versionsRefetch).toHaveBeenCalled();
	});

	it("keeps the submission checklist beside the designer's memorial", () => {
		render(<MemorialPage projectId="4" />);

		expect(screen.getByText("Checagem Antes do Envio")).toBeInTheDocument();
	});

	it("keeps the step footer away from the manager consulting a rejected project", () => {
		signInAs("admin");
		state.status = "REJECTED";
		render(
			<ProjectWorkspaceContext value={{ reviewing: true, registrar: {} }}>
				<MemorialPage projectId="4" />
			</ProjectWorkspaceContext>,
		);

		expect(
			screen.queryByRole("button", { name: /Ir para Documentos/ }),
		).not.toBeInTheDocument();
	});

	it("opens the analyst's memorial without the submission checklist", () => {
		render(
			<ProjectWorkspaceContext value={{ reviewing: true, registrar: {} }}>
				<MemorialPage projectId="4" />
			</ProjectWorkspaceContext>,
		);

		expect(
			screen.getByRole("heading", { name: "Memorial" }),
		).toBeInTheDocument();
		expect(
			screen.queryByText("Checagem Antes do Envio"),
		).not.toBeInTheDocument();
	});
});
