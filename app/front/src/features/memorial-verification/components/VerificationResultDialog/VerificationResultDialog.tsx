import { Button } from "@components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@components/ui/dialog";
import { formatDateTime } from "@features/shared";
import type { MemorialVerification } from "@services/project-versions";
import { CircleCheck, CircleX } from "lucide-react";
import type { ReactNode } from "react";

import {
	DOCUMENT_TYPE_LABELS,
	REFUSAL_REASONS,
	SIGNATURE_LABELS,
} from "../../constants";

interface VerificationResultDialogProps {
	result: MemorialVerification | undefined;
	/** What was checked: the code typed or the file name. */
	checked: string;
	open: boolean;
	onOpenChange: (open: boolean) => void;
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
		<dd className="font-mono">{children}</dd>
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

const NOT_RECOGNIZED =
	"O documento não corresponde a nenhum registro do AMPERE. Um arquivo alterado depois do download não passa na verificação; o código impresso continua levando ao documento original.";

const Details = ({ result }: { result: MemorialVerification }) => {
	const signature =
		result.signature === "VALID" || result.signature === "ABSENT"
			? SIGNATURE_LABELS[result.signature]
			: null;

	return (
		<dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-l-2 border-primary bg-muted px-4 py-3 text-sm">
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
			{signature ? <Field label="Assinatura digital">{signature}</Field> : null}
		</dl>
	);
};

/** The answer of the check: a registered document, or none. */
export const VerificationResultDialog = ({
	result,
	checked,
	open,
	onOpenChange,
}: VerificationResultDialogProps) => {
	const reason =
		result && !result.verified && result.signature
			? REFUSAL_REASONS[result.signature]
			: undefined;

	return (
		<Dialog open={open && result !== undefined} onOpenChange={onOpenChange}>
			<DialogContent className="bg-card sm:max-w-lg" showCloseButton={false}>
				{result ? (
					<>
						<DialogHeader>
							<p className="font-mono text-2xs tracking-[0.11em] break-all text-faint-foreground uppercase">
								{checked}
							</p>

							<DialogTitle className="flex items-center gap-2 text-lg font-medium">
								{result.verified ? (
									<CircleCheck
										aria-hidden="true"
										className="size-5 shrink-0 text-primary"
									/>
								) : (
									<CircleX
										aria-hidden="true"
										className="size-5 shrink-0 text-destructive"
									/>
								)}
								{result.verified
									? "Documento Autêntico"
									: "Documento Não Reconhecido"}
							</DialogTitle>

							<DialogDescription>
								{result.verified
									? "O documento corresponde a um registro do AMPERE, sem nenhuma alteração."
									: NOT_RECOGNIZED}
							</DialogDescription>
						</DialogHeader>

						{result.verified ? <Details result={result} /> : null}

						{reason ? (
							<p className="border-l-2 border-destructive bg-muted px-4 py-3 text-sm text-foreground">
								{reason}
							</p>
						) : null}

						<DialogFooter className="mt-2">
							<Button type="button" onClick={() => onOpenChange(false)}>
								Fechar
							</Button>
						</DialogFooter>
					</>
				) : null}
			</DialogContent>
		</Dialog>
	);
};
