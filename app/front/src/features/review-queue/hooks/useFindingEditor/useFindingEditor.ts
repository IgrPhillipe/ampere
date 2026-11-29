import type { Finding } from "@services/project-review";
import { useState } from "react";

import { toFindingFormValues } from "../../components/FindingsPanel/finding-form";
import type { FindingFormValues } from "../../schemas";
import type { FindingEditor } from "../../types";

/** What a replacement would throw away: the severity, the description or the standard item. */
const isDrafted = (values: Partial<FindingFormValues>) =>
	values.severity !== undefined ||
	(values.description ?? "").trim() !== "" ||
	(values.standardItem ?? "").trim() !== "";

/**
 * Which finding the composer holds and what was typed in it; idle keeps it collapsed, and a new
 * `key` remounts it with fresh values. The typed values outlive a remount of the form.
 */
export const useFindingEditor = () => {
	const [editor, setEditor] = useState<FindingEditor>({ mode: "idle", key: 0 });
	const [autoFocus, setAutoFocus] = useState(false);

	const open = (values: Partial<FindingFormValues>, linked: boolean) => {
		setEditor((current) => ({
			mode: "create",
			key: current.key + 1,
			values,
			linked,
		}));
		setAutoFocus(true);
	};

	/** Opens a blank composer, which follows the open tab; safe to pass straight to `onClick`. */
	const start = () => open({}, false);

	/** Opens the composer filled in by a section's shortcut, which keeps its section. */
	const startLinked = (values: Partial<FindingFormValues>) =>
		open(values, true);

	const edit = (finding: Finding) => {
		setEditor((current) => ({
			mode: "edit",
			key: current.key + 1,
			findingId: finding.id,
			values: toFindingFormValues(finding),
		}));
		setAutoFocus(true);
	};

	/** Called by the form on every change. */
	const change = (values: Partial<FindingFormValues>) =>
		setEditor((current) =>
			current.mode === "idle" ? current : { ...current, values },
		);

	const reset = () => {
		setEditor((current) => ({ mode: "idle", key: current.key + 1 }));
		setAutoFocus(false);
	};

	return {
		editor,
		autoFocus,
		/** Something filled in the open composer that a replacement would lose. */
		hasDraft: editor.mode !== "idle" && isDrafted(editor.values),
		start,
		startLinked,
		edit,
		change,
		reset,
	};
};
