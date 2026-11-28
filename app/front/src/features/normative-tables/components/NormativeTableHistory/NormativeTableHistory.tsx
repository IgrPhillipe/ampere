import { EmptyState } from "@components/EmptyState";
import { SectionHeading } from "@components/SectionHeading";
import { Button } from "@components/ui/button";
import { Skeleton } from "@components/ui/skeleton";
import { formatDate } from "@features/shared";
import { cn } from "@lib/utils";
import {
	type NormativeTable,
	type NormativeTableCode,
	useGetNormativeTableRevisions,
} from "@services/normative-tables";
import { CircleAlert } from "lucide-react";
import { useState } from "react";

import { formatCount, formatRevision } from "../../constants";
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

/** From the approval to the approval of the revision that replaced it. */
const validityOf = ({ status, verifiedAt, supersededAt }: NormativeTable) => {
	if (!verifiedAt) return { value: null, detail: null };
	if (supersededAt)
		return {
			value: `${formatDate(verifiedAt)} a ${formatDate(supersededAt)}`,
			detail: null,
		};

	// A superseded revision without its end date would read as still in effect.
	return status === "PUBLISHED"
		? { value: `Desde ${formatDate(verifiedAt)}`, detail: null }
		: { value: formatDate(verifiedAt), detail: "fim não registrado" };
};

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

const Field = ({
	label,
	value,
	detail,
	at,
	mono = false,
	empty = "Pendente",
}: {
	label: string;
	value?: string | null;
	detail?: string | null;
	at?: string | null;
	mono?: boolean;
	empty?: string;
}) => (
	<div className="flex min-w-0 flex-col gap-1">
		<dt className="font-mono text-2xs tracking-[0.11em] text-faint-foreground uppercase">
			{label}
		</dt>
		<dd className="flex min-w-0 flex-col gap-0.5">
			{value ? (
				<span
					className={cn(
						"truncate text-sm text-foreground",
						mono && "font-mono",
					)}
				>
					{value}
				</span>
			) : (
				<span className="text-sm text-muted-foreground">{empty}</span>
			)}
			{detail ? (
				at ? (
					<time
						dateTime={at}
						className="font-mono text-xs text-muted-foreground"
					>
						{detail}
					</time>
				) : (
					<span className="font-mono text-xs text-muted-foreground">
						{detail}
					</span>
				)
			) : null}
		</dd>
	</div>
);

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
						const validity = validityOf(revision);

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
									<Field
										label="Vigência"
										value={validity.value}
										detail={validity.detail}
										mono
										empty="Após a aprovação"
									/>
									<Field
										label="Cadastro"
										value={revision.registeredByName}
										detail={formatDate(revision.registeredAt)}
										at={revision.registeredAt}
									/>
									<Field
										label="Aprovação"
										value={revision.verifiedAt ? revision.verifiedByName : null}
										detail={
											revision.verifiedAt
												? formatDate(revision.verifiedAt)
												: null
										}
										at={revision.verifiedAt}
									/>
									<Field
										label="Norma"
										value={`${revision.standard.name} ${revision.standard.revision}`}
										detail={formatCount(revision.rowCount, "linha", "linhas")}
										mono
									/>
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
