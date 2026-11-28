import { Badge } from "@components/ui/badge";
import { Button } from "@components/ui/button";
import {
	projectStatusBadgeVariants,
	projectStatusLabels,
} from "@features/projects";
import type { MemorialVerification } from "@services/project-versions";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

export const ProjectCard = ({
	project,
}: {
	project: NonNullable<MemorialVerification["project"]>;
}) => (
	<div className="flex flex-col gap-3 border border-border px-4 py-3 text-sm">
		<div className="flex flex-wrap items-center gap-2">
			<p className="font-medium text-foreground">{project.name}</p>
			<Badge variant={projectStatusBadgeVariants[project.status]}>
				{projectStatusLabels[project.status]}
			</Badge>
		</div>
		<p className="text-muted-foreground">
			Projetista {project.owner}
			{project.municipality ? `, ${project.municipality}` : ""}
		</p>
		<Button
			variant="link"
			className="h-auto w-fit px-0"
			nativeButton={false}
			render={<Link to="/projetos/$id" params={{ id: project.id }} />}
		>
			Abrir Projeto
			<ArrowRight aria-hidden="true" />
		</Button>
	</div>
);
