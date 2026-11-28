import type { Finding } from "@services/project-review";
import { useEffect, useRef, useState } from "react";

import {
	COMPOSER_TRIGGER_ID,
	findingEditButtonId,
	findingRowId,
} from "../../components/FindingsPanel/finding-focus-ids";
import type { FindingEditor } from "../../types";

interface FindingFocusOptions {
	editor: FindingEditor;
	findings?: Finding[];
	/** The findings collapsed under "Outras Seções". */
	elsewhere: Finding[];
	/** The finding just registered, focused once its row arrives. */
	createdId?: string;
}

/** Where the focus goes as the column changes, and when "Outras Seções" opens to keep a row reachable. */
export const useFindingFocus = ({
	editor,
	findings,
	elsewhere,
	createdId,
}: FindingFocusOptions) => {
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

	const focusedCreated = useRef<string | undefined>(undefined);

	useEffect(() => {
		if (!createdId || focusedCreated.current === createdId) return;

		const row = document.getElementById(findingRowId(createdId));
		if (!row) return;

		focusedCreated.current = createdId;
		row.focus();
	}, [createdId, findings]);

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
	};
};
