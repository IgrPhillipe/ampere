import { SectionHeading } from "@components/SectionHeading";
import { Skeleton } from "@components/ui/skeleton";
import type { Calculation } from "@services/calculation";

import { traceabilityRowsOf } from "./traceability-rows";

interface DimensioningListProps {
	calculation?: Calculation;
	isLoading?: boolean;
}

/** The analyst's read of the traceability: the same rows, two columns, under the decomposition. */
export const DimensioningList = ({
	calculation,
	isLoading = false,
}: DimensioningListProps) => (
	<section aria-labelledby="dimensionamento-titulo">
		<SectionHeading id="dimensionamento-titulo">Dimensionamento</SectionHeading>
		<dl className="mt-2 grid gap-x-9.5 @2xl:grid-cols-2">
			{isLoading || !calculation
				? Array.from({ length: 4 }, (_, index) => (
						<div key={index} className="border-b border-border py-2.5">
							<Skeleton className="h-5 w-full" />
						</div>
					))
				: traceabilityRowsOf(calculation).map(([label, value]) => (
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
	</section>
);
