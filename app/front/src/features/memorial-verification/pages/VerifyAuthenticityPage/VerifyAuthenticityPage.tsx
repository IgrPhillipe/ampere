import { ControlledInput, FormActions } from "@components/form";
import { PageLayout } from "@components/layout";
import { Button } from "@components/ui/button";
import { useZodForm } from "@features/shared";
import {
	useVerifyMemorial,
	type VerifyMemorialInput,
} from "@services/project-versions";
import { FileUp } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { VerificationResultDialog } from "../../components";
import { ACCEPTED_FILES } from "../../constants";
import {
	normalizeVerificationCode,
	type VerificationCodeValues,
	verificationCodeSchema,
} from "../../schemas";

interface VerifyAuthenticityPageProps {
	/** From `?codigo=`: the version list links here with the code filled in. */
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
	const [resultOpen, setResultOpen] = useState(false);

	const check = (input: VerifyMemorialInput) =>
		verify.mutate(input, { onSuccess: () => setResultOpen(true) });

	const verifyCode = ({ code }: VerificationCodeValues) =>
		check({ by: "code", code: normalizeVerificationCode(code) });

	const submitCode = form.handleSubmit(verifyCode);

	const verifyFile = (file: File | undefined) => {
		if (!file) return;

		check({ by: "file", file });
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

	return (
		<PageLayout
			title="Verificar Autenticidade"
			description="Confira se um memorial ou uma planilha de cálculo é o mesmo documento emitido pelo AMPERE, pelo código de verificação ou pelo próprio arquivo."
		>
			<form
				noValidate
				onSubmit={submitCode}
				className="flex max-w-xl flex-col gap-5"
			>
				<ControlledInput
					control={form.control}
					name="code"
					label="Código de Verificação"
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

			<VerificationResultDialog
				result={verify.data?.data}
				checked={verify.variables ? checkedLabel(verify.variables) : ""}
				open={resultOpen}
				onOpenChange={setResultOpen}
			/>
			<p className="flex max-w-xl gap-3 text-xs text-muted-foreground">
				<span
					aria-hidden="true"
					className="mt-1.5 size-1.5 shrink-0 rounded-full bg-border-strong"
				/>
				<span>
					O memorial em PDF leva a assinatura digital do AMPERE. Qualquer
					alteração no arquivo muda a sua impressão digital, e a verificação
					falha. Pelo código, a página confirma o registro; só o arquivo atesta
					que nada mudou.
				</span>
			</p>
		</PageLayout>
	);
};
