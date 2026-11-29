import { SectionHeading } from "@components/SectionHeading";
import { cn } from "@lib/utils";
import {
	type MemorialVerification,
	useGetVersionMemorial,
} from "@services/project-versions";
import { CircleCheck, CircleX } from "lucide-react";

import { REFUSAL_REASONS } from "../../constants";
import { MissingPreview } from "./MissingPreview";
import { PdfFrame } from "./PdfFrame";
import { ProjectCard } from "./ProjectCard";
import { RegistryDetails } from "./RegistryDetails";
import { AUTHENTIC, isPdf, NOT_RECOGNIZED } from "./verification-result";

interface VerificationResultProps {
	result: MemorialVerification;
	/** A code only proves the registry entry; the file proves nothing changed. */
	by: "code" | "file";
	/** What was checked: the code typed or the file name. */
	checked: string;
	/** The file sent, shown beside the original when it is a PDF. */
	file?: File;
}

/** The answer of the check: the documents in the main area, the status and project beside them. */
export const VerificationResult = ({
	result,
	by,
	checked,
	file,
}: VerificationResultProps) => {
	const sentPdf = file && isPdf(file) ? file : undefined;
	const isMemorial =
		result.documentType === "SUBMISSION_MEMORIAL" ||
		result.documentType === "APPROVAL_MEMORIAL";
	const showsOriginal = Boolean(
		result.verified && isMemorial && result.project,
	);
	const original = useGetVersionMemorial(
		showsOriginal && result.project && result.version
			? {
					projectId: result.project.id,
					version: result.version,
					approval: result.documentType === "APPROVAL_MEMORIAL",
				}
			: null,
	);
	const reason =
		!result.verified && result.signature
			? REFUSAL_REASONS[result.signature]
			: undefined;

	return (
		<div className="grid flex-1 border-t border-border lg:grid-cols-[minmax(0,1fr)_440px]">
			<section
				aria-labelledby="verificacao-documento"
				className="flex min-w-0 flex-col gap-5 px-4 py-9 md:px-10"
			>
				<SectionHeading id="verificacao-documento">Documento</SectionHeading>

				{showsOriginal || sentPdf ? (
					<div
						className={cn(
							"grid gap-6",
							showsOriginal && sentPdf && "xl:grid-cols-2",
						)}
					>
						{sentPdf ? (
							<PdfFrame
								label="Arquivo enviado"
								title={`Arquivo enviado: ${sentPdf.name}`}
								blob={sentPdf}
							/>
						) : null}
						{showsOriginal ? (
							<PdfFrame
								label="Original registrado"
								title="Memorial original registrado no AMPERE"
								blob={original.data?.blob}
								isLoading={original.isLoading}
								onRetry={
									original.isError ? () => void original.refetch() : undefined
								}
							/>
						) : null}
					</div>
				) : null}

				{showsOriginal ? null : <MissingPreview result={result} />}
			</section>

			<aside className="flex flex-col gap-9.5 border-t border-border px-4 py-9 md:px-10 lg:border-t-0 lg:border-l">
				<section
					aria-labelledby="verificacao-resultado"
					className="flex flex-col gap-3"
				>
					<SectionHeading id="verificacao-resultado">Resultado</SectionHeading>

					<p className="font-mono text-2xs tracking-[0.11em] break-all text-faint-foreground uppercase">
						{checked}
					</p>

					<div role="status" className="flex flex-col gap-2">
						<p className="flex items-center gap-2 text-lg font-medium">
							{result.verified ? (
								<CircleCheck
									aria-hidden="true"
									className="size-5 shrink-0 text-foreground"
								/>
							) : (
								<CircleX
									aria-hidden="true"
									className="size-5 shrink-0 text-muted-foreground"
								/>
							)}
							{result.verified
								? "Documento Autêntico"
								: "Documento Não Reconhecido"}
						</p>
						<p className="text-sm text-muted-foreground">
							{result.verified ? AUTHENTIC[by] : NOT_RECOGNIZED}
						</p>
						{reason ? (
							<p className="border-l-2 border-border-strong bg-muted px-4 py-3 text-sm text-foreground">
								{reason}
							</p>
						) : null}
					</div>
				</section>

				{result.verified ? (
					<section
						aria-labelledby="verificacao-registro"
						className="flex flex-col gap-5"
					>
						<SectionHeading id="verificacao-registro">Registro</SectionHeading>
						<RegistryDetails result={result} />
					</section>
				) : null}

				{result.verified ? (
					<section
						aria-labelledby="verificacao-projeto"
						className="flex flex-col gap-5"
					>
						<SectionHeading id="verificacao-projeto">Projeto</SectionHeading>
						{result.project ? (
							<ProjectCard project={result.project} />
						) : (
							<p className="text-sm text-muted-foreground">
								O projeto não está atribuído a você. Os dados dele ficam com o
								analista responsável e a gestão.
							</p>
						)}
					</section>
				) : null}
			</aside>
		</div>
	);
};
