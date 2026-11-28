import { describeDeadline, formatDays } from "@components/DeadlineStatusBadge";
import {
	formatDate,
	formatKva,
	formatStandards,
	padCount,
} from "@features/shared";
import type { ProjectDetail } from "@services/projects";
import type { DeadlineStatus } from "@services/review-queue";

import { projectVersion, wasApproved } from "../../constants";

export interface HeaderMetric {
	label: string;
	value?: string;
	caption?: string;
	/** The figure is on its way: the cell draws its own skeleton. */
	isLoading?: boolean;
}

/** A date the view prints as "<prefix> dd/mm/aaaa" inside a `<time>`. */
export interface StripDate {
	prefix?: string;
	/** ISO date or instant, as the API sends it. */
	date: string;
}

export type StripText = string | StripDate;

/** The text a screen reader and a cut value's `title` get. */
export const plainText = (text?: StripText) =>
	text === undefined || typeof text === "string"
		? text
		: [text.prefix, formatDate(text.date)].filter(Boolean).join(" ");

export interface StripCell extends Omit<HeaderMetric, "value" | "caption"> {
	value?: StripText;
	caption?: StripText;
	/** Deadline reached: medium ink and the attention dot of the tabs. */
	attention?: boolean;
	/** A name that gives way when the line runs short, cut with an ellipsis. */
	shrinks?: boolean;
	/** Facts this cell already shows, so the details leave them out. */
	covers?: StripFact[];
}

export type StripFact = "sent" | "reviewer" | "demand" | "lastActivity";

const dated = (prefix: string, date?: string | null): StripDate | undefined =>
	date ? { prefix, date } : undefined;

export const demandOf = (project: Pick<ProjectDetail, "demandKva">) =>
	project.demandKva === null ? "Sem cálculo" : formatKva(project.demandKva, 1);

const statusOfFrozenDeadline = (daysRemaining: number): DeadlineStatus => {
	if (daysRemaining < 0) return "OVERDUE";
	if (daysRemaining === 0) return "DUE_TODAY";
	return "ON_TIME";
};

const deadlineCell = (project: ProjectDetail): StripCell => ({
	label: "Prazo de retorno",
	value:
		project.deadlineStatus && project.daysRemaining != null
			? describeDeadline(project.deadlineStatus, project.daysRemaining, {
					withRemaining: true,
				})
			: project.reviewDeadline
				? { date: project.reviewDeadline }
				: "Prazo indisponível",
	caption: dated("Até", project.reviewDeadline),
	attention:
		project.deadlineStatus === "OVERDUE" ||
		project.deadlineStatus === "DUE_TODAY",
});

export interface CellOptions {
	reviewing: boolean;
	correcting: boolean;
	showReviewer: boolean;
	metrics: HeaderMetric[];
}

/** Four or five fixed cells per role and status; the rest waits in the details. */
export const cellsOf = (
	project: ProjectDetail,
	{ reviewing, correcting, showReviewer, metrics }: CellOptions,
): StripCell[] => {
	const version = correcting ? projectVersion(project) : project.reviewCycle;
	const protocol = (caption?: StripDate, covers?: StripFact[]): StripCell => ({
		label: "Protocolo",
		value: `${project.protocol}${version > 0 ? ` v${padCount(version)}` : ""}`,
		caption,
		covers,
	});
	const norms = formatStandards(project.standards, project.standardsFixedAt);
	const standards: StripCell = {
		label: "Normas aplicadas",
		value: norms.main ?? "Não informada",
		caption: norms.others,
	};
	const reviewer: StripCell = {
		label: "Analista",
		value: project.reviewerName ?? "Aguardando atribuição",
		shrinks: true,
		covers: ["reviewer"],
	};

	if (project.status === "UNDER_REVIEW") {
		return reviewing
			? [
					protocol(dated("Recebido em", project.submittedAt), ["sent"]),
					deadlineCell(project),
					standards,
					...metrics,
					...(showReviewer ? [reviewer] : []),
				]
			: [
					protocol(dated("Enviado em", project.submittedAt), ["sent"]),
					deadlineCell(project),
					standards,
					reviewer,
				];
	}

	if (project.status === "REJECTED") {
		return [
			protocol(dated("Devolvido em", project.reviewedAt)),
			{
				label: "Apontamentos em aberto",
				value: padCount(project.openFindingsCount),
			},
			standards,
			...metrics,
		];
	}

	if (wasApproved(project.status)) {
		return [
			protocol(dated("Aprovado em", project.reviewedAt)),
			{
				label:
					project.status === "EXPIRED" ? "Validade encerrada" : "Válido até",
				value: project.approvalValidUntil
					? { date: project.approvalValidUntil }
					: undefined,
			},
			standards,
			{
				label: "Demanda aprovada",
				value: demandOf(project),
				covers: ["demand"],
			},
			...metrics,
		];
	}

	return [
		protocol(dated("Última movimentação", project.lastActivityAt), [
			"lastActivity",
		]),
		standards,
		...metrics,
	];
};

/** Everything the strip leaves out, in the order it is asked about. */
export const detailsOf = (
	project: ProjectDetail,
	reviewing: boolean,
	strip: StripCell[],
) => {
	const covered = new Set(strip.flatMap(({ covers = [] }) => covers));
	const reviewClock =
		project.status === "UNDER_REVIEW" || project.status === "REJECTED";
	const rows: { label: string; value: StripText; fact?: StripFact }[] = [
		{
			label: "Responsável técnico",
			value: project.technicalResponsible
				? `${project.technicalResponsible.name}, CREA ${project.technicalResponsible.crea}`
				: "Não informado",
		},
		{
			label: "Unidades",
			value: `${padCount(project.consumerUnitsCount)} ${project.consumerUnitsCount === 1 ? "unidade" : "unidades"}`,
		},
		{
			label: "Demanda",
			value: demandOf(project),
			fact: "demand",
		},
	];

	if (project.submittedAt) {
		rows.push({
			label: reviewing ? "Recebido em" : "Enviado em",
			value: { date: project.submittedAt },
			fact: "sent",
		});
	}
	if (reviewClock && project.elapsedDays != null) {
		rows.push({
			label: "Dias corridos",
			value: formatDays(project.elapsedDays),
		});
	}
	if (reviewClock && project.suspendedDays) {
		rows.push({
			label: "Dias suspensos",
			value: formatDays(project.suspendedDays),
		});
	}
	if (
		project.status === "REJECTED" &&
		project.reviewSuspended &&
		project.daysRemaining != null
	) {
		rows.push({
			label: "Prazo suspenso",
			value: describeDeadline(
				statusOfFrozenDeadline(project.daysRemaining),
				project.daysRemaining,
				{ withRemaining: true },
			),
		});
	}
	if (project.reviewerName) {
		rows.push({
			label: "Analista",
			value: project.reviewerName,
			fact: "reviewer",
		});
	}
	rows.push({
		label: "Última movimentação",
		value: { date: project.lastActivityAt },
		fact: "lastActivity",
	});

	return rows.filter(({ fact }) => !fact || !covered.has(fact));
};
