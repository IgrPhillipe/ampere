import { ControlledInput, FormActions } from "@components/form";
import { PageLayout } from "@components/layout";
import { SectionHeading } from "@components/SectionHeading";
import { Button } from "@components/ui/button";
import { useZodForm } from "@features/shared";
import {
	useVerifyMemorial,
	type VerifyMemorialInput,
} from "@services/project-versions";
import { FileUp, RotateCcw } from "lucide-react";
import { useEffect, useRef } from "react";

import { VerificationResult } from "../../components";
import { ACCEPTED_FILES } from "../../constants";
import {
	normalizeVerificationCode,
	type VerificationCodeValues,
	verificationCodeSchema,
} from "../../schemas";

interface VerifyAuthenticityPageProps {
	/** From `?codigo=`: the QR code of the documents and the version list link here with it. */
	initialCode?: string;
}

const checkedLabel = (input: VerifyMemorialInput) =>
	input.by === "code" ? `Código ${input.code}` : `Arquivo ${input.file.name}`;

/** Internal: the analyst or the admin checks a memorial or spreadsheet against the registry. */
export const VerifyAuthenticityPage = ({
	initialCode = "",
}: VerifyAuthenticityPageProps) => {
	const form = useZodForm(verificationCodeSchema, { code: initialCode });
	const fileInput = useRef<HTMLInputElement>(null);
	const verify = useVerifyMemorial();

	const verifyCode = ({ code }: VerificationCodeValues) =>
		verify.mutate({ by: "code", code: normalizeVerificationCode(code) });

	const submitCode = form.handleSubmit(verifyCode);

	const verifyFile = (file: File | undefined) => {
		if (!file) return;

		verify.mutate({ by: "file", file });
		// The same file can be picked again after it changes on disk.
		if (fileInput.current) fileInput.current.value = "";
	};

	// A link with the code checks it at once.
	const autoChecked = useRef(false);
	useEffect(() => {
		if (autoChecked.current || !initialCode) return;
		autoChecked.current = true;
		void submitCode();
	}, [initialCode, submitCode]);

	const startOver = () => {
		verify.reset();
		form.reset({ code: "" });
	};

	const result =
		verify.data && verify.variables
			? { data: verify.data.data, input: verify.variables }
			: null;

	return (
		<PageLayout
			bleed
			title="Verificar Autenticidade"
			description="Confira se um memorial ou uma planilha de cálculo é o mesmo documento emitido pelo AMPERE, pelo código de verificação ou pelo próprio arquivo."
			actions={
				result ? (
					<Button type="button" variant="outline" onClick={startOver}>
						<RotateCcw aria-hidden="true" />
						Nova Verificação
					</Button>
				) : undefined
			}
			className="mx-auto w-full max-w-page gap-9 pb-0 md:gap-9 md:pb-0"
		>
			{result ? (
				<VerificationResult
					result={result.data}
					by={result.input.by}
					checked={checkedLabel(result.input)}
					file={result.input.by === "file" ? result.input.file : undefined}
				/>
			) : (
				<div className="grid flex-1 border-t border-border lg:grid-cols-[minmax(0,1fr)_440px]">
					<section
						aria-labelledby="verificacao-entrada"
						className="flex min-w-0 flex-col gap-5 px-4 py-9 md:px-10"
					>
						<SectionHeading id="verificacao-entrada">
							Código ou Arquivo
						</SectionHeading>

						<form
							noValidate
							onSubmit={submitCode}
							className="flex max-w-xl flex-col gap-5"
						>
							<ControlledInput
								control={form.control}
								name="code"
								label="Código de verificação"
								placeholder="7F3A-91C2-04BD-2E77"
								autoComplete="off"
								spellCheck={false}
								className="font-mono uppercase"
							/>

							<FormActions align="start">
								<Button type="submit" disabled={verify.isPending}>
									{verify.isPending ? "Verificando..." : "Verificar Código"}
								</Button>

								<Button
									type="button"
									variant="outline"
									disabled={verify.isPending}
									onClick={() => fileInput.current?.click()}
								>
									<FileUp aria-hidden="true" />
									Enviar Arquivo
								</Button>
								<input
									ref={fileInput}
									type="file"
									accept={ACCEPTED_FILES}
									className="sr-only"
									tabIndex={-1}
									aria-label="Arquivo do documento"
									onChange={(event) => verifyFile(event.target.files?.[0])}
								/>
							</FormActions>
						</form>
					</section>

					<aside className="border-t border-border px-4 py-9 md:px-10 lg:border-t-0 lg:border-l">
						<section
							aria-labelledby="verificacao-como"
							className="flex flex-col gap-5"
						>
							<SectionHeading id="verificacao-como">
								Como Funciona
							</SectionHeading>
							<p className="text-sm text-muted-foreground">
								O código confirma que o documento está registrado. Só o arquivo
								atesta que nada mudou: qualquer alteração muda a sua impressão
								digital, e a verificação falha.
							</p>
							<p className="text-sm text-muted-foreground">
								O memorial em PDF leva a assinatura digital do AMPERE, conferida
								junto. A planilha em XLSX é conferida pela impressão digital
								registrada no download.
							</p>
						</section>
					</aside>
				</div>
			)}
		</PageLayout>
	);
};
