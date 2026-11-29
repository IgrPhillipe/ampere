import { useFindingRegistrar } from "@features/projects";
import type { ConsumerUnitGroup } from "@services/consumer-units";
import type { Finding } from "@services/project-review";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { httpErrorOf } from "@/test/fixtures/http-error";
import {
	idleMutation,
	loadedQuery,
	makeChecklist,
	makeFinding,
	makeProjectDetail,
	signInAs,
} from "@/test/fixtures/project-detail";

import { ProjectReviewWorkspace } from "./ProjectReviewWorkspace";

const state = vi.hoisted(() => ({
	holdsReview: true,
	ownerId: "2",
	reviewerId: "1" as string | null,
	reviewerName: null as string | null,
	openError: null as unknown,
	findingsFailed: false,
	refetchFindings: vi.fn(),
	activeRoute: "/projetos/$id",
	openReview: vi.fn(),
	findings: [] as Finding[],
	createFinding: vi.fn(
		(
			{ payload }: { payload: Pick<Finding, "stage" | "description"> },
			options?: { onSuccess?: (response: { data: Finding }) => void },
		) => {
			const created = makeFinding({
				id: String(state.findings.length + 1),
				status: "DRAFT",
				stage: payload.stage,
				documentType: null,
				description: payload.description,
			});
			state.findings = [...state.findings, created];
			options?.onSuccess?.({ data: created });
		},
	),
}));

const succeed = vi.fn((_: unknown, options?: { onSuccess?: () => void }) =>
	options?.onSuccess?.(),
);

const unitConnection =
	"Há apartamento trifásico, mas o tipo de ligação da edificação é monofásico: confira a ligação da edificação ou a das unidades.";

const Section = () => {
	const registrar = useFindingRegistrar();

	return registrar.onCheck ? (
		<>
			<button
				type="button"
				onClick={() =>
					registrar.onCheck?.({
						code: "EV_NETWORK_STUDY",
						status: "WARNING",
						message: "Recarga acima de 20 kW exige estudo da rede.",
					})
				}
			>
				Virar Apontamento
			</button>
			<button
				type="button"
				onClick={() =>
					registrar.onCheck?.({
						code: "UNIT_CONNECTION",
						status: "WARNING",
						message: unitConnection,
					})
				}
			>
				Apontar Ligação
			</button>
			<button
				type="button"
				onClick={() =>
					registrar.onGroup?.({
						id: "7",
						name: "Recarga veicular",
					} as ConsumerUnitGroup)
				}
			>
				Apontar Grupo
			</button>
		</>
	) : null;
};

vi.mock("@tanstack/react-router", () => ({
	useNavigate: () => vi.fn(),
	useMatches: ({
		select,
	}: {
		select: (matches: { routeId: string }[]) => unknown;
	}) => select([{ routeId: state.activeRoute }]),
	Outlet: () => <Section />,
	Link: ({ children }: { children: ReactNode }) => <a href="/">{children}</a>,
}));

vi.mock("@services/projects", async (importOriginal) => ({
	...(await importOriginal<typeof import("@services/projects")>()),
	useGetProject: () =>
		loadedQuery({
			data: makeProjectDetail({
				ownerId: state.ownerId,
				reviewerId: state.reviewerId,
				reviewerName: state.reviewerName,
			}),
		}),
}));

vi.mock("@services/project-review", async (importOriginal) => ({
	...(await importOriginal<typeof import("@services/project-review")>()),
	useOpenProjectReview: () =>
		idleMutation({
			isSuccess: state.holdsReview,
			error: state.openError,
			mutate: state.openReview,
		}),
	useGetFindingList: () =>
		state.findingsFailed
			? {
					data: undefined,
					isPending: false,
					isError: true,
					refetch: state.refetchFindings,
				}
			: loadedQuery({ data: state.findings }),
	useCreateFinding: () => idleMutation({ mutate: state.createFinding }),
	useUpdateFinding: () =>
		idleMutation({
			mutate: vi.fn((_: unknown, options?: { onSuccess?: () => void }) =>
				options?.onSuccess?.(),
			),
		}),
	useDeleteFinding: () => idleMutation({ mutate: succeed }),
	useResolveFinding: () => idleMutation({ mutate: succeed }),
	useDecideProjectReview: () => idleMutation(),
	useGetDocumentFile: () => ({ isPending: true }),
}));

vi.mock("@services/calculation", async (importOriginal) => ({
	...(await importOriginal<typeof import("@services/calculation")>()),
	useGetLatestCalculation: () =>
		loadedQuery({
			data: {
				checks: [],
				steps: [
					{
						index: 6,
						code: "Dind",
						title: "Demanda Individual dos Apartamentos",
						applies: true,
						formula: "Maior demanda individual trifásica: Cobertura, 19,68 kVA",
						details: [],
						valueKva: 19.68,
						reference: null,
					},
				],
				totals: { finalKva: 76 },
				warningsCount: 0,
			},
		}),
}));

