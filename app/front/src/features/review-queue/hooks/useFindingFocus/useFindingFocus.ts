import type { Finding } from "@services/project-review";
import { useEffect, useRef, useState } from "react";

import {
	COMPOSER_TRIGGER_ID,
	findingEditButtonId,
	findingRowId,
} from "../../components/FindingsPanel/finding-focus-ids";
import type { FindingEditor, FindingOutcome } from "../../types";

interface FindingFocusOptions {
	editor: FindingEditor;
	findings?: Finding[];
	/** The findings collapsed under "Outras Seções". */
	elsewhere: Finding[];
	/** What just happened to a finding: its row, or what follows a deleted one, takes the focus. */
	outcome?: FindingOutcome;
}

/** Where the focus goes as the column changes, and when "Outras Seções" opens to keep a row reachable. */
export const useFindingFocus = ({
	editor,
	findings,
	elsewhere,
	outcome,
}: FindingFocusOptions) => {
	const createdId = outcome?.kind === "created" ? outcome.findingId : undefined;
	const editingId = editor.mode === "edit" ? editor.findingId : undefined;
	const editingElsewhere = elsewhere.some(
		(finding) => finding.id === editingId,
	);

	const [showsElsewhere, setShowsElsewhere] = useState(false);

	// An edit that lands in another section opens that list once; it may then collapse, since the editor keeps the draft.
	const [revealedEdit, setRevealedEdit] = useState<number>();
	if (editingElsewhere && revealedEdit !== editor.key) {
		setRevealedEdit(editor.key);
		setShowsElsewhere(true);
	}

	const trigger = useRef<HTMLButtonElement>(null);
	// Where focus returns once the composer closes: its trigger, or the edited row's Editar.
	const returnFocus = useRef<string | null>(null);

	useEffect(() => {
		if (editor.mode !== "idle" || !returnFocus.current) return;

		const target = returnFocus.current;
		returnFocus.current = null;
		(document.getElementById(target) ?? trigger.current)?.focus();
	}, [editor]);

	// A finding registered for another section opens that list once, where it first shows up.
	const [revealedId, setRevealedId] = useState<string>();
	if (
		createdId &&
		revealedId !== createdId &&
		findings?.some((finding) => finding.id === createdId)
	) {
		setRevealedId(createdId);
		if (elsewhere.some((finding) => finding.id === createdId)) {
			setShowsElsewhere(true);
		}
	}

	// What takes the focus once a finding is deleted: the next row, or the list's title.
	const afterDeletion = useRef(new Map<string, string>());
	const focusedOutcome = useRef<number | undefined>(undefined);

	useEffect(() => {
		if (!outcome || focusedOutcome.current === outcome.key) return;

		const target =
			outcome.kind === "deleted"
				? afterDeletion.current.get(outcome.findingId)
				: findingRowId(outcome.findingId);
		// A new finding's row only arrives with the refetch.
		const element = target ? document.getElementById(target) : null;
		if (!element) return;

		focusedOutcome.current = outcome.key;
		element.focus();
	}, [outcome, findings]);

	/** Call before a deletion, with what should take the focus once the row is gone. */
	const beforeDelete = (finding: Finding, nextFocusId: string) =>
		afterDeletion.current.set(finding.id, nextFocusId);

	/** Call before the composer closes: an edit goes back to its row's Editar, a new finding to the trigger. */
	const closeComposer = () => {
		returnFocus.current =
			editor.mode === "edit"
				? findingEditButtonId(editor.findingId)
				: COMPOSER_TRIGGER_ID;
	};

	return {
		elsewhereOpen: showsElsewhere,
		toggleElsewhere: () => setShowsElsewhere((shows) => !shows),
		trigger,
		closeComposer,
		beforeDelete,
	};
};
