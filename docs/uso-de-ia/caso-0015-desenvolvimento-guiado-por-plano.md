# Case 0015: Plan-Driven Development

Date: 2026-11-21. Phase: Development. Type: benefit.

## Activity

Implementation of issues with a normative rule or impact on several layers: review indicators (#137), motor load from Tabela 19 (#229) and minimum apartment load (#230).

## What the AI Did

Before the code, it wrote a plan per issue in `docs/tecnico/`: where the rule is today, domain model, affected files, open decisions, risks and slices with a done criterion. The decisions that depended on the group were marked as pending until resolved.

## Result

Benefit. The team member reviewed the design in the document, where changing is cheap, and not in the diff. The resolved decisions were recorded in the plan itself. At the end, the plan was updated to describe what was built, and became technical documentation of the issue.

## Evidence

[`plano-137-indicadores.md`](../tecnico/plano-137-indicadores.md), [`plano-229-motores-tabela-19.md`](../tecnico/plano-229-motores-tabela-19.md) and [`plano-230-carga-minima-apartamento.md`](../tecnico/plano-230-carga-minima-apartamento.md). Commit `ef98402b` records the resolved decisions of #230. Commits `2ca5c802` and `0e229cb8` align the plans with what was built.

## Lesson

For an issue with a complex business rule, review the plan before the code. The plan is only worth something if it is updated at the end; otherwise, it becomes outdated documentation.
