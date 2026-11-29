import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
	makeNormativeTable,
	makeNormativeTableListItem,
} from "@/test/fixtures/normative-table";
import { signInAs } from "@/test/fixtures/project-detail";

import { NormativeTablesTable } from "./NormativeTablesTable";

const pendingDraft = makeNormativeTable({
	id: "2",
	status: "DRAFT",
	registeredBy: "revisor@ampere.com",
	registeredByName: "Rita Revisora",
	verifiedBy: null,
	verifiedByName: null,
	verifiedAt: null,
});

const line = makeNormativeTableListItem({
	rowCount: 4,
	revisionCount: 3,
	pendingRevision: pendingDraft,
});

describe("NormativeTablesTable", () => {
	it("offers to clear the filters when they leave no table", () => {
		const onClearFilters = vi.fn();
		render(
			<NormativeTablesTable
				tables={[]}
				onOpen={vi.fn()}
				onClearFilters={onClearFilters}
			/>,
		);

		expect(
			screen.getByText(
				"Nenhuma tabela encontrada para os critérios informados",
			),
		).toBeInTheDocument();

		fireEvent.click(screen.getByRole("button", { name: "Limpar Filtros" }));

		expect(onClearFilters).toHaveBeenCalledOnce();
	});

	it("asks for the first table without filters", () => {
		render(<NormativeTablesTable tables={[]} onOpen={vi.fn()} />);

		expect(screen.getByText("Nenhuma tabela cadastrada")).toBeInTheDocument();
		expect(
			screen.queryByRole("button", { name: "Limpar Filtros" }),
		).not.toBeInTheDocument();
	});

	it("shows the published revision once and leads its review to the draft", () => {
		signInAs("reviewer");
		const onOpen = vi.fn();
		render(<NormativeTablesTable tables={[line]} onOpen={onOpen} />);

		expect(screen.getAllByText("Vigente")[0]).toBeVisible();
		expect(screen.getAllByText("Revisão Pendente")[0]).toBeVisible();
		expect(screen.getAllByText("03 revisões")[0]).toBeVisible();
		expect(screen.getByText(/Aguardando sua revisão/)).toBeInTheDocument();

		fireEvent.click(screen.getByRole("button", { name: "Revisar" }));

		expect(onOpen).toHaveBeenCalledExactlyOnceWith(pendingDraft);
	});

	it("opens the revision the line shows from the row and the card", () => {
		signInAs("reviewer");
		const onOpen = vi.fn();
		render(<NormativeTablesTable tables={[line]} onOpen={onOpen} />);

		const [, row] = within(screen.getByRole("table")).getAllByRole("row");
		fireEvent.click(within(row).getByText("Bruno Conferente"));
		fireEvent.click(
			within(screen.getByRole("list")).getByRole("button", {
				name: /Quadro 37/,
			}),
		);

		expect(onOpen).toHaveBeenCalledTimes(2);
		expect(onOpen).toHaveBeenNthCalledWith(1, line);
		expect(onOpen).toHaveBeenNthCalledWith(2, line);
	});

	it("leads the attention bar to the draft waiting for review", () => {
		signInAs("reviewer");
		const onOpen = vi.fn();
		render(<NormativeTablesTable tables={[line]} onOpen={onOpen} />);

		fireEvent.click(screen.getByText(/Aguardando sua revisão/));

		expect(onOpen).toHaveBeenCalledExactlyOnceWith(pendingDraft);
	});

	it("opens the line itself when nothing waits for review", () => {
		signInAs("reviewer");
		const onOpen = vi.fn();
		const published = { ...line, revisionCount: 1, pendingRevision: null };
		render(<NormativeTablesTable tables={[published]} onOpen={onOpen} />);

		expect(screen.queryByText("Revisão Pendente")).not.toBeInTheDocument();
		expect(screen.queryByText("01 revisão")).not.toBeInTheDocument();

		fireEvent.click(screen.getByRole("button", { name: "Ver Tabela" }));

		expect(onOpen).toHaveBeenCalledExactlyOnceWith(published);
	});

	it("reads a superseded line as it was, without the pending review", () => {
		signInAs("reviewer");
		const onOpen = vi.fn();
		const superseded = makeNormativeTableListItem({
			status: "SUPERSEDED",
			supersededAt: "2026-11-15T12:00:00Z",
			revisionCount: 3,
		});
		render(<NormativeTablesTable tables={[superseded]} onOpen={onOpen} />);

		expect(screen.queryByText("Revisão Pendente")).not.toBeInTheDocument();
		expect(
			screen.queryByText(/Aguardando sua revisão/),
		).not.toBeInTheDocument();

		fireEvent.click(screen.getByRole("button", { name: "Ver Tabela" }));

		expect(onOpen).toHaveBeenCalledExactlyOnceWith(superseded);
	});
});
