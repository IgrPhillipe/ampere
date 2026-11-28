import { ConclusionField } from "@components/ConclusionField";
import { Skeleton } from "@components/ui/skeleton";
import { formatDecimal } from "@features/shared";
import { cn } from "@lib/utils";
import type { Calculation } from "@services/calculation";

import { traceabilityRowsOf } from "./traceability-rows";

interface TraceabilityPanelProps {
	calculation?: Calculation;
	isLoading?: boolean;
	className?: string;
}

export const TraceabilityPanel = ({
	calculation,
	isLoading = false,
	className,
}: TraceabilityPanelProps) => {
	const rows = calculation ? traceabilityRowsOf(calculation) : [];
	return (
		<aside
			aria-labelledby="resultado-titulo"
			className={cn("flex flex-col px-6 py-8 md:px-9.5", className)}
		>
			<ConclusionField
				label={<span id="resultado-titulo">Resultado</span>}
				value={
					isLoading || !calculation ? undefined : (
						<span
							aria-live="polite"
							className="flex items-baseline gap-2 whitespace-nowrap"
						>
							{formatDecimal(calculation.totals.finalKva, 1)}
							<span className="font-sans text-lg font-normal tracking-normal opacity-85">
								kVA
							</span>
						</span>
					)
				}
				caption="Demanda total da edificação"
			>
				{isLoading || !calculation ? (
					<Skeleton className="h-14 w-40 bg-primary-foreground/20" />
				) : null}
			</ConclusionField>

			<dl className="mt-9.5 flex flex-col">
				{isLoading || !calculation
					? Array.from({ length: 7 }, (_, index) => (
							<div
								key={index}
								className="flex justify-between gap-3 border-b border-border py-2.5"
							>
								<Skeleton className="h-5 w-32" />
								<Skeleton className="h-5 w-20" />
							</div>
						))
					: rows.map(([label, value]) => (
							<div
								key={label}
								className="flex items-baseline justify-between gap-3 border-b border-border py-2.5"
							>
								<dt className="text-sm text-muted-foreground">{label}</dt>
								<dd className="text-right font-mono text-sm font-medium text-foreground">
									{value}
								</dd>
							</div>
						))}
			</dl>
		</aside>
	);
};
