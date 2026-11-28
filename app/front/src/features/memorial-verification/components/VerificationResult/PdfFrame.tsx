import { EmptyState } from "@components/EmptyState";
import { Button } from "@components/ui/button";
import { Skeleton } from "@components/ui/skeleton";
import { useObjectUrl } from "@features/shared";
import { CircleAlert } from "lucide-react";

export const PdfFrame = ({
	label,
	title,
	blob,
	isLoading = false,
	onRetry,
}: {
	label: string;
	title: string;
	blob: Blob | undefined;
	isLoading?: boolean;
	/** Set when the load failed. */
	onRetry?: () => void;
}) => {
	const url = useObjectUrl(blob);

	return (
		<figure className="flex min-w-0 flex-col gap-2">
			<figcaption className="font-mono text-2xs tracking-[0.11em] text-faint-foreground uppercase">
				{label}
			</figcaption>
			{url ? (
				<iframe
					title={title}
					src={url}
					className="h-[36rem] w-full border border-border"
				/>
			) : onRetry ? (
				<EmptyState
					title="Não foi possível abrir o documento"
					description="Confira o aviso exibido e tente novamente."
					icon={CircleAlert}
					action={
						<Button type="button" variant="outline" onClick={onRetry}>
							Tentar Novamente
						</Button>
					}
				/>
			) : isLoading ? (
				<Skeleton className="h-[36rem] w-full" />
			) : null}
		</figure>
	);
};
