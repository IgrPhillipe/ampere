import type { FindingFormValues } from "../schemas";

/** What just happened to a finding, for the column to move the focus and announce it. */
export interface FindingOutcome {
	kind: "created" | "accepted" | "reopened" | "deleted";
	findingId: string;
	/** Grows with each outcome, so a repeated one is announced again. */
	key: number;
}

export type FindingEditor =
	| { mode: "idle"; key: number }
	| {
			mode: "create";
			key: number;
			values: Partial<FindingFormValues>;
			/** Filled in by a section's shortcut, so the tab no longer moves its section. */
			linked: boolean;
	  }
	| {
			mode: "edit";
			key: number;
			findingId: string;
			values: Partial<FindingFormValues>;
	  };
