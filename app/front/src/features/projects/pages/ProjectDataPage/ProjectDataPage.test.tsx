import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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
import { ProjectDataPage } from "./ProjectDataPage";

const state = vi.hoisted(() => ({
	project: undefined as unknown,
	findings: [] as unknown[],
	create: undefined as unknown as ReturnType<typeof idleMutation>,
	update: undefined as unknown as ReturnType<typeof idleMutation>,
}));

vi.mock("@tanstack/react-router", () => ({
	useNavigate: () => vi.fn(),
	Link: ({ children }: { children: ReactNode }) => <a href="/">{children}</a>,
}));

vi.mock("@services/projects", async (importOriginal) => ({
	...(await importOriginal<typeof import("@services/projects")>()),
	useGetProject: () => loadedQuery({ data: state.project }),
	useCreateProject: () => state.create,
	useUpdateProject: () => state.update,
}));

vi.mock("@services/project-review", async (importOriginal) => ({
	...(await importOriginal<typeof import("@services/project-review")>()),
	useGetFindingList: () => loadedQuery({ data: state.findings }),
}));

vi.mock("@services/locations", async (importOriginal) => ({
	...(await importOriginal<typeof import("@services/locations")>()),
	useGetPostalCodeAddress: (digits: string) =>
		loadedQuery(
			digits.length === 8
				? { ibge: "2611606", logradouro: "Cais do Apolo", bairro: "Recife" }
				: undefined,
		),
}));

vi.mock("@services/review-queue", async (importOriginal) => ({
	...(await importOriginal<typeof import("@services/review-queue")>()),
	useGetReviewerList: () =>
		loadedQuery({
			data: [
				{ id: "7", name: "Ana Analista", role: "reviewer", active: true },
				{ id: "9", name: "Davi Inativo", role: "reviewer", active: false },
			],
		}),
}));

vi.mock("@services/users/requests", () => ({
	getUserList: vi.fn().mockResolvedValue({
		data: [
			{
				id: "5",
				name: "Carla Projetista",
				email: "projetista@ampere.com",
				role: "user",
				active: true,
				mustChangePassword: false,
				lastLoginAt: null,
				createdAt: "2026-10-01T10:00:00-03:00",
			},
		],
		pagination: { total: 1, page: 1, pageSize: 20 },
	}),
}));

const renderPage = (projectId?: string, reviewing = false) =>
	render(
		<QueryClientProvider client={new QueryClient()}>
			<ProjectWorkspaceContext value={{ reviewing, registrar: {} }}>
				<ProjectDataPage projectId={projectId} />
			</ProjectWorkspaceContext>
		</QueryClientProvider>,
	);

const pick = async (field: RegExp | string, option: string) => {
	fireEvent.click(screen.getByRole("combobox", { name: field }));
	const item = await screen.findByRole("option", { name: option });
	// Base UI's select only commits a mouse click that started on the item.
	fireEvent.pointerDown(item);
	fireEvent.click(item);
	await waitFor(() => expect(screen.queryAllByRole("option")).toHaveLength(0));
};

const ownerField = () => screen.queryByRole("combobox", { name: /Projetista/ });

