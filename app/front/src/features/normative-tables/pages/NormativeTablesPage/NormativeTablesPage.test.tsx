import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { NuqsTestingAdapter } from "nuqs/adapters/testing";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
	makeNormativeTable,
	makeNormativeTableListItem,
} from "@/test/fixtures/normative-table";
import { loadedQuery, signInAs } from "@/test/fixtures/project-detail";

import { NormativeTablesPage } from "./NormativeTablesPage";

const current = makeNormativeTable({
	id: "2",
	code: "Q35_APARTMENT_DEMAND",
	title: "Demanda do apartamento",
	identification: "Quadro 35",
	item: "Anexo I, item 1",
	page: "107",
	rows: [{ upperBound: 40, value: 1 }],
});
const replaced = makeNormativeTable({
	...current,
	id: "1",
	status: "SUPERSEDED",
	verifiedAt: "2026-03-10T12:00:00Z",
	supersededAt: "2026-07-10T12:00:00Z",
	rows: [{ upperBound: 40, value: 0.9 }],
});

const hooks = vi.hoisted(() => ({
	list: vi.fn(),
	table: vi.fn(),
	revisions: vi.fn(),
	compare: vi.fn(),
}));

vi.mock("@services/normative-tables", async (importOriginal) => ({
	...(await importOriginal<typeof import("@services/normative-tables")>()),
	useGetNormativeTableList: hooks.list,
	useGetNormativeTableCodes: () => loadedQuery({ data: [] }),
	useGetNormativeTable: hooks.table,
	useGetNormativeTableRevisions: hooks.revisions,
	useCompareNormativeTableRevisions: hooks.compare,
}));

const renderPage = () =>
	render(
		<QueryClientProvider client={new QueryClient()}>
			<NuqsTestingAdapter>
				<NormativeTablesPage />
			</NuqsTestingAdapter>
		</QueryClientProvider>,
	);

describe("NormativeTablesPage", () => {
	beforeEach(() => {
		hooks.list.mockReturnValue(loadedQuery({ data: [] }));
		hooks.table.mockReturnValue({ isPending: true });
	});

	it("keeps the designer out of the revisions", () => {
		signInAs("user");
		renderPage();

		expect(
			screen.queryByRole("button", { name: "Nova Revisão" }),
		).not.toBeInTheDocument();
	});

	it.each([
		"reviewer",
		"admin",
	] as const)("lets the %s register a revision", (role) => {
		signInAs(role);
		renderPage();

		expect(screen.getByRole("button", { name: "Nova Revisão" })).toBeVisible();
	});
});

describe("NormativeTablesPage history", () => {
	beforeEach(() => {
		hooks.list.mockReturnValue(
			loadedQuery({
				data: [makeNormativeTableListItem({ ...current, revisionCount: 2 })],
			}),
		);
		hooks.table.mockImplementation((id: string) =>
			loadedQuery({ data: id === "1" ? replaced : current }),
		);
		hooks.revisions.mockReturnValue(loadedQuery({ data: [current, replaced] }));
		hooks.compare.mockReturnValue(
			loadedQuery({
				data: {
					from: replaced,
					to: current,
					changed: [],
					included: [],
					removed: [],
				},
			}),
		);
	});

	const openHistory = () => {
		signInAs("reviewer");
		renderPage();
		fireEvent.click(screen.getByRole("button", { name: "Ver Tabela" }));
		fireEvent.click(screen.getByRole("tab", { name: "Histórico" }));
	};

	it("loads a superseded revision read-only in the sheet", () => {
		openHistory();
		fireEvent.click(screen.getByRole("button", { name: "Abrir Revisão 01" }));

		const sheet = within(screen.getByRole("dialog"));

		expect(hooks.table).toHaveBeenLastCalledWith("1", expect.anything());
		expect(sheet.getByRole("tab", { name: "Tabela" })).toHaveAttribute(
			"aria-selected",
			"true",
		);
		expect(sheet.getByText("Substituída")).toBeVisible();
		expect(sheet.getByRole("group")).toBeDisabled();
	});

	it("moves the focus to the revision it opened", () => {
		openHistory();
		fireEvent.click(screen.getByRole("button", { name: "Abrir Revisão 01" }));

		expect(
			within(screen.getByRole("dialog")).getByRole("tab", { name: "Tabela" }),
		).toHaveFocus();
	});
});
