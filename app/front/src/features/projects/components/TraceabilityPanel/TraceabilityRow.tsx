import { Skeleton } from "@components/ui/skeleton";

interface TraceabilityRowProps {
	label: string;
	value: string;
}

/** One sizing value of the calculation: the term on the left, the mono figure on the right. */
export const TraceabilityRow = ({ label, value }: TraceabilityRowProps) => (
	<div className="flex items-baseline justify-between gap-3 border-b border-border py-2.5">
		<dt className="text-sm text-muted-foreground">{label}</dt>
		<dd className="text-right font-mono text-sm font-medium text-foreground">
			{value}
		</dd>
	</div>
);

/** The row's place while the calculation loads. */
export const TraceabilityRowSkeleton = () => (
	<div className="flex justify-between gap-3 border-b border-border py-2.5">
		<Skeleton className="h-5 w-32" />
		<Skeleton className="h-5 w-20" />
	</div>
);
