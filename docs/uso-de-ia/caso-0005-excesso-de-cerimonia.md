# Case 0005: Risk and Decision Matrices Disproportionate to the Problem

Date: 2026-08-17. Phase: Ideation. Type: excessive complexity.

## Activity

Building the board for the risk analysis activities and the choice of the final proposal.

## What the AI Did

It built a probability by impact matrix on a 3×3 grid, a five-column risk table and a seven-column decision matrix, with a risk scale and a weighted decision criterion still to be defined. Five zones on the board.

## Result

Excess. For four proposals in a one-afternoon session, a weighted matrix and a heat map cost more than they tell. Two open questions (risk scale and decision criterion) existed only because of these tools.

The board was reduced to a single six-column comparison, with the risk expressed as "do que depende que não controlamos" (what it depends on that we do not control). The two questions ceased to exist.

## Evidence

Commit `9b5b70e` built the board with five zones. Commit `05456ad` reduced it to three zones and one table.

## Lesson

The method must be proportional to the decision. FMEA and the Pugh matrix exist for dozens of items and large teams; with four proposals, discussion decides better than arithmetic. Before choosing the tool, consider how many items it is going to rank.
