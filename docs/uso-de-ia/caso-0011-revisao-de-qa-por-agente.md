# Case 0011: QA Review by an AI Agent on AT03-US09

Date: 2026-11-21. Phase: Development. Type: benefit.

## Activity

Implementation of AT03-US09 (issue #212): when saving a group or replacing a document that has a finding, the system asks "Marcar o apontamento como corrigido?" (Mark the finding as fixed?). The team member defined where the question appears and how it behaves, and used the AI to map the components involved and support writing the tests.

## What the AI Did

In the QA role, an AI agent checked the diff against the six acceptance criteria of the issue and listed edge cases:

- Closing the dialog with ESC declined only the first finding and opened the next one. With three findings, the user had to press ESC three times.
- A test for an error in the API response was missing.
- A test was missing for the administrator who edits another person's project, a case in which the question must not appear.

## Result

Benefit. The three points were not covered by the implementation and were adjusted before the commit. The decision on what to fix stayed with the team member.

## Evidence

PR #261. Commit `06c796cc` covers the cases of ESC, error in the response and administrator who is not the owner in `ConsumerUnitsPage.test.tsx`.

## Lesson

Asking the AI to look for failures against the issue's criteria finds points the implementer did not see. AI review complements PR review by another team member, it does not replace it.
