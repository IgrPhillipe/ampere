import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { makeNormativeTable } from "@/test/fixtures/normative-table";
import { loadedQuery, signInAs } from "@/test/fixtures/project-detail";

import { NormativeTableSheet } from "./NormativeTableSheet";

const table = makeNormativeTable({
	id: "7",
	rows: [{ upperBound: 25, value: 1.5 }],
});

vi.mock("@services/normative-tables", async (importOriginal) => ({
	...(await importOriginal<typeof import("@services/normative-tables")>()),
	useGetNormativeTableCodes: () => loadedQuery({ data: [] }),
	useGetNormativeTable: () => loadedQuery({ data: table }),
	useGetNormativeTableRevisions: () => loadedQuery({ data: [table] }),
}));

const renderSheet = (tableId: string | null) =>
	render(
		<QueryClientProvider client={new QueryClient()}>
			<NormativeTableSheet
				open
				tableId={tableId}
				onCreated={vi.fn()}
				onOpenRevision={vi.fn()}
				onClose={vi.fn()}
			/>
		</QueryClientProvider>,
	);

describe("NormativeTableSheet", () => {
	it("shows the names in the metadata and opens the history tab", () => {
		signInAs("admin");
		renderSheet("7");

		expect(screen.getByText("Ana Gestora")).toBeVisible();
		expect(screen.getByText("Bruno Conferente")).toBeVisible();
		expect(screen.getByText("Aprovação")).toBeVisible();

		fireEvent.click(screen.getByRole("tab", { name: "Histórico" }));

		expect(screen.getByRole("region", { name: "Revisões" })).toBeVisible();
	});

	it("has no history while a new table is typed", () => {
		signInAs("admin");
		renderSheet(null);

		expect(
			screen.queryByRole("tab", { name: "Histórico" }),
		).not.toBeInTheDocument();
	});
});
