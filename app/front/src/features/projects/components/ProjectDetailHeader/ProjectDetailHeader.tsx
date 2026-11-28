import { describeDeadline, formatDays } from "@components/DeadlineStatusBadge";
import { Button } from "@components/ui/button";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@components/ui/popover";
import { Skeleton } from "@components/ui/skeleton";
import {
	formatDate,
	formatKva,
	formatPostalCode,
	formatStandards,
	padCount,
} from "@features/shared";
import { cn } from "@lib/utils";
import type { ProjectDetail } from "@services/projects";
import type { DeadlineStatus } from "@services/review-queue";
import { ChevronDown } from "lucide-react";
import { isValidElement, type ReactNode } from "react";

import {
	projectStatusLabels,
	projectVersion,
	wasApproved,
} from "../../constants";

export interface HeaderMetric {
	label: string;
	value?: ReactNode;
	caption?: ReactNode;
}

interface StripCell extends HeaderMetric {
	/** Deadline reached: medium ink and the attention dot of the tabs. */
	attention?: boolean;
	/** A name that gives way when the line runs short, cut with an ellipsis. */
	shrinks?: boolean;
	/** Facts this cell already shows, so the details leave them out. */
	covers?: StripFact[];
}

type StripFact = "sent" | "reviewer" | "demand" | "lastActivity";

/** The divider and gap of the tabs, on every cell but the first of each visual row. */
const cellClassName =
	"relative flex min-w-0 flex-none flex-col gap-1 before:absolute before:top-1/2 before:left-0 before:hidden before:h-5 before:w-px before:-translate-y-1/2 before:bg-border even:pl-5 even:before:block lg:pr-5 lg:pl-5 lg:before:block lg:first:pl-0 lg:first:before:hidden";

const textOf = (node: ReactNode) =>
	typeof node === "string" ? node : undefined;

const StripCellView = ({
	label,
	value,
	caption,
	attention,
	shrinks = false,
}: StripCell) => (
	<div className={cn(cellClassName, shrinks && "lg:min-w-24 lg:shrink")}>
		<dt className="truncate font-mono text-2xs tracking-[0.11em] whitespace-nowrap text-faint-foreground uppercase">
			{label}
		</dt>
		<dd
			className={cn(
				"flex items-center gap-2 font-mono text-sm whitespace-nowrap text-foreground",
				attention && "font-medium",
			)}
		>
			{attention ? (
				<span
					aria-hidden="true"
					className="size-1.5 shrink-0 rounded-full bg-attention"
				/>
			) : null}
			{/* A loading skeleton is a block, so only text goes in the truncating span. */}
			{isValidElement(value) ? (
				value
			) : (
				<span title={shrinks ? textOf(value) : undefined} className="truncate">
					{value ?? "Não informado"}
				</span>
			)}
		</dd>
		{caption ? (
			<dd
				title={shrinks ? textOf(caption) : undefined}
				className="truncate font-mono text-2xs whitespace-nowrap text-faint-foreground"
			>
				{caption}
			</dd>
		) : null}
	</div>
);

const dated = (label: string, value?: string | null) =>
	value ? `${label} ${formatDate(value)}` : undefined;

const statusOfFrozenDeadline = (daysRemaining: number): DeadlineStatus => {
	if (daysRemaining < 0) return "OVERDUE";
	if (daysRemaining === 0) return "DUE_TODAY";
	return "ON_TIME";
};

const addressOf = (project: ProjectDetail) =>
	[
		project.address,
		`${project.municipality}/${project.state}`,
		project.postalCode ? `CEP ${formatPostalCode(project.postalCode)}` : null,
	]
		.filter(Boolean)
		.join(", ");

const deadlineCell = (project: ProjectDetail): StripCell => ({
	label: "Prazo de retorno",
	value:
		project.deadlineStatus && project.daysRemaining != null
			? describeDeadline(project.deadlineStatus, project.daysRemaining, {
					withRemaining: true,
				})
			: project.reviewDeadline
				? formatDate(project.reviewDeadline)
				: "Prazo indisponível",
	caption: dated("Até", project.reviewDeadline),
	attention:
		project.deadlineStatus === "OVERDUE" ||
		project.deadlineStatus === "DUE_TODAY",
});

interface CellOptions {
	reviewing: boolean;
	correcting: boolean;
	showReviewer: boolean;
	metrics: HeaderMetric[];
}

