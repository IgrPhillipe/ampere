# Case 0007: Derived Document Diverged from the Source of Truth

Date: 2026-08-17. Phase: Ideation. Type: inconsistency.

## Activity

Parallel maintenance of the visual meeting support document and of the repository's markdown documents.

## What the AI Did

It kept two lists of questions for the client: one in the markdown and another in the visual document. When it answered the question about the normative basis through research, it updated the markdown and not the visual document.

## Result

Inconsistency. The meeting document kept asking the client what the calculation standard was, information the repository already recorded as found. Taken to the meeting in that state, it would give the impression that the team had not done the survey.

The same kind of divergence appeared in the numbering of the questions, with the visual list numbered from 1 to 7 while the identifiers in the record ran from 1 to 18.

## Evidence

A content review pointed out the outdated question. Commit `7cecc76` established markdown as the source of truth and HTML as derived, with the rule recorded in `docs/README.md`.

## Lesson

Two lists of the same content end up diverging. The source of truth is defined explicitly, and the derived one references instead of copying. When a copy is unavoidable, both are updated in the same batch.
