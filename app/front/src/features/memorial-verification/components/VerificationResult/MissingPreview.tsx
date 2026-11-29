import type { MemorialVerification } from "@services/project-versions";

/** Why the main area has no PDF to show. */
const reasonOf = (result: MemorialVerification) => {
	if (!result.verified) {
		return "Sem documento registrado para exibir: o código ou o arquivo não confere com nenhum registro.";
	}
	if (result.documentType === "CALCULATION_SPREADSHEET") {
		return "A planilha original não fica guardada: cada download gera um arquivo novo, e o registro guarda a impressão digital dele.";
	}

	return "O projeto não está atribuído a você. O PDF original fica com o analista responsável e a gestão.";
};

export const MissingPreview = ({
	result,
}: {
	result: MemorialVerification;
}) => (
	<p className="border border-dashed border-border px-6 py-10 text-sm text-muted-foreground">
		{reasonOf(result)}
	</p>
);
