# Root Cause Analysis

Structured investigation of the origins of the high rejection rate of electrical projects at Neoenergia PE, using two complementary techniques: **5 Whys** (depth) and **Ishikawa Diagram** (breadth).

Phase: **Immersion** ([`../processo.md`](../processo.md)). Owner: Lucas Gabriel.
Sources: [Figma: 5 Whys](https://www.figma.com/board/XyJzy2WicMqwNtRJcB35Mk/5-Por-qu%C3%AAs) and [Figma: Ishikawa Diagram](https://www.figma.com/board/hOulvegTeIps2B5X7xdKZw/Diagrama-Ishikawa).

---

## Observed Problem

**50% of the electrical projects for multi-unit buildings submitted to Neoenergia PE are rejected.**

---

## 5 Whys

| # | Question                                | Answer                                                                                                                                                |
| :- | :-------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 | Why are the projects rejected?          | The electrical demand calculations delivered by the designers are incorrect.                                                                          |
| 2 | Why are the calculations incorrect?     | Designers apply the normative rules manually and are subject to human errors of interpretation and to the use of outdated versions of DIS-NOR.          |
| 3 | Why does the calculation still depend on this manual, error-prone process?      | There is no official, standardized Neoenergia tool that validates these parameters automatically before submission.                       |
| 4 | Why do the tools and spreadsheets used in the market not solve this problem?    | Existing initiatives are fragmented and cover only simple cases (< 50 kVA). They ignore the complexity of grouped and larger projects.    |
| 5 | Why has a comprehensive solution for these more complex projects not been established to this day? | The validation rules were treated as static, with no centralized, official calculation engine and no auditable versioning of the standards. |

### Identified Root Cause

**Lack of an automated system for calculating electrical demand according to the Neoenergia PE standards.**

---

## Ishikawa Diagram (4M)

**Effect:** high rejection rate of electrical projects due to errors in the demand calculation.

| Category      | Causes                                                                                                                                                                                              |
| :------------ | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Machine**   | No system for tracing the normative rules applied at each step                                                                                                                                        |
| **Methods**   | Demand calculation performed entirely by hand<br>No checklist or verification guide before submission                                                                                                 |
| **Personal**  | No standardized training on the specific Neoenergia PE standards<br>Insufficient communication between internal teams and external designers about the required criteria                              |
| **Materials** | Scattered normative documentation, not consolidated in a format accessible to the designer<br>Standards open to divergent interpretations with no disambiguation mechanism                            |

---

## Convergence of the Two Techniques

The two analyses reach the same conclusion by different paths:

| 5 Whys                                          | Ishikawa                                                                 |
| :---------------------------------------------- | :----------------------------------------------------------------------- |
| Manual application of the rules (why 2)         | *Methods*: entirely manual calculation                                   |
| No standardized tool (why 3)                    | *Machine*: no traceability system                                        |
| Divergent interpretations (why 2)               | *Materials*: standards with no disambiguation mechanism                  |
| None                                            | *Personal*: training and communication (does not appear in the why chain) |

The **Personal** axis is the only one the 5 Whys chain does not reach. It is solved through process and training, not automation, and is outside the MVP scope.

---

## Outcomes

The proposed solution attacks the root cause and the *Machine*, *Methods* and *Materials* categories:

- [`objetivos-projeto.md`](../produto/objetivos-projeto.md): MVP objective derived from this analysis
- [`premissas-desafio.md`](premissas-desafio.md#proposed-solution): proposed solution for the original challenge
- [`benchmarking.md`](benchmarking.md): confirmation that no market tool covers this gap
