# Project Submission Process

Current flow of an electrical project at Neoenergia Pernambuco: submission, review and return to the designer.

Phase: **Immersion** ([`../processo.md`](../processo.md)). Normative calculation methodology: [`../tecnico/fontes-normativas.md`](../tecnico/fontes-normativas.md).

## Current Flow

| Aspect | Findings of the survey |
| :---------------------- | :------------------------------------------------------------------------------------------ |
| Channel for MV, large customers and distributed generation | Portal Clientes Corporativos (corporate customers portal) and [distributed generation portal](https://gdneoenergiapernambuco.neoenergia.com/) |
| Channel for low voltage above 50 kW | Email `projetos.pe@neoenergia.com` |
| Simplified forms | Mandatory since 2024-02-01 |
| Required documents | Request letter, the engineer's **ART** (technical responsibility record), signed drawings and **descriptive memorial containing the demand calculation**, protection and voltage drop calculations |
| Review deadline | **30 days**, suspended if requested information is missing |
| Response | Sent to the registered email, **with the reasons for rejection and the necessary corrective measures** |
| Resubmission | Same process, after correction. Some projects go through **3 to 4 reviews** before final approval |
| Approval validity | **36 months** from approval |

Source: [Private Project](https://www.neoenergia.com/web/pernambuco/seu-negocio/projeto-particular) and [Designers and Service Providers](https://www.neoenergia.com/web/pernambuco/seu-negocio/projetistas-prestadores-de-servico).

## Requirements of the Standard

Part of the flow above also appears in DIS-NOR-053 REV 06, item 6.27. A website page changes without notice and without history; a standard is a versioned, citable document. Where the two coincide, the normative citation prevails.

| Requirement | Item of 053 |
| :--- | :--- |
| Approval validity of **36 months** | 6.27.6 |
| **Simplified** project for total demand up to 50 kVA, with an overhead service drop and a single metering center. It does not waive the technical responsibility document, which must state the total demand | 6.27.1 and 6.27.2 |
| Above 50 kVA, connection preceded by review and release of a complete electrical project | 6.27.3 |
| Presentation in electronic form (CAD), minimum scales 1:50 for floor plans and sections, 1:2000 for the site location plan | 6.27.7 |
| Mandatory project content: descriptive memorial, **expected demand**, total installed power, site location plan, service entrance plan, technical responsibility document, main breaker design and single-line diagrams | 6.27.7.1 |
| Statement of responsibility for the grounding system, when demand exceeds 1 MVA | 6.27.7.1 d |

The standard's 50 kVA cutoff coincides with the simplification already in place described in the client's challenge, which reduced rejections below that range. It is the scope boundary addressed in question 3.

## Implications for the Product

The cycle has seven steps, from hiring the project to rework. Five are confirmed by a public document. Two remain hypotheses: who hires the project and how the internal team checks the calculation.

The error originates in the manual calculation and is only discovered in the review, up to 30 days later. No intermediate step verifies the calculation. That is the gap the MVP intends to fill.

Full cycle, step by step, in the support document for the meeting: [`../ciclo-projeto-eletrico.html`](../ciclo-projeto-eletrico.html).

## Open

Questions 9, 13, 14, 15 and 16 of [`open questions`](../produto/questoes-em-aberto.md) deal with this process: whether there is a system behind the channels, how the designer is accredited, in what format the files arrive, how the resubmission queue works and what happens at the end of the 36 months.
