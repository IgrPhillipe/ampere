import { SectionHeading } from "@components/SectionHeading";
import type { Calculation } from "@services/calculation";

import { TraceabilityRow, TraceabilityRowSkeleton } from "./TraceabilityRow";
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
						<TraceabilityRowSkeleton key={index} />
					))
				: traceabilityRowsOf(calculation).map(([label, value]) => (
						<TraceabilityRow key={label} label={label} value={value} />
					))}
		</dl>
	</section>
);
