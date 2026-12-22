# Case 0008: Locating DIS-NOR-053 and Extracting the Methodology

Date: 2026-08-17. Phase: Immersion. Type: benefit.

## Activity

Investigating which normative document governs the demand calculation at Neoenergia PE. The question was recorded as the biggest blocker of the project, and the expectation was to depend on an answer from the client.

## What the AI Did

It searched public sources, located the technical standards page of Neoenergia Pernambuco and identified **DIS-NOR-053 REV 06**, of 2025-09-09, with 353 pages. It downloaded the PDF, extracted the text and located the calculation methodology in Annex I, with the formulas, the methods by building type, the parametric tables and five worked numerical examples. It also extracted the revision history.

## Result

Benefit. The question stopped being a blocker. The team came to have the real specification of the calculation engine and five ready test cases, without depending on an answer from the client.

The revision history (seven in less than four years, three of them in two months) became an architecture requirement: normative parameters as versioned data, not constants in the code.

## Evidence

[`tecnico/fontes-normativas.md`](../tecnico/fontes-normativas.md), commit `9d429df`.

## Outcome: Confirmed by the Client

At the meeting of **2026-08-18**, Talita, from Neoenergia, indicated the standards used in the demand calculation. Professor Chaina passed the links on in Classroom on **2026-08-20**. They were the same two standards, with the same pointers the team had located three days earlier: DIS-NOR-053, Annex I, page 106, and DIS-NOR-030, item 6.27, page 47.

The independent search anticipated the answer and hit the target. The meeting on the 18th was one of validation, not of discovery, as in the bet recorded below.

## Lesson

Not every gap depends on the client. Before turning a doubt into a meeting question, it is necessary to verify whether the answer is public. In this case, the difference was between a meeting of "explain the problem to us" and one of "validate our understanding".

The same applies to the remaining doubts about the standard: the divergence between Quadro 33 of 053 and Tabela 13 of 030 looked like a question for the distributor and was resolved by reading Annex I, item 13. Before writing the question, read the whole source.
