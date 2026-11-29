import type { MemorialVerification } from "@services/project-versions";
import type { ReactNode } from "react";

import { DOCUMENT_TYPE_LABELS, SIGNATURE_LABELS } from "../../constants";
import { formatMoment, showsIssue } from "./verification-result";

const Field = ({ label, children }: { label: string; children: ReactNode }) => (
	<>
		<dt className="font-mono text-2xs tracking-[0.11em] text-faint-foreground uppercase">
			{label}
		</dt>
		<dd className="mb-2 font-mono last:mb-0">{children}</dd>
	</>
);

export const RegistryDetails = ({
	result,
}: {
	result: MemorialVerification;
}) => {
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
