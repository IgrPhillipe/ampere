# Case 0016: Plans Written in Parallel Diverged

Date: 2026-11-21. Phase: Development. Type: inconsistency.

## Activity

Planning of #229 (motor load from Tabela 19) and of #230 (minimum apartment load), in separate AI sessions. Both issues need to read a normative table inside the group validation.

## What the AI Did

Each plan designed the same piece with different names and shapes:

| Piece | #229 plan | #230 plan |
| :--- | :--- | :--- |
| Check whether the table exists | `isPublished` | `contains` |
| Validation context | `contextFor` in `DemandCalculationService` | `ProjectTables` |
| Validated group | `ProjectGroups` | `ValidatedGroup` |
| Validation signature | `validate(DemandContext)` | `validate(NormativeTables)` |

## Result

Limitation. Implemented as written, the two plans would create two versions of the same infrastructure and a merge conflict in several domain files.

The divergence was detected by comparing the plans, before the code. Both moved to a single contract: #229 goes in first and owns the common part (`validate(DemandContext)`, `NormativeTables.contains`, `ProjectDemandContexts`, `ValidatedGroup`); #230 only adds the minimum rule on top of it.

## Evidence

Commits `ac2fa870` (#229 plan) and `c1511e18` (#230 plan) align both with the common contract.

## Lesson

Each AI session only knows its own context. Plans for issues that touch the same classes are compared before implementation, and the common part gets an owner.
