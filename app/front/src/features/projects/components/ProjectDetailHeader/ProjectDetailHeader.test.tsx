import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { makeProjectDetail } from "@/test/fixtures/project-detail";

import { ProjectDetailHeader } from "./ProjectDetailHeader";

const strip = () =>
	screen.getAllByRole("definition")[0].closest("dl") as HTMLElement;
const cell = (label: string) =>
	within(strip()).getByText(label).nextElementSibling;
const caption = (label: string) => cell(label)?.nextElementSibling;
const stripLabels = () =>
	within(strip())
		.getAllByRole("term")
		.map((term) => term.textContent);

const openDetails = () => {
	fireEvent.click(screen.getByRole("button", { name: "Ver Detalhes" }));

	return (label: string) => screen.getByText(label).nextElementSibling;
};

const standards = [
	{ name: "DIS-NOR-053", revision: "REV 06" },
	{ name: "DIS-NOR-030", revision: "REV 07" },
];

describe("ProjectDetailHeader", () => {
	it("shows the analyst the protocol, deadline, standards and findings", () => {
		render(
			<ProjectDetailHeader
				reviewing
				showReviewer={false}
				metrics={[
					{
						label: "Apontamentos",
						value: "01 bloqueante",
						caption: "02 pendentes",
					},
				]}
				project={makeProjectDetail({
					protocol: "2026-2005",
					submittedAt: "2026-10-22T12:00:00Z",
					reviewDeadline: "2026-11-21",
					deadlineStatus: "OVERDUE",
					daysRemaining: -7,
					standards,
				})}
			/>,
		);

		expect(stripLabels()).toEqual([
			"Protocolo",
			"Prazo de retorno",
			"Normas aplicadas",
			"Apontamentos",
		]);
		expect(cell("Protocolo")).toHaveTextContent("2026-2005 v01");
		expect(caption("Protocolo")).toHaveTextContent("Recebido em 22/10/2026");
		expect(cell("Prazo de retorno")).toHaveTextContent("Atrasado 7 dias");
		expect(caption("Prazo de retorno")).toHaveTextContent("Até 21/11/2026");
		expect(cell("Normas aplicadas")).toHaveTextContent("DIS-NOR-053 REV 06");
		expect(caption("Normas aplicadas")).toHaveTextContent(
			"e DIS-NOR-030 REV 07",
		);
		expect(cell("Apontamentos")).toHaveTextContent("01 bloqueante");
		expect(caption("Apontamentos")).toHaveTextContent("02 pendentes");
	});

	it("keeps every cut value readable in its title", () => {
		render(
			<ProjectDetailHeader
				reviewing
				project={makeProjectDetail({
					standards,
					submittedAt: "2026-10-22T12:00:00Z",
				})}
			/>,
		);

		expect(
			within(cell("Normas aplicadas") as HTMLElement).getByTitle(
				"DIS-NOR-053 REV 06",
			),
		).toBeInTheDocument();
		expect(caption("Normas aplicadas")).toHaveAttribute(
			"title",
			"e DIS-NOR-030 REV 07",
		);
		expect(caption("Protocolo")).toHaveAttribute(
			"title",
			"Recebido em 22/10/2026",
		);
		expect(within(strip()).getByText("Prazo de retorno")).toHaveAttribute(
			"title",
			"Prazo de retorno",
		);
	});

	it("draws the skeleton of a metric still on its way", () => {
		render(
			<ProjectDetailHeader
				reviewing
				metrics={[{ label: "Apontamentos", isLoading: true }]}
				project={makeProjectDetail()}
			/>,
		);

		const value = cell("Apontamentos") as HTMLElement;
		expect(value.querySelector('[data-slot="skeleton"]')).toBeInTheDocument();
		expect(value).not.toHaveTextContent("Não informado");
	});

	it("marks every date of the strip and the details as a time", () => {
		render(
			<ProjectDetailHeader
				project={makeProjectDetail({
					status: "APPROVED",
					reviewedAt: "2026-11-10T12:00:00Z",
					approvalValidUntil: "2029-11-10",
					standardsFixedAt: "2026-10-02T12:00:00Z",
				})}
			/>,
		);

		expect(caption("Protocolo")?.querySelector("time")).toHaveAttribute(
			"dateTime",
			"2026-11-10T12:00:00Z",
		);
		expect(cell("Válido até")?.querySelector("time")).toHaveAttribute(
			"dateTime",
			"2029-11-10",
		);

		const detail = openDetails();

		expect(detail("Enviado em")?.querySelector("time")).toHaveAttribute(
			"dateTime",
			"2026-10-02T12:00:00Z",
		);
		expect(
			screen.getByText(/Revisões fixadas/).querySelector("time"),
		).toHaveTextContent("02/10/2026");
	});

	it("marks an overdue deadline in medium ink", () => {
		render(
			<ProjectDetailHeader
				reviewing
				project={makeProjectDetail({
					deadlineStatus: "DUE_TODAY",
					daysRemaining: 0,
				})}
			/>,
		);

		expect(cell("Prazo de retorno")).toHaveTextContent("Vence hoje");
		expect(cell("Prazo de retorno")).toHaveAttribute("data-attention");
	});

	it("names the analyst to whoever is not responsible for the review", () => {
		render(
			<ProjectDetailHeader
				reviewing
				project={makeProjectDetail({ reviewerName: "Alice Analista" })}
			/>,
		);

		expect(cell("Analista")).toHaveTextContent("Alice Analista");
		// A long name is cut instead of pushing the strip past the screen, so its title keeps it whole.
		expect(
			within(cell("Analista") as HTMLElement).getByTitle("Alice Analista"),
		).toBeInTheDocument();
	});

	it("shows a draft only its protocol and standards", () => {
		render(
			<ProjectDetailHeader
				project={makeProjectDetail({
					status: "DRAFT",
					reviewCycle: 0,
					lastActivityAt: "2026-10-20T15:00:00Z",
				})}
			/>,
		);

		expect(stripLabels()).toEqual(["Protocolo", "Normas aplicadas"]);
		expect(cell("Protocolo")).toHaveTextContent(/^2026-1004$/);
		expect(caption("Protocolo")).toHaveTextContent(
			"Última movimentação 20/10/2026",
		);
	});

	it("shows the designer the deadline and the analyst of a sent project", () => {
		render(
			<ProjectDetailHeader
				project={makeProjectDetail({ reviewerName: null })}
			/>,
		);

		expect(stripLabels()).toEqual([
			"Protocolo",
			"Prazo de retorno",
			"Normas aplicadas",
			"Analista",
		]);
		expect(caption("Protocolo")).toHaveTextContent("Enviado em 02/10/2026");
		expect(cell("Prazo de retorno")).toHaveTextContent("30 dias restantes");
		expect(cell("Analista")).toHaveTextContent("Aguardando atribuição");
	});

	it("shows the next version and the open findings of a rejected project", () => {
		render(
			<ProjectDetailHeader
				correcting
				project={makeProjectDetail({
					status: "REJECTED",
					reviewedAt: "2026-10-30T12:00:00Z",
					openFindingsCount: 3,
				})}
			/>,
		);

		expect(stripLabels()).toEqual([
			"Protocolo",
			"Apontamentos em aberto",
			"Normas aplicadas",
		]);
		expect(cell("Protocolo")).toHaveTextContent("2026-1004 v02");
		expect(caption("Protocolo")).toHaveTextContent("Devolvido em 30/10/2026");
		expect(cell("Apontamentos em aberto")).toHaveTextContent("03");
	});

	it("shows the approval, validity and approved demand of an expired project", () => {
		render(
			<ProjectDetailHeader
				project={makeProjectDetail({
					status: "EXPIRED",
					reviewedAt: "2023-11-09T15:00:00Z",
					reviewDeadline: null,
					deadlineStatus: null,
					daysRemaining: null,
					approvalValidUntil: "2026-11-10",
				})}
			/>,
		);

		expect(caption("Protocolo")).toHaveTextContent("Aprovado em 09/11/2023");
		expect(cell("Validade encerrada")).toHaveTextContent("10/11/2026");
		expect(cell("Demanda aprovada")).toHaveTextContent("61,2 kVA");
		expect(screen.queryByText("Prazo de retorno")).not.toBeInTheDocument();
	});

	it("keeps the rest of the project in the details", () => {
		render(
			<ProjectDetailHeader
				project={makeProjectDetail({
					technicalResponsible: { name: "Ana Lima", crea: "1684D/PE" },
					consumerUnitsCount: 1,
					demandKva: null,
					standardsFixedAt: "2026-10-02T12:00:00Z",
				})}
			/>,
		);

		const detail = openDetails();

		expect(detail("Responsável técnico")).toHaveTextContent(
			"Ana Lima, CREA 1684D/PE",
		);
		expect(detail("Unidades")).toHaveTextContent("01 unidade");
		expect(detail("Demanda")).toHaveTextContent("Sem cálculo");
		// The strip already dates the submission and names the analyst.
		expect(screen.getAllByText(/Enviado em/)).toHaveLength(1);
		expect(screen.getAllByText("Analista")).toHaveLength(1);
		expect(detail("Dias corridos")).toHaveTextContent("12 dias");
		expect(screen.queryByText("Dias suspensos")).not.toBeInTheDocument();
		expect(
			screen.getByText(/Revisões fixadas no primeiro envio/),
		).toHaveTextContent("Revisões fixadas no primeiro envio, em 02/10/2026.");
	});

	it("shows the frozen deadline and the suspended days of a rejected project", () => {
		render(
			<ProjectDetailHeader
				project={makeProjectDetail({
					status: "REJECTED",
					reviewSuspended: true,
					daysRemaining: 1,
					suspendedDays: 4,
				})}
			/>,
		);

		const detail = openDetails();

		expect(detail("Prazo suspenso")).toHaveTextContent("1 dia restante");
		expect(detail("Dias suspensos")).toHaveTextContent("4 dias");
	});

	it("lets the analyst name give way on a narrow line", () => {
		// jsdom has no layout: the attribute that drives the shrinking stands in for the 1024px measurement.
		render(
			<ProjectDetailHeader
				reviewing
				metrics={[{ label: "Apontamentos", value: "01 bloqueante" }]}
				project={makeProjectDetail({ reviewerName: "Alice Analista" })}
			/>,
		);

		const cellOf = (label: string) =>
			within(strip()).getByText(label).parentElement;

		expect(cellOf("Analista")).toHaveAttribute("data-shrinks");
		for (const label of ["Protocolo", "Prazo de retorno", "Normas aplicadas"]) {
			expect(cellOf(label)).not.toHaveAttribute("data-shrinks");
		}
	});

	it("names the details dialog", () => {
		render(<ProjectDetailHeader project={makeProjectDetail()} />);

		openDetails();

		expect(
			screen.getByRole("dialog", { name: "Detalhes do projeto" }),
		).toBeInTheDocument();
	});

	it("dates the submission in the details when the strip does not", () => {
		render(
			<ProjectDetailHeader
				project={makeProjectDetail({
					status: "APPROVED",
					reviewedAt: "2026-11-10T12:00:00Z",
					reviewerName: "Alice Analista",
				})}
			/>,
		);

		const detail = openDetails();

		expect(detail("Enviado em")).toHaveTextContent("02/10/2026");
		expect(detail("Analista")).toHaveTextContent("Alice Analista");
	});

	it("leaves out of the details what a draft and an approval already show", () => {
		const { unmount } = render(
			<ProjectDetailHeader
				project={makeProjectDetail({ status: "DRAFT", reviewCycle: 0 })}
			/>,
		);
		openDetails();

		expect(screen.getAllByText(/Última movimentação/)).toHaveLength(1);
		unmount();

		render(
			<ProjectDetailHeader
				project={makeProjectDetail({
					status: "APPROVED",
					reviewedAt: "2026-11-10T12:00:00Z",
				})}
			/>,
		);
		openDetails();

		expect(screen.getByText("Demanda aprovada")).toBeInTheDocument();
		expect(screen.queryByText("Demanda")).not.toBeInTheDocument();
	});

	it("does not claim fixed revisions for a draft", () => {
		render(
			<ProjectDetailHeader
				project={makeProjectDetail({ status: "DRAFT", standardsFixedAt: null })}
			/>,
		);

		openDetails();

		expect(screen.queryByText(/Revisões fixadas/)).not.toBeInTheDocument();
	});
});