vi.mock("@services/consumer-units", async (importOriginal) => ({
	...(await importOriginal<typeof import("@services/consumer-units")>()),
	useGetConsumerUnitGroupList: () =>
		loadedQuery({ data: [{ id: "7", name: "Recarga veicular" }] }),
	useGetConsumerUnitGroupValidation: () =>
		loadedQuery({
			data: { totalUnits: 12, totalGroups: 2, totalDeclaredLoadKw: 80 },
		}),
	useUpdateConsumerUnitGroup: () => idleMutation(),
	useDeleteConsumerUnitGroup: () => idleMutation(),
}));

vi.mock("@services/submission", async (importOriginal) => ({
	...(await importOriginal<typeof import("@services/submission")>()),
	useGetSubmission: () => loadedQuery({ data: makeChecklist() }),
	useGetMemorial: () => ({ isPending: true }),
}));

const workspace = () => (
	<QueryClientProvider client={new QueryClient()}>
		<ProjectReviewWorkspace projectId="4" />
	</QueryClientProvider>
);

const renderWorkspace = () => render(workspace());

const openComposer = () =>
	fireEvent.click(screen.getByRole("button", { name: "Novo Apontamento" }));
const link = () => screen.getByText(/^Vinculado a:/);
const section = () => screen.getByRole("combobox", { name: /^Seção/ });
const description = () => screen.getByRole("textbox", { name: /^Descrição/ });

const pickOption = async (name: string) => {
	const option = await screen.findByRole("option", { name });
	fireEvent.pointerDown(option);
	fireEvent.click(option);
	await waitFor(() => expect(screen.queryAllByRole("option")).toHaveLength(0));
};

