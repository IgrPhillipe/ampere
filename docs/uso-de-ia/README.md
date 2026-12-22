# Use of Artificial Intelligence in the Project

Continuous log of AI use throughout Projetos 3, for the report of **class 14 (2026-11-28)**.

The course syllabus asks for a report with four elements: how AI was used; in which activities the use was beneficial; in which situations it showed limitations, with practical examples of incorrect answers or hallucinations; and a reflection on precautions and good practices.

This directory keeps the cases as they happen. The four final sections are written at the end of the semester, from the cases.

## How to Record a Case

One file per case, named `caso-NNNN-descricao-curta.md`, with these fixed sections:

- **Activity**: what was being done and in which phase of the project
- **What the AI Did**: the action or statement, without interpretation
- **Result**: benefit or limitation, and the practical effect
- **Evidence**: file, commit, excerpt or link that proves it
- **Lesson**: what the team will do differently from then on

One file per case avoids merge conflicts between team members. The case is recorded on the day it happens; reconstructing it in November is not feasible.

## Case Index

| # | Case | Phase | Type |
| :-: | :--- | :--- | :--- |
| [0001](caso-0001-descompasso-de-cronograma.md) | Reversed Diagnosis of a Mismatch between Schedules | Ideation | Incorrect answer |
| [0002](caso-0002-normas-abnt-como-bloqueio.md) | Paid Standards Flagged as a Blocker without Verification | Ideation | Incorrect answer |
| [0003](caso-0003-devolutiva-de-reprovacao.md) | Assumption about the Rejection Feedback | Ideation | Unverified assumption |
| [0004](caso-0004-ishikawa-para-agrupar-solucoes.md) | Cause Categories Used to Group Solutions | Ideation | Method error |
| [0005](caso-0005-excesso-de-cerimonia.md) | Risk and Decision Matrices Disproportionate to the Problem | Ideation | Excessive complexity |
| [0006](caso-0006-confusao-dis-nor-e-abnt.md) | Wording Mixed Neoenergia's Free Standard with ABNT's Paid Standard | Ideation | Ambiguity |
| [0007](caso-0007-divergencia-entre-documentos.md) | Derived Document Diverged from the Source of Truth | Ideation | Inconsistency |
| [0008](caso-0008-localizacao-da-norma.md) | Locating DIS-NOR-053 and Extracting the Methodology | Immersion | Benefit |
| [0009](caso-0009-mapeamento-do-processo.md) | Mapping the Submission Process from Public Sources | Immersion | Benefit |
| [0010](caso-0010-citacao-de-item-normativo-inexistente.md) | Citation of a Standard Item That Does Not Exist in the Cited Standard | Specification | Hallucination |
| [0011](caso-0011-revisao-de-qa-por-agente.md) | QA Review by an AI Agent on AT03-US09 | Development | Benefit |
| [0012](caso-0012-push-sem-considerar-o-ambiente.md) | Push Suggested without Considering the Local Environment | Development | Context not considered |
| [0013](caso-0013-comando-de-git-sem-efeito.md) | Git Command with No Effect | Development | Incorrect answer |
| [0014](caso-0014-erratas-na-dis-nor-030.md) | Swapped References in DIS-NOR-030 Itself | Development | Benefit |
| [0015](caso-0015-desenvolvimento-guiado-por-plano.md) | Plan-Driven Development | Development | Benefit |
| [0016](caso-0016-planos-paralelos-divergentes.md) | Plans Written in Parallel Diverged | Development | Inconsistency |
| [0017](caso-0017-revisao-de-pr-por-ia.md) | PR Review with AI Support | Development | Benefit |

The final report, delivered on 2026-11-28, develops the four sections below from these cases.

## How AI Was Used

As an assistant in all phases, always with human review:

- **Ideation and immersion**: research in Neoenergia's public sources, extraction of the standards from PDF, mapping of the submission process, preparation of the boards
- **Specification**: user stories, BDD criteria, inputs and outputs of the calculation engine, delivery plan
- **Development**: plan per issue before the code, explanation of existing code, solution suggestions, support with tests and commit messages. Implementation and decision belong to the team member
- **Quality**: PR review (conventions, bugs and code improvements) and an agent in the QA role, reviewing the diff against the issue's criteria
- **Documentation**: technical and product documentation, log of pending items

## Where the Use Was Beneficial

In order of value delivered:

- Locating DIS-NOR-053 and the Annex I methodology before the meeting with the client, who confirmed the same standards and pages ([0008](caso-0008-localizacao-da-norma.md))
- Swapped references found in DIS-NOR-030 itself ([0014](caso-0014-erratas-na-dis-nor-030.md))
- PR and QA review: the AI covers conventions, bugs and edge cases, and the human reviewer focuses on UI, UX, flows and business rules ([0017](caso-0017-revisao-de-pr-por-ia.md), [0011](caso-0011-revisao-de-qa-por-agente.md))
- Plan per issue reviewed before the code ([0015](caso-0015-desenvolvimento-guiado-por-plano.md))
- Mapping the submission process from public sources ([0009](caso-0009-mapeamento-do-processo.md))

## Where It Showed Limitations

- **Hallucination**: standard item attributed to a standard in which it does not exist ([0010](caso-0010-citacao-de-item-normativo-inexistente.md))
- **Incorrect answer**: comparison against an unofficial source ([0001](caso-0001-descompasso-de-cronograma.md)), blocker declared without verifying the dependency ([0002](caso-0002-normas-abnt-como-bloqueio.md)), command with no effect ([0013](caso-0013-comando-de-git-sem-efeito.md))
- **Unverified assumption**: analogy with the benchmarking treated as fact ([0003](caso-0003-devolutiva-de-reprovacao.md))
- **Method error and excessive complexity**: ([0004](caso-0004-ishikawa-para-agrupar-solucoes.md), [0005](caso-0005-excesso-de-cerimonia.md))
- **Ambiguity and inconsistency**: ([0006](caso-0006-confusao-dis-nor-e-abnt.md), [0007](caso-0007-divergencia-entre-documentos.md)), plans written in parallel with the same piece designed two ways ([0016](caso-0016-planos-paralelos-divergentes.md))
- **Context not considered**: the machine's environment ignored when pushing ([0012](caso-0012-push-sem-considerar-o-ambiente.md))

## Precautions and Good Practices

- Check every verifiable reference at the primary source
- Compare only official sources
- Separate fact from inference
- Verify the dependency before declaring a blocker
- Choose the method according to the size of the decision
- Keep one source of truth per content
- Review the plan before the code and compare plans of issues that touch the same classes
- No suggestion goes in without being understood and validated by lint, types, tests, build and PR review
- Use the AI also as a reviewer, with the final decision by the team member
- The team member is the author and answers for the result
- Record the cases on the day they happen
- Do not send sensitive data to the AI
