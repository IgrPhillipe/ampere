import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { makeChecklist } from "@/test/fixtures/project-detail";

import { SubmissionChecks } from "./SubmissionChecks";

vi.mock("@tanstack/react-router", () => ({
	Link: ({
		children,
		to,
		params,
	}: {
		children: ReactNode;
		to: string;
		params: { id: string };
	}) => <a href={to.replace("$id", params.id)}>{children}</a>,
}));

const validation = (pendingCount: number) => ({
	canCalculate: pendingCount === 0,
	pendingCount,
	totalGroups: 1,
	totalUnits: 4,
	totalDeclaredLoadKw: 100,
});

describe("SubmissionChecks", () => {
	it("confirms a complete checklist and units without pending groups", () => {
		render(
			<SubmissionChecks
				projectId="4"
				checklist={makeChecklist({
					items: [{ key: "ART", label: "ART", completed: true }],
				})}
				validation={validation(0)}
			/>,
		);

		expect(screen.getByText("Checklist completo")).toBeVisible();
		expect(screen.getByText("Sem pendências de unidades")).toBeVisible();
		expect(screen.queryByRole("link")).not.toBeInTheDocument();
	});

	it("confirms a calculation without verification alerts", () => {
		render(
			<SubmissionChecks
				projectId="4"
				validation={validation(0)}
				calculation={{ warningsCount: 0 } as never}
			/>,
		);

		expect(
			screen.getByText("Verificação automática sem alertas"),
		).toBeVisible();
	});

	it("tells when the checks could not load instead of loading forever", () => {
		render(<SubmissionChecks projectId="4" />);

		expect(
			screen.getByText("Não foi possível carregar as conferências do envio."),
		).toBeVisible();
		expect(document.querySelector("[aria-busy=true]")).not.toBeInTheDocument();
	});

	it("flags the one check that failed and keeps the others", () => {
		render(
			<SubmissionChecks
				projectId="4"
				validation={validation(0)}
				calculation={{ warningsCount: 0 } as never}
				errors={{ checklist: true }}
			/>,
		);

		expect(
			screen.getByText("Não foi possível conferir o checklist"),
		).toBeVisible();
		expect(screen.getByText("Sem pendências de unidades")).toBeVisible();
		expect(
			screen.getByText("Verificação automática sem alertas"),
		).toBeVisible();
	});

	it("tells once that nothing loaded when every check failed", () => {
		render(
			<SubmissionChecks
				projectId="4"
				errors={{ checklist: true, validation: true, calculation: true }}
			/>,
		);

		expect(
			screen.getByText("Não foi possível carregar as conferências do envio."),
		).toBeVisible();
		expect(screen.queryByRole("list")).not.toBeInTheDocument();
	});

	it("holds its place while the checks load", () => {
		render(<SubmissionChecks projectId="4" isLoading />);

		expect(
			screen.getByRole("heading", { name: "Conferências do Envio" }),
		).toBeVisible();
		expect(document.querySelector("[aria-busy=true]")).toBeInTheDocument();
		expect(screen.queryByRole("list")).not.toBeInTheDocument();
	});

	it("links the verification alerts to the calculation", () => {
		render(
			<SubmissionChecks
				projectId="7"
				validation={validation(1)}
				calculation={{ warningsCount: 2 } as never}
			/>,
		);

		expect(screen.getByText("01 pendência nas unidades")).toBeVisible();
		expect(
			screen.getByRole("link", {
				name: /02 alertas da verificação automática/,
			}),
		).toHaveAttribute("href", "/projetos/7/calculo");
	});
});
