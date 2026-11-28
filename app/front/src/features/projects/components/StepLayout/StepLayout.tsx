import { cn } from "@lib/utils";
import type { ReactNode } from "react";

import { useWorkspaceReviewing } from "../ProjectWorkspace";

interface StepLayoutProps {
	/** The designer's panel beside the data; the analyst does not see it. */
	panel: ReactNode;
	/** Where the panel goes when the designer's view stacks, above or below the data. */
	stacks: "before" | "after";
	/** Room for the traceability values beside the data. */
	wide?: boolean;
	/** One line above the data for the analyst, in place of the panel. */
	context?: ReactNode;
	children: ReactNode;
}

/** The step's data with the designer's panel; in review the findings keep the only side column. */
export const StepLayout = ({
	panel,
	stacks,
	wide = false,
	context,
	children,
}: StepLayoutProps) => {
	if (useWorkspaceReviewing()) {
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
					stacks === "before"
						? "order-first border-b @5xl:order-none @5xl:border-b-0"
						: "border-t @5xl:border-t-0",
				)}
			>
				{panel}
			</div>
		</div>
	);
};
