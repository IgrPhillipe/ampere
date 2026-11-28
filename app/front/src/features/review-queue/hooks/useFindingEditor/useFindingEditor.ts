import type { Finding } from "@services/project-review";
import { useState } from "react";

import { toFindingFormValues } from "../../components/FindingsPanel/finding-form";
import type { FindingFormValues } from "../../schemas";
import type { FindingEditor } from "../../types";

/** Which finding the composer holds; idle keeps it collapsed, and a new `key` remounts it with fresh values. */
export const useFindingEditor = () => {
	const [editor, setEditor] = useState<FindingEditor>({ mode: "idle", key: 0 });
	const [autoFocus, setAutoFocus] = useState(false);

	/** Opens the composer, filled in when a section's shortcut starts it. */
	const start = (values?: Partial<FindingFormValues>) => {
		setEditor((current) => ({
			mode: "create",
			key: current.key + 1,
			values: values ?? {},
			linked: values !== undefined,
		}));
		setAutoFocus(true);
	};

	const edit = (finding: Finding) => {
		setEditor((current) => ({
			mode: "edit",
			key: current.key + 1,
			findingId: finding.id,
			values: toFindingFormValues(finding),
		}));
		setAutoFocus(true);
	};

	const reset = () => {
		setEditor((current) => ({ mode: "idle", key: current.key + 1 }));
		setAutoFocus(false);
	};

	return { editor, autoFocus, start, edit, reset };
};
