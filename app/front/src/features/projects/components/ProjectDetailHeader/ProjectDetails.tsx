import { Button } from "@components/ui/button";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@components/ui/popover";
import { formatDate } from "@features/shared";
import type { ProjectDetail } from "@services/projects";
import { ChevronDown } from "lucide-react";

import { detailsOf, type StripCell } from "./project-strip";
import { StripTextView } from "./StripTextView";

/** What the strip leaves out, one click away. */
export const ProjectDetails = ({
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
					className="h-auto shrink-0 self-start px-0 md:self-center"
				/>
			}
		>
			Ver Detalhes
			<ChevronDown aria-hidden="true" />
		</PopoverTrigger>
		<PopoverContent
			align="end"
			aria-label="Detalhes do projeto"
			className="w-80 p-5"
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
							<StripTextView text={value} />
						</dd>
					</div>
				))}
			</dl>
			{project.standardsFixedAt ? (
				<p className="mt-3 text-sm text-muted-foreground">
					Revisões fixadas no primeiro envio, em{" "}
					<time dateTime={project.standardsFixedAt} className="font-mono">
						{formatDate(project.standardsFixedAt)}
					</time>
					.
				</p>
			) : null}
		</PopoverContent>
	</Popover>
);
