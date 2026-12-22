# Case 0004: Cause Categories Used to Group Solutions

Date: 2026-08-17. Phase: Ideation. Type: method error.

## Activity

Preparing the brainstorming board, defining how to group the ideas in the convergence step.

## What the AI Did

It proposed grouping the solutions by the categories of the Ishikawa diagram (Machine, Methods and Materials) and built three clusters with these labels on the board.

## Result

Category error. Ishikawa serves to classify **causes** of an undesired effect. Reusing the same axis to classify **solutions** tells nothing: almost every automation proposal would fall under *Methods*, and the grouping would separate nothing.

The grouping was corrected to **user served**: external designer, internal analyst or both. This axis actually separates the proposals and produces evidence for question 1, the biggest blocker of the project.

## Evidence

Commit `cd374ce` created the board with Ishikawa clusters. Commit `05456ad` replaced them with the user-served clusters.

## Lesson

An analysis tool has a scope. Reusing the axis of one technique in another phase seems economical and usually produces an empty classification. Before adopting an axis, it is necessary to verify that it actually separates the items.
