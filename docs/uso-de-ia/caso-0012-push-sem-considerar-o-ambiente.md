# Case 0012: Push Suggested without Considering the Local Environment

Date: 2026-11-21. Phase: Development. Type: context not considered.

## Activity

Pushing AT03-US09 (issue #212) to the remote repository, on a Windows machine.

## What the AI Did

It indicated that the task was ready to be pushed and suggested the commit and push commands.

## Result

Limitation. The pre-push hook blocked the push. On Windows, the automatic line ending conversion to CRLF made the formatting check fail on more than a thousand files, because the project requires LF. The code was correct; the cause was the Git configuration on the machine, which the AI did not consider.

In the same task, 21 tests of the full suite failed by timeout, caused by two heavy runs in parallel, and not by the change. With a longer time limit, the 90 tests of the affected files passed.

## Evidence

`app/front/.husky/pre-push` runs `pnpm validate:ci` when there is a change in `app/front`. `app/front/.editorconfig` defines `end_of_line = lf`. The push was completed in PR #261.

## Lesson

The AI does not know what is not written down, such as the configuration of the team member's machine. "Pronto para envio" (ready to be pushed) only counts after the hook passes. When a validation fails in bulk, check the environment first, not the code.
