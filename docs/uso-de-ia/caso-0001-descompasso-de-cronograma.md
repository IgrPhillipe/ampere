# Case 0001: Reversed Diagnosis of a Mismatch between Schedules

Date: 2026-08-17. Phase: Ideation. Type: incorrect answer.

## Activity

Checking deadlines between the OOP course and Projetos 3, while organizing the documentation.

## What the AI Did

It stated that there was a mismatch of almost two weeks: OOP Delivery 01 would be 31 Aug and the Projetos 3 schedule only planned user stories and prototypes by 12 Sep. It recorded the warning in three files and recommended taking the decision to the advisor.

## Result

Limitation. The mismatch does not exist. The official course syllabus places user stories and low-fidelity prototypes in class 4, on 29 Aug, which fits OOP Delivery 01 on 31 Aug.

The comparison was made against the team's schedule board, transcribed into `cronograma-projetos3.md`, and not against the course syllabus, which the AI did not have. The real error was in the team's board, behind the course syllabus. The AI pointed to the problem in the wrong place and reversed which side was out of sync.

## Evidence

Commits `9b5b70e` and `ab34813` introduced the warning in `cronograma-poo.md`, `cronograma-projetos3.md` and `produto/questoes-em-aberto.md`. The syllabus, provided later, showed the correct fit.

## Lesson

A comparison between sources only counts when both are official. A transcription of an internal artifact does not replace a course document. Before stating a conflict between two plans, it is necessary to verify that both are primary sources.
