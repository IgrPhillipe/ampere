import { EmptyState } from "@components/EmptyState";
import { SectionHeading } from "@components/SectionHeading";
import { Badge } from "@components/ui/badge";
import { Button } from "@components/ui/button";
import { Skeleton } from "@components/ui/skeleton";
import {
	projectStatusBadgeVariants,
	projectStatusLabels,
} from "@features/projects";
import { formatDateTime, useObjectUrl } from "@features/shared";
import { cn } from "@lib/utils";
import {
	type MemorialVerification,
	useGetVersionMemorial,
} from "@services/project-versions";
import { Link } from "@tanstack/react-router";
import { ArrowRight, CircleAlert, CircleCheck, CircleX } from "lucide-react";
import type { ReactNode } from "react";

import {
	DOCUMENT_TYPE_LABELS,
	REFUSAL_REASONS,
	SIGNATURE_LABELS,
} from "../../constants";

interface VerificationResultProps {
	result: MemorialVerification;
	/** A code only proves the registry entry; the file proves nothing changed. */
	by: "code" | "file";
	/** What was checked: the code typed or the file name. */
	checked: string;
	/** The file sent, shown beside the original when it is a PDF. */
	file?: File;
}

const formatMoment = (value: string) => {
	const { date, time } = formatDateTime(value);

	return `${date} às ${time}`;
};

const Field = ({ label, children }: { label: string; children: ReactNode }) => (
	<>
		<dt className="font-mono text-2xs tracking-[0.11em] text-faint-foreground uppercase">
			{label}
		</dt>
		<dd className="mb-2 font-mono last:mb-0">{children}</dd>
	</>
);

/** The memorial of a submission is issued at it, and the approval date says the rest. */
const showsIssue = ({
	issuedAt,
	submittedAt,
	approvedAt,
}: MemorialVerification) =>
	issuedAt != null &&
	approvedAt === null &&
	(submittedAt === null ||
		new Date(issuedAt).getTime() !== new Date(submittedAt).getTime());

const AUTHENTIC = {
	code: "Código registrado. Para atestar o arquivo, envie o PDF ou o XLSX.",
	file: "O documento corresponde a um registro do AMPERE, sem nenhuma alteração.",
} as const;

const NOT_RECOGNIZED =
	"O documento não corresponde a nenhum registro do AMPERE. Um arquivo alterado depois do download não passa na verificação; o código impresso continua levando ao documento original.";

const isPdf = (file: File) =>
	file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

const PdfFrame = ({
	label,
	title,
	blob,
	isLoading = false,
	onRetry,
}: {
	label: string;
	title: string;
	blob: Blob | undefined;
	isLoading?: boolean;
	/** Set when the load failed. */
	onRetry?: () => void;
}) => {
	const url = useObjectUrl(blob);

	return (
		<figure className="flex min-w-0 flex-col gap-2">
			<figcaption className="font-mono text-2xs tracking-[0.11em] text-faint-foreground uppercase">
				{label}
			</figcaption>
			{url ? (
				<iframe
					title={title}
					src={url}
					className="h-[36rem] w-full border border-border"
				/>
			) : onRetry ? (
				<EmptyState
					title="Não foi possível abrir o documento"
					description="Confira o aviso exibido e tente novamente."
					icon={CircleAlert}
					action={
						<Button type="button" variant="outline" onClick={onRetry}>
							Tentar Novamente
						</Button>
					}
				/>
			) : isLoading ? (
				<Skeleton className="h-[36rem] w-full" />
			) : null}
		</figure>
	);
};

const Details = ({ result }: { result: MemorialVerification }) => {
	const signature =
		result.signature === "VALID" || result.signature === "ABSENT"
			? SIGNATURE_LABELS[result.signature]
			: null;

	return (
		<dl className="flex flex-col gap-1 text-sm">
			{result.documentType ? (
				<Field label="Documento">
					{DOCUMENT_TYPE_LABELS[result.documentType]}
				</Field>
			) : null}
			<Field label="Protocolo">{result.protocol}</Field>
			<Field label="Versão">
				{result.version ?? "Cálculo ainda não enviado"}
			</Field>
			{result.submittedAt ? (
				<Field label="Enviado em">{formatMoment(result.submittedAt)}</Field>
			) : null}
			{result.approvedAt ? (
				<Field label="Aprovado com ressalvas em">
					{formatMoment(result.approvedAt)}
				</Field>
			) : null}
			{showsIssue(result) && result.issuedAt ? (
				<Field label="Emitido em">{formatMoment(result.issuedAt)}</Field>
			) : null}
			{result.verificationCode ? (
				<Field label="Código">{result.verificationCode}</Field>
			) : null}
			{signature ? <Field label="Assinatura digital">{signature}</Field> : null}
		</dl>
	);
};

const ProjectCard = ({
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
			render={<Link to="/projetos/$id" params={{ id: String(project.id) }} />}
		>
			Abrir Projeto
			<ArrowRight aria-hidden="true" />
		</Button>
	</div>
);

const Placeholder = ({ children }: { children: ReactNode }) => (
	<p className="border border-dashed border-border px-6 py-10 text-sm text-muted-foreground">
		{children}
	</p>
);

/** Why the main area has no PDF to show. */
const missingPreview = (result: MemorialVerification) => {
	if (!result.verified) {
		return "Sem documento registrado para exibir: o código ou o arquivo não confere com nenhum registro.";
	}
	if (result.documentType === "CALCULATION_SPREADSHEET") {
		return "A planilha original não fica guardada: cada download gera um arquivo novo, e o registro guarda a impressão digital dele.";
	}

	return "O projeto não está atribuído a você. O PDF original fica com o analista responsável e a gestão.";
};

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
					projectId: String(result.project.id),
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

				{showsOriginal ? null : (
					<Placeholder>{missingPreview(result)}</Placeholder>
				)}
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
						<Details result={result} />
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
