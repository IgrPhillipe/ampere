import { EmptyState } from "@components/EmptyState";
import { SectionHeading } from "@components/SectionHeading";
import { Button } from "@components/ui/button";
import { Skeleton } from "@components/ui/skeleton";
import { cn } from "@lib/utils";
import {
	type NormativeTable,
	type NormativeTableCode,
	useGetNormativeTableRevisions,
} from "@services/normative-tables";
import { CircleAlert } from "lucide-react";
import { useState } from "react";

import { formatCount, formatRevision, formatValidity } from "../../constants";
import { MetadataField } from "../MetadataField";
import { NormativeTableStatusBadge } from "../NormativeTableStatusBadge";
import {
	type ComparedRevisions,
	NormativeTableRevisionComparison,
} from "./NormativeTableRevisionComparison";

interface NormativeTableHistoryProps {
	table: NormativeTable;
	definition?: NormativeTableCode;
	onOpenRevision?: (id: string) => void;
}

/** The open revision against the one before it, or the one after when it is the first. */
const defaultComparison = (
	revisions: NormativeTable[],
	openId: string,
): ComparedRevisions | null => {
	// Newest first, as the API orders them.
	const index = revisions.findIndex(({ id }) => id === openId);

	if (revisions.length < 2 || index < 0) return null;

	return index < revisions.length - 1
		? { from: revisions[index + 1].id, to: openId }
		: { from: openId, to: revisions[index - 1].id };
};

export const NormativeTableHistory = ({
	table,
	definition,
	onOpenRevision,
}: NormativeTableHistoryProps) => {
	const revisionsQuery = useGetNormativeTableRevisions(table.id);
	const revisions = revisionsQuery.data?.data ?? [];
	const [chosen, setChosen] = useState<ComparedRevisions | null>(null);
	const compared = chosen ?? defaultComparison(revisions, table.id);

	if (revisionsQuery.isError) {
		return (
			<EmptyState
				title="Não foi possível carregar o histórico"
				description="Verifique sua conexão e tente novamente."
				icon={CircleAlert}
				action={
					<Button
						type="button"
						variant="outline"
						onClick={() => void revisionsQuery.refetch()}
					>
						Tentar Novamente
					</Button>
				}
			/>
		);
	}

	if (revisionsQuery.isPending) {
		return (
			<div className="flex flex-col gap-3" aria-busy="true">
				<Skeleton className="h-20 w-full rounded-sm" />
				<Skeleton className="h-20 w-full rounded-sm" />
			</div>
		);
	}

	return (
		<div className="flex flex-col gap-8">
			<section
				aria-labelledby="historico-titulo"
				className="flex flex-col gap-3"
			>
				<SectionHeading
					as="h3"
					id="historico-titulo"
					meta={formatCount(revisions.length, "revisão", "revisões")}
				>
					Revisões
				</SectionHeading>

				<ol className="flex flex-col">
					{revisions.map((revision, index) => {
						const isOpen = revision.id === table.id;
						const label = formatRevision(revisions.length - index);

						return (
							<li
								key={revision.id}
								aria-current={isOpen ? "true" : undefined}
								className={cn(
									"flex flex-col gap-3 border-b border-border px-3 py-4",
									isOpen && "bg-surface-hover",
								)}
							>
								<div className="flex flex-wrap items-center gap-3">
									<span className="text-sm font-medium text-foreground">
										{label}
									</span>
									<NormativeTableStatusBadge status={revision.status} />
									{isOpen ? (
										<span className="ml-auto font-mono text-2xs tracking-[0.11em] text-faint-foreground uppercase">
											Aberta
										</span>
									) : onOpenRevision ? (
										<Button
											type="button"
											variant="outline"
											size="sm"
											className="ml-auto"
											aria-label={`Abrir ${label}`}
											onClick={() => onOpenRevision(revision.id)}
										>
											Abrir
										</Button>
									) : null}
								</div>

								<dl className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
									<MetadataField label="Vigência" empty="Após a aprovação">
										{revision.verifiedAt ? (
											<time
												dateTime={revision.verifiedAt}
												className="font-mono text-sm text-foreground"
											>
												{formatValidity(revision)}
											</time>
										) : null}
									</MetadataField>
									<MetadataField
										label="Cadastro"
										person={revision.registeredByName}
										at={revision.registeredAt}
									/>
									<MetadataField
										label="Aprovação"
										person={revision.verifiedByName}
										at={revision.verifiedAt}
									/>
									<MetadataField label="Norma">
										<span className="truncate font-mono text-sm text-foreground">
											{revision.standard.name} {revision.standard.revision}
										</span>
										<span className="text-sm text-muted-foreground">
											{formatCount(revision.rowCount, "linha", "linhas")}
										</span>
									</MetadataField>
								</dl>
							</li>
						);
					})}
				</ol>
			</section>

			{compared ? (
				<NormativeTableRevisionComparison
					tableId={table.id}
					revisions={revisions}
					compared={compared}
					definition={definition}
					onComparedChange={setChosen}
				/>
			) : (
				<p className="text-sm text-muted-foreground">
					Para comparar, é necessário ter ao menos duas revisões desta tabela.
				</p>
			)}
		</div>
	);
};
