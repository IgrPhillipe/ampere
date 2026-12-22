# Effort × Impact Matrix

Prioritization of the seven user stories against two axes: impact on the problem and implementation difficulty. It defines the build order of the MVP.

- **Phase:** Ideation ([`../processo.md`](../processo.md))
- **Board:** [FigJam: Impact x Effort Matrix](https://www.figma.com/board/f0pJpuS2qghO8PZTmgbaKB/Matriz-Impacto-x-Esfor%C3%A7o)

## Quadrants

| Quadrant | Axes | Reading |
| :--- | :--- | :--- |
| **Essential** | Easy, high impact | Quick return |
| **Strategic** | Hard, high impact | The potential gain justifies the effort |
| **Indifferent** | Easy, low impact | Assess whether the impact can increase |
| **Luxury** | Hard, low impact | Assess whether it is needed |

## Placement

The seven stories are in [`user-stories.md`](user-stories.md).

| Quadrant | Story | Profile |
| :--- | :--- | :--- |
| **Essential** | US01: Project and status tracking | Designer |
| **Essential** | US02: Initial setup of building parameters | Designer |
| **Essential** | US06: Prioritized technical review queue | Analyst |
| **Strategic** | US03: Real-time registration and validation of UCs (consumer units) | Designer |
| **Strategic** | US04: Step-by-step check of the demand calculation | Designer |
| **Strategic** | US05: Memorial generation and project submission | Designer |
| **Strategic** | US07: Calculation record audit and logging of findings | Analyst |

**Indifferent and Luxury are empty.** The stories are derived from the solution chosen in [`ideacao.md`](ideacao.md), and the ideas that did not serve it had already left in the discard step of the brainstorming. The matrix does not separate what goes in from what goes out. It defines the build order of what has already gone in.

## Matrix Decisions

The effort axis concentrates the difficulty in the calculation engine: US03, US04, US05 and US07 depend on the normative tables, the factors per demand component and the traceability record ([`../tecnico/engine-calculo.md`](../tecnico/engine-calculo.md)). US01, US02 and US06 are registration, listing and sorting.

Resulting build order:

| Sprint | Stories | Reason |
| :--- | :--- | :--- |
| First | US01 and US02 | They open the designer's flow and already read from and write to the database, meeting the OOP requirement |
| Next | US03 and US04 | Core of the calculation engine, where the value of the product is |
| Later | US05, US06 and US07 | They close the document output and the review side |
