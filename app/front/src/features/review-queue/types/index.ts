import type { FindingFormValues } from "../schemas";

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