describe("ProjectReviewWorkspace", () => {
	beforeEach(() => {
		state.holdsReview = true;
		state.ownerId = "2";
		state.reviewerId = "1";
		state.openReview.mockClear();
		state.createFinding.mockClear();
		state.findings = [makeFinding({ status: "DRAFT", version: 1 })];
		state.reviewerName = null;
		state.openError = null;
		state.findingsFailed = false;
		state.refetchFindings.mockClear();
		state.activeRoute = "/projetos/$id";
	});

	it.each([
		["/projetos/$id/dados", "Dados da Edificação"],
		["/projetos/$id/unidades", "Unidades Consumidoras"],
		["/projetos/$id/calculo", "Cálculo de Demanda"],
		["/projetos/$id/documentos", "Documentos"],
	])("links a blank finding to the section for %s", (route, stage) => {
		signInAs("reviewer");
		state.activeRoute = route;
		renderWorkspace();
		openComposer();

		expect(link()).toHaveTextContent(`Vinculado a: ${stage}`);
	});

	it.each([
		["/projetos/$id", "Visão Geral"],
		["/projetos/$id/memorial", "Memorial"],
		["/projetos/$id/historico", "Histórico"],
	])("leaves a blank finding without a section on %s (%s)", (route) => {
		signInAs("reviewer");
		state.activeRoute = route;
		renderWorkspace();
		openComposer();

		expect(section()).toHaveTextContent("Selecione uma opção");
	});

	it("keeps the composer collapsed after the list", () => {
		signInAs("reviewer");
		renderWorkspace();

		const trigger = screen.getByRole("button", { name: "Novo Apontamento" });
		const row = screen.getByRole("button", {
			name: /A ART não traz a assinatura do responsável técnico/,
		});

		// The trigger gives way to the form and hands it the focus, so it is no disclosure.
		expect(trigger).not.toHaveAttribute("aria-expanded");
		expect(trigger).not.toHaveAttribute("aria-controls");
		expect(
			row.compareDocumentPosition(trigger) & Node.DOCUMENT_POSITION_FOLLOWING,
		).toBeTruthy();
		expect(
			screen.queryByRole("textbox", { name: /^Descrição/ }),
		).not.toBeInTheDocument();
	});

	it("lists this section's findings and collapses the others", () => {
		signInAs("reviewer");
		state.activeRoute = "/projetos/$id/dados";
		renderWorkspace();

		expect(screen.getByText("Nenhum apontamento nesta seção.")).toBeVisible();
		expect(
			screen.getByRole("heading", { level: 3, name: "Nesta Seção 00" }),
		).toBeVisible();
		const others = screen.getByRole("button", { name: /Outras Seções 01/ });
		expect(others).toHaveAttribute("aria-expanded", "false");
		expect(others).toHaveAttribute("aria-controls", "outras-secoes-lista");
		expect(
			screen.queryByText(/A ART não traz a assinatura/),
		).not.toBeInTheDocument();

		fireEvent.click(others);

		expect(screen.getByText(/A ART não traz a assinatura/)).toBeVisible();
	});

	it("words the empty list for a screen without a section", () => {
		signInAs("reviewer");
		state.findings = [];
		renderWorkspace();

		expect(screen.getByText("Nenhum apontamento registrado.")).toBeVisible();
		expect(
			screen.queryByText("Nenhum apontamento nesta seção."),
		).not.toBeInTheDocument();
	});

	it("turns the other sections chevron whenever that list is open", () => {
		signInAs("reviewer");
		const { rerender } = renderWorkspace();
		fireEvent.click(
			screen.getByRole("button", { name: "Editar apontamento 01" }),
		);
		state.activeRoute = "/projetos/$id/dados";
		rerender(workspace());

		const others = screen.getByRole("button", { name: /Outras Seções 01/ });

		// The chevron turns on `aria-expanded`, so the state is what to check.
		expect(others).toHaveAttribute("aria-expanded", "true");
	});

	it("collapses the other sections during an edit without losing it", () => {
		signInAs("reviewer");
		const { rerender } = renderWorkspace();
		fireEvent.click(
			screen.getByRole("button", { name: "Editar apontamento 01" }),
		);
		fireEvent.change(description(), { target: { value: "Texto em edição." } });
		state.activeRoute = "/projetos/$id/dados";
		rerender(workspace());
		const others = screen.getByRole("button", { name: /Outras Seções 01/ });

		fireEvent.click(others);

		expect(others).toHaveAttribute("aria-expanded", "false");
		expect(
			screen.queryByRole("textbox", { name: /^Descrição/ }),
		).not.toBeInTheDocument();

		fireEvent.click(others);

		expect(description()).toHaveValue("Texto em edição.");
	});

	it("keeps the list before the composer below the history", () => {
		signInAs("reviewer");
		state.activeRoute = "/projetos/$id/historico";
		renderWorkspace();
		openComposer();

		const row = screen.getByRole("button", {
			name: /A ART não traz a assinatura do responsável técnico/,
		});
		const form = screen.getByRole("heading", { name: "Novo Apontamento" });

		expect(
			row.compareDocumentPosition(form) & Node.DOCUMENT_POSITION_FOLLOWING,
		).toBeTruthy();
	});

	it("collapses the composer on Escape and gives the focus back", async () => {
		signInAs("reviewer");
		renderWorkspace();
		openComposer();

		fireEvent.keyDown(description(), { key: "Escape" });

		await waitFor(() =>
			expect(
				screen.getByRole("button", { name: "Novo Apontamento" }),
			).toHaveFocus(),
		);
	});

	it("marks the severity as required and ties its error to the options", async () => {
		signInAs("reviewer");
		renderWorkspace();
		openComposer();

		expect(
			screen.getByRole("radiogroup", { name: /^Gravidade.*\(obrigatório\)$/ }),
		).toBeVisible();

		fireEvent.click(
			screen.getByRole("button", { name: "Registrar Apontamento" }),
		);

		const error = await screen.findByText("A gravidade é obrigatória.");
		expect(screen.getByRole("radio", { name: "Bloqueante" })).toHaveAttribute(
			"aria-describedby",
			expect.stringContaining(error.id),
		);
	});

	it("moves the severity with the arrow keys", async () => {
		signInAs("reviewer");
		renderWorkspace();
		openComposer();

		const blocking = screen.getByRole("radio", { name: "Bloqueante" });
		fireEvent.click(blocking);
		blocking.focus();
		fireEvent.keyDown(blocking, { key: "ArrowRight" });

		await waitFor(() =>
			expect(screen.getByRole("radio", { name: "Ajuste" })).toHaveAttribute(
				"aria-checked",
				"true",
			),
		);
		// Roving tab stop: only the checked option takes the Tab.
		expect(screen.getByRole("radio", { name: "Ajuste" })).toHaveAttribute(
			"tabindex",
			"0",
		);
		expect(blocking).toHaveAttribute("tabindex", "-1");
	});

	it("updates an empty form when the project section changes", async () => {
		signInAs("reviewer");
		const { rerender } = renderWorkspace();
		openComposer();

		fireEvent.click(section());
		await pickOption("Documentos");
		state.activeRoute = "/projetos/$id/unidades";
		rerender(workspace());

		expect(section()).toHaveTextContent("Unidades Consumidoras");
	});

	it("empties the section when the next tab has none", async () => {
		signInAs("reviewer");
		state.activeRoute = "/projetos/$id/dados";
		const { rerender } = renderWorkspace();
		openComposer();

		state.activeRoute = "/projetos/$id/memorial";
		rerender(workspace());

		await waitFor(() =>
			expect(section()).toHaveTextContent("Selecione uma opção"),
		);
	});

	it("requires a section again on a tab without one", async () => {
		signInAs("reviewer");
		state.activeRoute = "/projetos/$id/dados";
		const { rerender } = renderWorkspace();
		openComposer();

		state.activeRoute = "/projetos/$id/historico";
		rerender(workspace());
		fireEvent.click(
			screen.getByRole("button", { name: "Registrar Apontamento" }),
		);

		expect(await screen.findByText("A seção é obrigatória.")).toBeVisible();
	});

	it("clears the reference when the tab changes the section", async () => {
		signInAs("reviewer");
		state.activeRoute = "/projetos/$id/unidades";
		const { rerender } = renderWorkspace();
		openComposer();
		fireEvent.click(screen.getByRole("button", { name: "Alterar" }));
		fireEvent.click(await screen.findByRole("combobox", { name: /^Grupo/ }));
		await pickOption("Recarga veicular");

		state.activeRoute = "/projetos/$id/dados";
		rerender(workspace());
		state.activeRoute = "/projetos/$id/unidades";
		rerender(workspace());

		expect(
			await screen.findByRole("combobox", { name: /^Grupo/ }),
		).not.toHaveTextContent("Recarga veicular");
	});

	it("collapses after registering and moves the focus to the new row", async () => {
		signInAs("reviewer");
		renderWorkspace();
		openComposer();
		fireEvent.click(screen.getByRole("radio", { name: "Ajuste" }));
		fireEvent.click(section());
		await pickOption("Dados da Edificação");
		fireEvent.change(description(), {
			target: { value: "Ajustar os dados da edificação." },
		});

		fireEvent.click(
			screen.getByRole("button", { name: "Registrar Apontamento" }),
		);

		await waitFor(() =>
			expect(document.getElementById("apontamento-2")).toHaveFocus(),
		);
		expect(document.getElementById("apontamento-2")).toHaveTextContent(
			"Ajustar os dados da edificação.",
		);
		expect(
			screen.getByRole("button", { name: "Novo Apontamento" }),
		).toBeVisible();
	});

	it("announces each registration with a new message", async () => {
		signInAs("reviewer");
		renderWorkspace();
		const register = async (text: string) => {
			openComposer();
			fireEvent.click(screen.getByRole("radio", { name: "Ajuste" }));
			fireEvent.click(section());
			await pickOption("Dados da Edificação");
			fireEvent.change(description(), { target: { value: text } });
			fireEvent.click(
				screen.getByRole("button", { name: "Registrar Apontamento" }),
			);
			await screen.findByRole("button", { name: "Novo Apontamento" });
		};

		await register("Primeiro ajuste.");
		const first = screen.getByText("Apontamento registrado.");
		await register("Segundo ajuste.");

		expect(screen.getByText("Apontamento registrado.")).not.toBe(first);
	});

	it("opens the other sections to reach a finding registered for one", async () => {
		signInAs("reviewer");
		state.activeRoute = "/projetos/$id/dados";
		renderWorkspace();
		fireEvent.click(screen.getByRole("button", { name: "Apontar Grupo" }));
		fireEvent.click(screen.getByRole("radio", { name: "Ajuste" }));
		fireEvent.change(description(), {
			target: { value: "Rever a recarga veicular." },
		});

		fireEvent.click(
			screen.getByRole("button", { name: "Registrar Apontamento" }),
		);

		await waitFor(() =>
			expect(document.getElementById("apontamento-2")).toHaveFocus(),
		);
		expect(
			screen.getByRole("button", { name: /Outras Seções 02/ }),
		).toHaveAttribute("aria-expanded", "true");
	});

	it("leaves the other sections collapsed for a finding registered on its own section", async () => {
		signInAs("reviewer");
		state.activeRoute = "/projetos/$id/dados";
		const { rerender } = renderWorkspace();
		openComposer();
		fireEvent.click(screen.getByRole("radio", { name: "Ajuste" }));
		fireEvent.change(description(), {
			target: { value: "Ajustar os dados da edificação." },
		});
		fireEvent.click(
			screen.getByRole("button", { name: "Registrar Apontamento" }),
		);
		await waitFor(() =>
			expect(document.getElementById("apontamento-2")).toHaveFocus(),
		);

		state.activeRoute = "/projetos/$id/calculo";
		rerender(workspace());

		expect(
			screen.getByRole("button", { name: /Outras Seções 02/ }),
		).toHaveAttribute("aria-expanded", "false");
	});

	it("does not pull the focus back to a new finding on a refetch", async () => {
		signInAs("reviewer");
		state.activeRoute = "/projetos/$id/dados";
		const { rerender } = renderWorkspace();
		fireEvent.click(screen.getByRole("button", { name: "Apontar Grupo" }));
		fireEvent.click(screen.getByRole("radio", { name: "Ajuste" }));
		fireEvent.change(description(), {
			target: { value: "Rever a recarga veicular." },
		});
		fireEvent.click(
			screen.getByRole("button", { name: "Registrar Apontamento" }),
		);
		await waitFor(() =>
			expect(document.getElementById("apontamento-2")).toHaveFocus(),
		);

		const trigger = screen.getByRole("button", { name: "Novo Apontamento" });
		trigger.focus();
		// A refetch brings a new list with the same finding in it.
		state.findings = [...state.findings];
		rerender(workspace());

		expect(trigger).toHaveFocus();
	});

	it("starts the next finding on the open tab after saving", async () => {
		signInAs("reviewer");
		state.activeRoute = "/projetos/$id/dados";
		const { rerender } = renderWorkspace();
		openComposer();
		fireEvent.click(screen.getByRole("radio", { name: "Ajuste" }));
		fireEvent.change(description(), {
			target: { value: "Ajustar os dados da edificação." },
		});
		state.activeRoute = "/projetos/$id/calculo";
		rerender(workspace());
		fireEvent.click(
			screen.getByRole("button", { name: "Registrar Apontamento" }),
		);
		await screen.findByRole("button", { name: "Novo Apontamento" });

		openComposer();

		expect(description()).toHaveValue("");
		expect(link()).toHaveTextContent("Vinculado a: Cálculo de Demanda");
	});

	it("keeps the form section and description when the analyst has started typing", () => {
		signInAs("reviewer");
		state.activeRoute = "/projetos/$id/dados";
		const { rerender } = renderWorkspace();
		openComposer();
		fireEvent.change(description(), {
			target: { value: "Ajustar os dados da edificação." },
		});

		state.activeRoute = "/projetos/$id/calculo";
		rerender(workspace());

		expect(link()).toHaveTextContent("Vinculado a: Dados da Edificação");
		expect(description()).toHaveValue("Ajustar os dados da edificação.");
	});

	it("keeps a typed new finding when the history moves the column below", () => {
		signInAs("reviewer");
		state.activeRoute = "/projetos/$id/calculo";
		const { rerender } = renderWorkspace();
		openComposer();
		fireEvent.change(description(), {
			target: { value: "Rever a demanda individual." },
		});

		state.activeRoute = "/projetos/$id/historico";
		rerender(workspace());
		expect(description()).toHaveValue("Rever a demanda individual.");

		state.activeRoute = "/projetos/$id/calculo";
		rerender(workspace());
		expect(description()).toHaveValue("Rever a demanda individual.");
	});

	it("treats a blank description as an empty form", async () => {
		signInAs("reviewer");
		state.activeRoute = "/projetos/$id/dados";
		const { rerender } = renderWorkspace();
		openComposer();
		fireEvent.change(description(), { target: { value: "   " } });

		state.activeRoute = "/projetos/$id/calculo";
		rerender(workspace());

		await waitFor(() =>
			expect(link()).toHaveTextContent("Vinculado a: Cálculo de Demanda"),
		);
	});

	it("catches up with the tab once the description is cleared", async () => {
		signInAs("reviewer");
		state.activeRoute = "/projetos/$id/dados";
		const { rerender } = renderWorkspace();
		openComposer();
		fireEvent.change(description(), { target: { value: "Rascunho" } });
		state.activeRoute = "/projetos/$id/calculo";
		rerender(workspace());

		fireEvent.change(description(), { target: { value: "" } });

		await waitFor(() =>
			expect(link()).toHaveTextContent("Vinculado a: Cálculo de Demanda"),
		);
	});

	it("edits a draft in its own row and gives the focus back on cancel", async () => {
		signInAs("reviewer");
		renderWorkspace();

		fireEvent.click(
			screen.getByRole("button", { name: "Editar apontamento 01" }),
		);

		expect(
			screen.getByRole("heading", { name: "Editar Apontamento" }),
		).toBeVisible();
		expect(description()).toHaveValue(
			"A ART não traz a assinatura do responsável técnico.",
		);

		fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));

		await waitFor(() =>
			expect(
				screen.getByRole("button", { name: "Editar apontamento 01" }),
			).toHaveFocus(),
		);
	});

	it("gives the focus back to the row after saving an edit", async () => {
		signInAs("reviewer");
		renderWorkspace();
		fireEvent.click(
			screen.getByRole("button", { name: "Editar apontamento 01" }),
		);
		fireEvent.click(screen.getByRole("radio", { name: "Ajuste" }));

		fireEvent.click(screen.getByRole("button", { name: "Salvar Apontamento" }));

		await waitFor(() =>
			expect(
				screen.getByRole("button", { name: "Editar apontamento 01" }),
			).toHaveFocus(),
		);
	});

	it("keeps an edited row of another section reachable after saving", async () => {
		signInAs("reviewer");
		const { rerender } = renderWorkspace();
		fireEvent.click(
			screen.getByRole("button", { name: "Editar apontamento 01" }),
		);
		state.activeRoute = "/projetos/$id/dados";
		rerender(workspace());

		fireEvent.click(screen.getByRole("button", { name: "Salvar Apontamento" }));

		await waitFor(() =>
			expect(
				screen.getByRole("button", { name: "Editar apontamento 01" }),
			).toHaveFocus(),
		);
		expect(
			screen.getByRole("button", { name: /Outras Seções 01/ }),
		).toHaveAttribute("aria-expanded", "true");
	});

	it("starts the open tab's finding after canceling an edit", async () => {
		signInAs("reviewer");
		const { rerender } = renderWorkspace();
		fireEvent.click(
			screen.getByRole("button", { name: "Editar apontamento 01" }),
		);
		state.activeRoute = "/projetos/$id/unidades";
		rerender(workspace());

		fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
		await screen.findByRole("button", { name: "Novo Apontamento" });
		openComposer();

		expect(link()).toHaveTextContent("Vinculado a: Unidades Consumidoras");
		expect(description()).toHaveValue("");
	});

	it("keeps a shortcut's section and reference when the tab changes", async () => {
		signInAs("reviewer");
		state.activeRoute = "/projetos/$id/unidades";
		const { rerender } = renderWorkspace();
		fireEvent.click(screen.getByRole("button", { name: "Apontar Grupo" }));
		await screen.findByRole("button", { name: "Cancelar" });

		state.activeRoute = "/projetos/$id/calculo";
		rerender(workspace());

		expect(link()).toHaveTextContent("Vinculado a: Grupo Recarga veicular");
	});

	it("unlinks a shortcut's reference from the chip", async () => {
		signInAs("reviewer");
		state.activeRoute = "/projetos/$id/unidades";
		renderWorkspace();
		fireEvent.click(screen.getByRole("button", { name: "Apontar Grupo" }));
		const unlink = await screen.findByRole("button", {
			name: "Remover vínculo",
		});
		unlink.focus();
		expect(unlink).toHaveFocus();

		fireEvent.click(unlink);

		expect(link()).toHaveTextContent("Vinculado a: Unidades Consumidoras");
		await waitFor(() => expect(description()).toHaveFocus());
	});

	it("moves the focus to the section when the link changes", async () => {
		signInAs("reviewer");
		state.activeRoute = "/projetos/$id/unidades";
		renderWorkspace();
		openComposer();

		fireEvent.click(screen.getByRole("button", { name: "Alterar" }));

		await waitFor(() => expect(section()).toHaveFocus());
	});

	it("keeps an edit when a shortcut fires", () => {
		signInAs("reviewer");
		renderWorkspace();
		fireEvent.click(
			screen.getByRole("button", { name: "Editar apontamento 01" }),
		);
		fireEvent.change(description(), { target: { value: "Texto em edição." } });

		fireEvent.click(screen.getByRole("button", { name: "Virar Apontamento" }));

		expect(
			screen.getByRole("heading", { name: "Editar Apontamento" }),
		).toBeVisible();
		expect(description()).toHaveValue("Texto em edição.");
	});

	it("keeps a typed new finding when a shortcut fires", () => {
		signInAs("reviewer");
		renderWorkspace();
		openComposer();
		fireEvent.change(description(), { target: { value: "Texto digitado." } });

		fireEvent.click(screen.getByRole("button", { name: "Virar Apontamento" }));

		expect(description()).toHaveValue("Texto digitado.");
	});

	it("keeps a new finding with only the severity chosen when a shortcut fires", () => {
		signInAs("reviewer");
		renderWorkspace();
		openComposer();
		fireEvent.click(screen.getByRole("radio", { name: "Ajuste" }));

		fireEvent.click(screen.getByRole("button", { name: "Virar Apontamento" }));

		expect(description()).toHaveValue("");
		expect(screen.getByRole("radio", { name: "Ajuste" })).toBeChecked();
	});

	it("keeps a new finding with only the standard item typed when a shortcut fires", () => {
		signInAs("reviewer");
		renderWorkspace();
		openComposer();
		const item = screen.getByRole("textbox", { name: /^Item da norma/ });
		fireEvent.change(item, { target: { value: "6.27.3" } });

		fireEvent.click(screen.getByRole("button", { name: "Virar Apontamento" }));

		expect(description()).toHaveValue("");
		expect(item).toHaveValue("6.27.3");
	});

	it("lets a shortcut fill a composer opened with nothing typed", () => {
		signInAs("reviewer");
		renderWorkspace();
		openComposer();

		fireEvent.click(screen.getByRole("button", { name: "Virar Apontamento" }));

		expect(description()).toHaveValue(
			"Recarga acima de 20 kW exige estudo da rede.",
		);
	});

	it("keeps an edit when another row asks to be edited", () => {
		signInAs("reviewer");
		state.findings = [
			makeFinding({ id: "1", status: "DRAFT" }),
			makeFinding({
				id: "2",
				status: "DRAFT",
				description: "Indique o norte na planta.",
			}),
		];
		renderWorkspace();
		fireEvent.click(
			screen.getByRole("button", { name: "Editar apontamento 01" }),
		);
		fireEvent.change(description(), { target: { value: "Texto em edição." } });

		fireEvent.click(
			screen.getByRole("button", { name: "Editar apontamento 02" }),
		);

		expect(description()).toHaveValue("Texto em edição.");
	});

	it("keeps an edit's typed text when its row moves to the other sections", () => {
		signInAs("reviewer");
		const { rerender } = renderWorkspace();
		fireEvent.click(
			screen.getByRole("button", { name: "Editar apontamento 01" }),
		);
		fireEvent.change(description(), { target: { value: "Texto em edição." } });

		state.activeRoute = "/projetos/$id/dados";
		rerender(workspace());

		expect(description()).toHaveValue("Texto em edição.");
	});

	it("keeps an edited finding unchanged when the project section changes", () => {
		signInAs("reviewer");
		const { rerender } = renderWorkspace();

		fireEvent.click(
			screen.getByRole("button", { name: "Editar apontamento 01" }),
		);
		state.activeRoute = "/projetos/$id/unidades";
		rerender(workspace());

		expect(link()).toHaveTextContent("Vinculado a: Documento ART");
		expect(description()).toHaveValue(
			"A ART não traz a assinatura do responsável técnico.",
		);
	});

	it("clears the reference when the analyst changes the section manually", async () => {
		signInAs("reviewer");
		renderWorkspace();
		openComposer();

		fireEvent.click(section());
		await pickOption("Unidades Consumidoras");
		expect(section()).toHaveTextContent("Unidades Consumidoras");
		fireEvent.click(await screen.findByRole("combobox", { name: /^Grupo/ }));
		await pickOption("Recarga veicular");
		expect(
			await screen.findByRole("combobox", { name: /^Grupo/ }),
		).toHaveTextContent("Recarga veicular");

		fireEvent.click(section());
		await pickOption("Dados da Edificação");
		fireEvent.click(section());
		await pickOption("Unidades Consumidoras");

		expect(
			await screen.findByRole("combobox", { name: /^Grupo/ }),
		).not.toHaveTextContent("Recarga veicular");
	});

	it("keeps the focus on the row and announces an accepted correction", async () => {
		signInAs("reviewer");
		state.findings = [
			makeFinding({ status: "FIXED", respondedAt: "2026-10-06T12:00:00Z" }),
		];
		renderWorkspace();

		fireEvent.click(
			screen.getByRole("button", {
				name: "Aceitar Correção do apontamento 01",
			}),
		);

		await waitFor(() =>
			expect(document.getElementById("apontamento-1")).toHaveFocus(),
		);
		expect(screen.getByText("Correção aceita.")).toBeInTheDocument();
	});

	it("keeps the focus on the row and announces a reopened finding", async () => {
		signInAs("reviewer");
		state.findings = [
			makeFinding({ status: "CONTESTED", respondedAt: "2026-10-06T12:00:00Z" }),
		];
		renderWorkspace();

		fireEvent.click(
			screen.getByRole("button", { name: "Reabrir apontamento 01" }),
		);

		await waitFor(() =>
			expect(document.getElementById("apontamento-1")).toHaveFocus(),
		);
		expect(screen.getByText("Apontamento reaberto.")).toBeInTheDocument();
	});

	it("moves the focus to the next row after a deletion and announces it", async () => {
		signInAs("reviewer");
		state.findings = [
			makeFinding({ id: "1", status: "DRAFT" }),
			makeFinding({
				id: "2",
				status: "DRAFT",
				description: "Indique o norte.",
			}),
		];
		renderWorkspace();

		fireEvent.click(
			screen.getByRole("button", { name: "Excluir apontamento 01" }),
		);

		await waitFor(() =>
			expect(document.getElementById("apontamento-2")).toHaveFocus(),
		);
		expect(screen.getByText("Apontamento excluído.")).toBeInTheDocument();
	});

	it("moves the focus to the list title after deleting its last row", async () => {
		signInAs("reviewer");
		state.activeRoute = "/projetos/$id/documentos";
		renderWorkspace();

		fireEvent.click(
			screen.getByRole("button", { name: "Excluir apontamento 01" }),
		);

		await waitFor(() =>
			expect(
				screen.getByRole("heading", { level: 3, name: /^Nesta Seção/ }),
			).toHaveFocus(),
		);
	});

	it("lets the analyst holding the review record findings and decide", () => {
		signInAs("reviewer");
		renderWorkspace();

		expect(screen.getByText("Protocolo").nextElementSibling).toHaveTextContent(
			"2026-1004",
		);
		expect(screen.getByRole("link", { name: "Projetos" })).toBeVisible();
		expect(
			screen.getByRole("button", { name: "Novo Apontamento" }),
		).toBeVisible();
		expect(
			screen.getByRole("button", { name: "Excluir apontamento 01" }),
		).toBeVisible();
		// The draft finding leaves rejection as the only decision.
		expect(
			screen.getByRole("button", { name: "Reprovar com Apontamentos" }),
		).toBeEnabled();
		expect(
			screen.getByRole("button", { name: "Aprovar Projeto" }),
		).toBeDisabled();
		expect(
			screen.getByRole("link", { name: /^Documentos.*1 apontamento/ }),
		).toBeVisible();
	});

	it("shows a skeleton in the strip while the findings load", () => {
		signInAs("reviewer");
		state.findings = undefined as unknown as Finding[];
		renderWorkspace();

		const value = screen.getByText("Apontamentos", { selector: "dt" })
			.nextElementSibling as HTMLElement;

		expect(value.querySelector('[data-slot="skeleton"]')).toBeInTheDocument();
		expect(value).not.toHaveTextContent("...");
	});

	it("offers a retry instead of loading forever when the findings fail", () => {
		signInAs("reviewer");
		state.findingsFailed = true;
		renderWorkspace();

		expect(
			screen.getByText("Apontamentos", { selector: "dt" }).nextElementSibling,
		).toHaveTextContent("Não informado");
		expect(
			screen.getByText("Não foi possível carregar os apontamentos."),
		).toBeVisible();
		expect(document.querySelector("aside [aria-busy=true]")).toBeNull();

		fireEvent.click(screen.getByRole("button", { name: "Tentar Novamente" }));

		expect(state.refetchFindings).toHaveBeenCalled();
	});

	it("counts the blocking and pending findings in the strip", () => {
		signInAs("reviewer");
		state.findings = [
			makeFinding({ id: "1", status: "DRAFT" }),
			makeFinding({ id: "2", status: "DRAFT", severity: "ADJUSTMENT" }),
		];
		renderWorkspace();

		const cell = screen.getByText("Apontamentos", { selector: "dt" });

		expect(cell.nextElementSibling).toHaveTextContent("01 bloqueante");
		expect(cell.nextElementSibling?.nextElementSibling).toHaveTextContent(
			"02 pendentes",
		);
	});

	it.each([
		["/projetos/$id", true],
		["/projetos/$id/documentos", false],
	])("shows the automatic triage only on the overview (%s)", (route, shown) => {
		signInAs("reviewer");
		state.activeRoute = route;
		renderWorkspace();

		expect(screen.queryByText("Triagem automática") !== null).toBe(shown);
	});

	it("starts a finding from an item of a section", () => {
		signInAs("reviewer");
		renderWorkspace();

		fireEvent.click(screen.getByRole("button", { name: "Virar Apontamento" }));
		expect(
			screen.getByDisplayValue("Recarga acima de 20 kW exige estudo da rede."),
		).toBeVisible();
	});

	it("saves the unit connection alert as a finding on the Dind step", async () => {
		signInAs("reviewer");
		state.activeRoute = "/projetos/$id/calculo";
		renderWorkspace();

		fireEvent.click(screen.getByRole("button", { name: "Apontar Ligação" }));
		fireEvent.click(screen.getByRole("radio", { name: "Bloqueante" }));
		fireEvent.click(
			screen.getByRole("button", { name: "Registrar Apontamento" }),
		);

		await waitFor(() => expect(state.createFinding).toHaveBeenCalledTimes(1));
		expect(state.createFinding.mock.calls[0][0]).toMatchObject({
			payload: {
				severity: "BLOCKING",
				stage: "CALCULATION",
				calculationStepCode: "Dind",
				consumerUnitGroupId: null,
				description: unitConnection,
			},
		});
	});

	it("keeps the manager read only when someone else holds the review", () => {
		signInAs("admin");
		state.holdsReview = false;
		renderWorkspace();

		expect(
			screen.queryByRole("button", { name: "Novo Apontamento" }),
		).not.toBeInTheDocument();
		expect(
			screen.queryByRole("button", { name: "Virar Apontamento" }),
		).not.toBeInTheDocument();
		expect(
			screen.queryByRole("button", { name: "Aprovar Projeto" }),
		).not.toBeInTheDocument();
	});

	it("opens the review as soon as the project opens", () => {
		signInAs("admin");
		renderWorkspace();

		expect(state.openReview).toHaveBeenCalledWith("4");
	});

	it("names the responsible analyst to whoever only consults", () => {
		state.holdsReview = false;
		state.reviewerId = "9";
		state.reviewerName = "Ana Analista";
		signInAs("admin");
		renderWorkspace();

		expect(state.openReview).not.toHaveBeenCalled();
		expect(screen.getByRole("status")).toHaveTextContent(
			"Em análise por Ana Analista.",
		);
	});

	it("tells when the project still has no analyst", () => {
		state.holdsReview = false;
		state.reviewerId = null;
		signInAs("admin");
		renderWorkspace();

		expect(state.openReview).not.toHaveBeenCalled();
		expect(screen.getByRole("status")).toHaveTextContent(
			"Projeto sem analista responsável.",
		);
	});

	it("consults the project when the API refuses the review anyway", async () => {
		state.holdsReview = false;
		state.openError = await httpErrorOf(403, {});
		signInAs("admin");
		renderWorkspace();

		expect(state.openReview).toHaveBeenCalledWith("4");
		expect(screen.getByRole("status")).toHaveTextContent(
			"Você pode consultar o projeto",
		);
	});
});
