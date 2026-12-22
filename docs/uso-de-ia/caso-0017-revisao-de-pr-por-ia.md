# Case 0017: PR Review with AI Support

Date: October and November 2026. Phase: Development. Type: benefit.

## Activity

Review of the team members' PRs before the merge.

## What the AI Did

It reviewed the diff of each PR focusing on repository conventions, bugs and code improvements: names, comments, patterns from `CONTRIBUTING.md` and `docs/tecnico/convencoes-front.md`, unhandled cases and passages that could be simplified.

## Result

Benefit. With the mechanical part covered by the AI, the human reviewer concentrated the review on what requires knowing the product: UI, UX, flows and business rules. The findings from both fronts were fixed in the PR itself, before the merge.

## Evidence

PR #239: "Os achados da revisão foram corrigidos nos commits adicionados a este PR" (The review findings were fixed in the commits added to this PR). PR #261: review commits `694d8cc4` (leaner comments, convention), `c01d1126` (field name equal to the one in the manual form), `25fc94d5` and `6264a21b` (flow of the fix question).

## Lesson

AI review does not replace human review, but it changes where the reviewer spends time. Conventions and common bugs stay with the AI; product, flow and business rules stay with whoever knows the domain.
