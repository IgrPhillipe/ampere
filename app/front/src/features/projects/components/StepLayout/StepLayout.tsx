import { cn } from "@lib/utils";
import type { ReactNode } from "react";

import type { SectionLayout } from "../ProjectWorkspace/workspace-context";

interface StepLayoutProps {
	/** `side` puts the designer's panel beside the data; `stacked` leaves the side column to the findings. */
	layout: SectionLayout;
	/** The designer's panel; the stacked layout leaves it out. */
	panel: ReactNode;
	/** Where the panel goes when the side layout stacks on a narrow screen, above or below the data. */
	panelOrder: "before" | "after";
	/** Room for the traceability values beside the data. */
	wide?: boolean;
	/** One line above the data in the stacked layout, in place of the panel. */
	context?: ReactNode;
	children: ReactNode;
}

/** The step's data with the designer's panel; in review the findings keep the only side column. */
export const StepLayout = ({
	layout,
	panel,
	panelOrder,
	wide = false,
	context,
	children,
}: StepLayoutProps) => {
	if (layout === "stacked") {
		return (
			<div className="flex flex-1 flex-col">
				{context ? (
					<div className="border-b border-border px-6 py-3 md:px-10">
						{context}
					</div>
				) : null}
				{children}
			</div>
		);
	}

	return (
		<div
			className={cn(
				"grid flex-1",
				wide
					? "@5xl:grid-cols-[minmax(0,1fr)_440px]"
					: "@5xl:grid-cols-[minmax(0,1fr)_400px]",
			)}
		>
			{children}
			<div
				className={cn(
					"flex flex-col border-border @5xl:border-l",
					panelOrder === "before"
						? "order-first border-b @5xl:order-none @5xl:border-b-0"
						: "border-t @5xl:border-t-0",
				)}
			>
				{panel}
			</div>
		</div>
	);
};
