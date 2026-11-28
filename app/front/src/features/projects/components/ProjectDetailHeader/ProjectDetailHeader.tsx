import { Skeleton } from "@components/ui/skeleton";
import { formatPostalCode } from "@features/shared";
import { cn } from "@lib/utils";
import type { ProjectDetail } from "@services/projects";
import type { ReactNode } from "react";

import { projectStatusLabels } from "../../constants";
import { AttentionDot } from "../ProjectSectionNav";
import { ProjectDetails } from "./ProjectDetails";
import {
	cellsOf,
	type HeaderMetric,
	plainText,
	type StripCell,
} from "./project-strip";
import { StripTextView } from "./StripTextView";

export type { HeaderMetric } from "./project-strip";

/** The divider and gap of the tabs, on every cell but the first of each visual row. */
const cellClassName =
	"relative flex min-w-0 flex-none flex-col gap-1 before:absolute before:top-1/2 before:left-0 before:hidden before:h-5 before:w-px before:-translate-y-1/2 before:bg-border even:pl-5 even:before:block lg:pr-5 lg:pl-5 lg:before:block lg:first:pl-0 lg:first:before:hidden";

const StripCellView = ({
	label,
	value,
	caption,
	isLoading = false,
	attention,
	shrinks = false,
}: StripCell) => (
	<div
		data-shrinks={shrinks || undefined}
		className={cn(
			cellClassName,
			"lg:data-shrinks:min-w-24 lg:data-shrinks:shrink",
		)}
	>
		<dt
			title={label}
			className="truncate font-mono text-2xs tracking-[0.11em] text-faint-foreground uppercase"
		>
			{label}
		</dt>
		<dd
			data-attention={attention || undefined}
			className="flex items-center gap-2 font-mono text-sm whitespace-nowrap text-foreground data-attention:font-medium"
		>
			{attention ? <AttentionDot /> : null}
			{isLoading ? (
				<Skeleton className="h-5 w-24" />
			) : (
				<span title={plainText(value)} className="truncate">
					{value ? <StripTextView text={value} /> : "Não informado"}
				</span>
			)}
		</dd>
		{caption ? (
			<dd
				title={plainText(caption)}
				className="truncate font-mono text-2xs text-faint-foreground"
			>
				<StripTextView text={caption} />
			</dd>
		) : null}
	</div>
);

const addressOf = (project: ProjectDetail) =>
	[
		project.address,
		`${project.municipality}/${project.state}`,
		project.postalCode ? `CEP ${formatPostalCode(project.postalCode)}` : null,
	]
		.filter(Boolean)
		.join(", ");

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
			{/* Below md "Ver Detalhes" takes its own line, so the cells keep the whole width. */}
			<div className="flex flex-col gap-y-3 border-b border-border px-6 py-4 md:flex-row md:items-start md:gap-x-5 md:px-10">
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
