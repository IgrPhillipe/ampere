import type { NormativeTable } from "@services/normative-tables";

import { MetadataField } from "../MetadataField";

const cellClassName =
	"px-6 py-4 not-first:border-t sm:not-first:border-t-0 sm:not-first:border-l border-border";

export const NormativeTableMetadata = ({
	table,
}: {
	table: NormativeTable;
}) => (
	<dl className="grid shrink-0 border-b border-border sm:grid-cols-2">
		<MetadataField
			label="Cadastro"
			person={table.registeredByName}
			at={table.registeredAt}
			className={cellClassName}
		/>
		<MetadataField
			label="Aprovação"
			person={table.verifiedByName}
			at={table.verifiedAt}
			className={cellClassName}
		/>
	</dl>
);
