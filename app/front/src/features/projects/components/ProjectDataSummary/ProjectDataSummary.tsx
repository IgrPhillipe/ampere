import { SectionHeading } from "@components/SectionHeading";
import { formatPostalCode, formatStandards } from "@features/shared";
import { cn } from "@lib/utils";
import type { ProjectDetail } from "@services/projects";

import {
	buildingTypeLabels,
	connectionTypeLabels,
	entranceStandardLabels,
	voltageLabels,
} from "../../constants";

interface FieldProps {
	label: string;
	value?: string | null;
	/** Codes and counts read in mono, as in the form. */
	mono?: boolean;
}

const Field = ({ label, value, mono = false }: FieldProps) => (
	<div className="flex flex-col gap-1.5 border-b border-border-soft pb-3">
		<dt className="font-mono text-2xs tracking-[0.11em] text-faint-foreground uppercase">
			{label}
		</dt>
		<dd
			className={cn("text-base text-foreground", mono && value && "font-mono")}
		>
			{value || "Não informado"}
		</dd>
	</div>
);

interface ProjectDataSummaryProps {
	project: ProjectDetail;
}

/** The building's data as the analyst reads it: ink values, no disabled inputs. */
export const ProjectDataSummary = ({ project }: ProjectDataSummaryProps) => {
	const standards = formatStandards(
		project.standards,
		project.standardsFixedAt,
	);

	return (
		<div className="min-w-0 space-y-9.5 px-6 py-8 md:px-10">
			<section aria-labelledby="identificacao-titulo">
				<SectionHeading id="identificacao-titulo">Identificação</SectionHeading>
				<dl className="mt-5 grid gap-x-9.5 gap-y-5 md:grid-cols-2">
					<Field label="Nome do projeto" value={project.name} />
					<Field
						label="CEP"
						mono
						value={
							project.postalCode ? formatPostalCode(project.postalCode) : null
						}
					/>
					<Field label="UF" value={project.state} />
					<Field label="Município" value={project.municipality} />
					<Field label="Endereço" value={project.address} />
					<Field label="Nº de pavimentos" value={String(project.floors)} mono />
				</dl>
			</section>

			<section aria-labelledby="parametros-titulo">
				<SectionHeading id="parametros-titulo">
					Parâmetros Técnicos
				</SectionHeading>
				<p className="mt-5 flex flex-col gap-1">
					<span className="text-sm text-foreground">
						Norma aplicada{" "}
						<span className="font-mono font-medium">{standards.label}</span>
					</span>
					<span className="font-mono text-2xs text-faint-foreground">
						derivada do tipo, da tensão e do padrão de entrada,{" "}
						{standards.status}
					</span>
				</p>
				<dl className="mt-5 grid gap-x-9.5 gap-y-5 md:grid-cols-2">
					<Field
						label="Tipo de edificação"
						value={buildingTypeLabels[project.buildingType]}
					/>
					<Field
						label="Tensão de fornecimento"
						value={voltageLabels[project.voltage]}
					/>
					<Field
						label="Tipo de ligação"
						value={connectionTypeLabels[project.connectionType]}
					/>
					<Field
						label="Padrão de entrada"
						value={entranceStandardLabels[project.entranceStandard]}
					/>
				</dl>
			</section>
		</div>
	);
};