/** Four or five fixed cells per role and status; the rest waits in the details. */
const cellsOf = (
	project: ProjectDetail,
	{ reviewing, correcting, showReviewer, metrics }: CellOptions,
): StripCell[] => {
	const version = correcting ? projectVersion(project) : project.reviewCycle;
	const protocol = (caption?: string, covers?: StripFact[]): StripCell => ({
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
					? formatDate(project.approvalValidUntil)
					: undefined,
			},
			standards,
			{
				label: "Demanda aprovada",
				value:
					project.demandKva === null
						? "Sem cálculo"
						: formatKva(project.demandKva, 1),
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
const detailsOf = (
	project: ProjectDetail,
	reviewing: boolean,
	strip: StripCell[],
) => {
	const covered = new Set(strip.flatMap(({ covers = [] }) => covers));
	const reviewClock =
		project.status === "UNDER_REVIEW" || project.status === "REJECTED";
	const rows: { label: string; value: string; fact?: StripFact }[] = [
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
			value:
				project.demandKva === null
					? "Sem cálculo"
					: formatKva(project.demandKva, 1),
			fact: "demand",
		},
	];

	if (project.submittedAt) {
		rows.push({
			label: reviewing ? "Recebido em" : "Enviado em",
			value: formatDate(project.submittedAt),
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
		value: formatDate(project.lastActivityAt),
		fact: "lastActivity",
	});

	return rows.filter(({ fact }) => !fact || !covered.has(fact));
};

const ProjectDetails = ({
	project,
	reviewing,
	strip,
}: {
	project: ProjectDetail;
	reviewing: boolean;
	strip: StripCell[];
}) => (
	<Popover>
		<PopoverTrigger
			render={
				<Button
					variant="link"
					size="sm"
					className="h-auto shrink-0 self-center px-0"
				/>
			}
		>
			Ver Detalhes
			<ChevronDown aria-hidden="true" />
		</PopoverTrigger>
		<PopoverContent
			align="end"
			aria-label="Detalhes do projeto"
			className="w-80 rounded-none p-5"
		>
			<dl className="flex flex-col">
				{detailsOf(project, reviewing, strip).map(({ label, value }) => (
					<div
						key={label}
						className="flex items-baseline justify-between gap-4 border-b border-border-soft py-2 first:pt-0"
					>
						<dt className="font-mono text-2xs tracking-[0.11em] text-faint-foreground uppercase">
							{label}
						</dt>
						<dd className="text-right font-mono text-sm text-foreground">
							{value}
						</dd>
					</div>
				))}
			</dl>
			{project.standardsFixedAt ? (
				<p className="mt-3 text-sm text-muted-foreground">
					Revisões fixadas no primeiro envio, em{" "}
					{formatDate(project.standardsFixedAt)}.
				</p>
			) : null}
		</PopoverContent>
	</Popover>
);

interface ProjectDetailHeaderProps {
	project?: ProjectDetail;
	/** Read as the eyebrow above the name. */
	breadcrumb?: ReactNode;
	isLoading?: boolean;
	reanalysis?: boolean;
	/** The analyst's view: the strip dates the receipt of the project. */
	reviewing?: boolean;
	/** The designer sees the version a rejected project is being corrected into. */
	correcting?: boolean;
	/** Whoever is not the responsible analyst sees who is. */
	showReviewer?: boolean;
	/** Page-specific figures shown after the project's own. */
	metrics?: HeaderMetric[];
	/** Text links beside the name; the screen's primary stays in the footer. */
	actions?: ReactNode;
	className?: string;
}

export const ProjectDetailHeader = ({
	project,
	breadcrumb,
	isLoading = false,
	reanalysis = false,
	reviewing = false,
	correcting = false,
	showReviewer = true,
	metrics = [],
	actions,
	className,
}: ProjectDetailHeaderProps) => {
	const cells = project
		? cellsOf(project, { reviewing, correcting, showReviewer, metrics })
		: [];

	return (
		<header className={cn("flex flex-col border-b border-border", className)}>
			<div className="flex items-start gap-x-5 border-b border-border px-6 py-4 md:px-10">
				{project ? (
					<dl className="grid min-w-0 flex-1 grid-cols-2 gap-y-4 lg:flex">
						{cells.map((cell) => (
							<StripCellView key={cell.label} {...cell} />
						))}
					</dl>
				) : isLoading ? (
					<div aria-busy="true" className="flex flex-1 gap-5">
						<Skeleton className="h-9 w-32" />
						<Skeleton className="h-9 w-32" />
					</div>
				) : (
					<div className="flex-1" />
				)}

				{project ? (
					<ProjectDetails
						project={project}
						reviewing={reviewing}
						strip={cells}
					/>
				) : null}
			</div>

			<div className="flex flex-col gap-5 px-6 pt-6 pb-6 md:px-10 lg:flex-row lg:items-end lg:justify-between">
				<div className="flex min-w-0 flex-col gap-3">
					{breadcrumb}

					{project ? (
						<h1 className="font-heading text-3xl font-medium tracking-[-0.032em]">
							{project.name}
						</h1>
					) : (
						<Skeleton className="h-10 w-80 max-w-full" />
					)}

					{project ? (
						<div className="flex flex-wrap items-center gap-x-5 gap-y-2">
							<p className="flex items-center gap-2 border-l-2 border-foreground py-0.5 pl-2.5 font-mono text-2xs leading-none tracking-[0.11em] text-foreground uppercase">
								<span>
									<span className="sr-only">Situação: </span>
									{projectStatusLabels[project.status]}
								</span>
								{reanalysis ? (
									<span className="text-muted-foreground">(Reanálise)</span>
								) : null}
							</p>
							<p className="text-sm text-muted-foreground">
								{addressOf(project)}
							</p>
						</div>
					) : (
						<Skeleton className="h-4 w-64 max-w-full" />
					)}
				</div>

				{actions ? (
					<div className="flex shrink-0 flex-wrap items-center gap-x-6 gap-y-2">
						{actions}
					</div>
				) : null}
			</div>
		</header>
	);
};