describe("ProjectDataPage", () => {
	beforeEach(() => {
		vi.stubGlobal(
			"IntersectionObserver",
			class {
				observe = vi.fn();
				disconnect = vi.fn();
			},
		);
		state.project = undefined;
		state.findings = [];
		state.create = idleMutation();
		state.update = idleMutation();
	});

	it("asks the administrator for the designer when creating", () => {
		signInAs("admin");
		renderPage();

		expect(ownerField()).toBeEnabled();
		expect(screen.getByText("00/11")).toBeInTheDocument();
	});

	it("creates the project in the name of the designer the administrator picks", async () => {
		signInAs("admin");
		renderPage();

		await pick(/Projetista/, "Carla Projetista");
		fireEvent.change(screen.getByPlaceholderText("Digite o nome do projeto"), {
			target: { value: "Residencial Boa Vista" },
		});
		fireEvent.change(screen.getByPlaceholderText("00000-000"), {
			target: { value: "50030230" },
		});
		fireEvent.change(screen.getByPlaceholderText("Ex.: 8"), {
			target: { value: "6" },
		});
		await pick(/Tipo de edificação/, "Residencial multifamiliar");
		await pick(/Tensão de fornecimento/, "380/220 V");
		await pick(/Tipo de ligação/, "Trifásico");
		await pick(/Padrão de entrada/, "Coletivo");
		await pick(/Analista/, "Ana Analista");

		await waitFor(() => expect(screen.getByText("11/11")).toBeInTheDocument());
		fireEvent.click(
			screen.getByRole("button", { name: /Avançar para Unidades/ }),
		);

		await waitFor(() => expect(state.create.mutate).toHaveBeenCalled());
		expect(state.create.mutate).toHaveBeenCalledWith(
			expect.objectContaining({
				ownerId: "5",
				reviewerId: "7",
				name: "Residencial Boa Vista",
				municipality: "Recife",
				state: "PE",
			}),
			expect.anything(),
		);
	});

	it("offers the administrator only the active analysts, as optional", async () => {
		signInAs("admin");
		renderPage();

		fireEvent.click(screen.getByRole("combobox", { name: /Analista/ }));
		const options = await screen.findAllByRole("option");

		expect(options.map((option) => option.textContent)).toEqual([
			"Definir depois",
			"Ana Analista",
		]);
	});

	it("leaves the designer and analyst fields out for the designer", () => {
		signInAs("user");
		renderPage();

		expect(ownerField()).not.toBeInTheDocument();
		expect(
			screen.queryByRole("combobox", { name: /Analista/ }),
		).not.toBeInTheDocument();
		expect(screen.getByText("00/10")).toBeInTheDocument();
	});

	it("shows the owner without letting the administrator change it", async () => {
		signInAs("admin");
		state.project = makeProjectDetail({
			status: "DRAFT",
			ownerId: "5",
			ownerName: "Carla Projetista",
		});
		renderPage("4");

		expect(ownerField()).toBeDisabled();
		expect(ownerField()).toHaveTextContent("Carla Projetista");
		expect(
			screen.queryByRole("combobox", { name: /Analista/ }),
		).not.toBeInTheDocument();
		expect(screen.getByText("10/10")).toBeInTheDocument();

		fireEvent.change(screen.getByPlaceholderText("Digite o nome do projeto"), {
			target: { value: "Residencial Boa Vista II" },
		});
		fireEvent.click(
			screen.getByRole("button", { name: /Avançar para Unidades/ }),
		);

		await waitFor(() => expect(state.update.mutate).toHaveBeenCalled());
		expect(state.update.mutate).toHaveBeenCalledWith(
			{
				id: "4",
				payload: expect.not.objectContaining({
					ownerId: expect.anything(),
					reviewerId: expect.anything(),
				}),
			},
			expect.anything(),
		);
	});

	it("keeps the step footer away from the manager consulting a rejected project", () => {
		signInAs("admin");
		state.project = makeProjectDetail({ status: "REJECTED", ownerId: "2" });
		renderPage("4", true);

		expect(
			screen.queryByRole("button", { name: /Avançar para Unidades/ }),
		).not.toBeInTheDocument();
	});

	it("leaves the designer's findings notice out of the analyst's view", () => {
		signInAs("reviewer");
		state.project = makeProjectDetail({ status: "REJECTED" });
		state.findings = [makeFinding({ stage: "PROJECT_DATA", status: "OPEN" })];
		renderPage("4", true);

		expect(
			screen.queryByRole("heading", { name: /Apontamentos? Nesta Seção/ }),
		).not.toBeInTheDocument();
	});

	it("shows the analyst the data as text, with the applied standards", () => {
		signInAs("reviewer");
		state.project = makeProjectDetail({
			name: "Empresarial Pina Office",
			standardsFixedAt: "2026-10-22T12:00:00Z",
			standards: [
				{ name: "DIS-NOR-053", revision: "REV 06" },
				{ name: "DIS-NOR-030", revision: "REV 07" },
			],
		});
		renderPage("4", true);

		expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
		expect(
			screen.getByText("Nome do projeto").nextElementSibling,
		).toHaveTextContent("Empresarial Pina Office");
		expect(screen.getByText(/Norma aplicada/)).toHaveTextContent(
			"Norma aplicada DIS-NOR-053 REV 06 e DIS-NOR-030 REV 07",
		);
		expect(
			screen.getByText(/derivada do tipo, da tensão e do padrão de entrada/),
		).toHaveTextContent("fixada em 22/10/2026");
		expect(screen.queryByText("Norma derivada")).not.toBeInTheDocument();
		// Codes and counts keep the form's mono.
		expect(screen.getByText("CEP").nextElementSibling).toHaveClass("font-mono");
		expect(screen.getByText("Nº de pavimentos").nextElementSibling).toHaveClass(
			"font-mono",
		);
	});
});
