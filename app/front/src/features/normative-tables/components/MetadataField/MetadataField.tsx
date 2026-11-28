import { DateCell } from "@components/DateCell";
import { cn } from "@lib/utils";
import type { ReactNode } from "react";

interface MetadataFieldProps {
	label: string;
	/** Shown with `at`, the date they did it. */
	person?: string | null;
	at?: string | null;
	/** Takes the place of the person and the date. */
	children?: ReactNode;
	empty?: string;
	className?: string;
}

/** One term of a `dl`: who did something and when, or any other value. */
export const MetadataField = ({
	label,
	person,
	at,
	children,
	empty = "Pendente",
	className,
}: MetadataFieldProps) => {
	const value =
		children ??
		(person && at ? (
			<>
				<span className="truncate text-sm font-medium text-foreground">
					{person}
				</span>
				<DateCell value={at} className="text-muted-foreground" />
			</>
		) : null);

	return (
		<div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
			<dt className="font-mono text-2xs tracking-[0.11em] text-faint-foreground uppercase">
				{label}
			</dt>
			{value ? (
				<dd className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1.5">
					{value}
				</dd>
			) : (
				<dd className="text-sm text-muted-foreground">{empty}</dd>
			)}
		</div>
	);
};
