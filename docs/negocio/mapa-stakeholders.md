# Stakeholder Map

Actors involved in the process of submitting and reviewing electrical projects, classified by **degree of proximity to the problem** (primary, secondary, tertiary) and by **position relative to Neoenergia** (inside or outside the company).

Phase: **Immersion** ([`../processo.md`](../processo.md)). Owner: Afonso Araújo.
Source: [Figma: Stakeholder Map](https://www.figma.com/board/9MbYu3RwGB9twN6NJmUWso/Mapa-de-Stakeholders).

---

## Classification Criterion

| Ring           | Meaning                                                                            |
| :------------- | :--------------------------------------------------------------------------------- |
| **Primary**    | Acts directly in energy operations, closest to the core of the business            |
| **Secondary**  | Takes part directly in the electrical project cycle (prepares, reviews or builds)  |
| **Tertiary**   | Influences or is affected, without taking part in the technical execution of the project |

The second axis separates who is **internal to Neoenergia** from who is **external**.

---

## Map

| Ring           | Outside the company                                                                                                                | Inside the company                                                                                                      |
| :------------- | :--------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------ |
| **Primary**    | Raw material suppliers<br>Electric power generators                                                                                | Power grid operation<br>Asset management                                                                                  |
| **Secondary**  | Designers and Electrical Engineers<br>Engineering firms<br>Construction companies and Developers<br>Electrical equipment manufacturers | Technical standards department<br>Project review department<br>Planning and projects<br>Engineering                  |
| **Tertiary**   | Clients / building owners<br>Developers and real estate companies<br>ANEEL / regulatory agencies                                   | Legal / Compliance<br>Process management<br>Customer service<br>Management / Board<br>IT / Development                    |

---

## Whom the Product Affects Directly

Two boxes in the **secondary** ring concentrate the problem, one on each side of the submission:

| Stakeholder                                | Position      | Relation to the problem                                                             |
| :----------------------------------------- | :------------ | :---------------------------------------------------------------------------------- |
| **Designers and Electrical Engineers**     | Outside       | Prepare the demand calculation by hand and have the project rejected                |
| **Project review department**              | Inside        | Receives the project, identifies the inconsistency and returns it for correction    |

They are the two sides of the rework cycle described in [`premissas-desafio.md`](premissas-desafio.md#impact). They are also the two sides that [`benchmarking.md`](benchmarking.md) showed to be unserved: no market tool validates the calculation before submission or points out where the error is.

Supporting stakeholders relevant to building the solution:

- **Technical standards department** (secondary, inside): source of the rules the calculation engine applies
- **IT / Development** (tertiary, inside): possible integration with the official submission system
- **ANEEL / regulatory agencies** (tertiary, outside): defines the regulatory framework above the distributor's standards

---

## Open

The **MVP user**, between the two in the secondary ring, has not been decided yet. See [`questoes-em-aberto.md`](../produto/questoes-em-aberto.md).
