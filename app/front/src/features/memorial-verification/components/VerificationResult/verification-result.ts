import { formatDateTime } from "@features/shared";
import type { MemorialVerification } from "@services/project-versions";

export const formatMoment = (value: string) => {
	const { date, time } = formatDateTime(value);

	return `${date} às ${time}`;
};

/** The memorial of a submission is issued at it, and the approval date says the rest. */
export const showsIssue = ({
	issuedAt,
	submittedAt,
	approvedAt,
}: MemorialVerification) =>
	issuedAt != null &&
	approvedAt === null &&
	(submittedAt === null ||
		new Date(issuedAt).getTime() !== new Date(submittedAt).getTime());

export const AUTHENTIC = {
	code: "Código registrado. Para atestar o arquivo, envie o PDF ou o XLSX.",
	file: "O documento corresponde a um registro do AMPERE, sem nenhuma alteração.",
} as const;

export const NOT_RECOGNIZED =
	"O documento não corresponde a nenhum registro do AMPERE. Um arquivo alterado depois do download não passa na verificação; o código impresso continua levando ao documento original.";

export const isPdf = (file: File) =>
	file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
