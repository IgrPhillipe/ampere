import { EmptyState } from "@components/EmptyState";
import { InlineActionButton } from "@components/InlineActionButton";
import { Skeleton } from "@components/ui/skeleton";
import { formatDate, formatDecimal } from "@features/shared";
import { cn } from "@lib/utils";
import type { ProjectDocument } from "@services/submission";
import { FileText } from "lucide-react";
import { useState } from "react";

import type { SectionLayout } from "../ProjectWorkspace/workspace-context";
import { PdfViewer } from "./PdfViewer";

const formatFileSize = (bytes: number) => {
	if (bytes < 1024) return `${bytes} B`;

	return bytes < 1024 * 1024
		? `${formatDecimal(bytes / 1024, 0)} KB`
		: `${formatDecimal(bytes / (1024 * 1024), 1)} MB`;
};

interface ProjectDocumentsProps {
	projectId: string;
	/** `undefined` while loading. */
	documents?: ProjectDocument[];
	onCreateFinding?: (document: ProjectDocument) => void;
	/** `stacked` puts the list above the viewer, as a selector, when the findings take the side column. */
	layout?: SectionLayout;
	className?: string;
}

export const ProjectDocuments = ({
	projectId,
	documents,
	onCreateFinding,
	layout = "side",
	className,
}: ProjectDocumentsProps) => {
	const stacked = layout === "stacked";
	const [selectedId, setSelectedId] = useState<string>();

	if (!documents) {
		return (
			<div aria-busy="true" className={cn("flex flex-col gap-3", className)}>
				<Skeleton className="h-12 w-full" />
				<Skeleton className="h-12 w-full" />
			</div>
		);
	}

	if (documents.length === 0) {
		return (
			<EmptyState
				title="Nenhum documento anexado"
				description="O projeto foi enviado sem anexos."
				icon={FileText}
			/>
		);
	}

	const selected =
		documents.find((document) => document.id === selectedId) ?? documents[0];

	return (
		<div
			className={cn(
				"grid gap-6",
				!stacked && "lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)]",
				className,
			)}
		>
			<ul
				className={cn(
					"flex flex-col",
					stacked && "@2xl:grid @2xl:grid-cols-2 @2xl:gap-x-6 @5xl:grid-cols-3",
				)}
				aria-label="Documentos anexados"
			>
				{documents.map((document) => {
					const isSelected = document.id === selected.id;

					return (
						<li
							key={document.id}
							className={cn(
								"flex flex-col gap-1.5 border-b border-border border-l-2 py-3 pl-3",
								isSelected ? "border-l-foreground" : "border-l-transparent",
							)}
						>
							<button
								type="button"
								aria-pressed={isSelected}
								onClick={() => setSelectedId(document.id)}
								className={cn(
									"flex flex-col gap-1 text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
								)}
							>
								<span className="text-base font-medium text-foreground">
									{document.typeLabel}
								</span>
								<span className="truncate font-mono text-xs text-muted-foreground">
									{document.filename}
								</span>
								<span className="font-mono text-xs text-muted-foreground">
									{formatFileSize(document.fileSize)}, em{" "}
									<time dateTime={document.uploadedAt}>
										{formatDate(document.uploadedAt)}
									</time>
								</span>
							</button>

							{onCreateFinding ? (
								<InlineActionButton
									onClick={() => onCreateFinding(document)}
									className="self-start"
								>
									Apontar Documento
								</InlineActionButton>
							) : null}
						</li>
					);
				})}
			</ul>

			<PdfViewer key={selected.id} projectId={projectId} document={selected} />
		</div>
	);
};
