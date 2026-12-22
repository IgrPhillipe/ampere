# Ideation: Part 1

Record of the solution brainstorming, the risk analysis and the choice of the final proposal.

- **Class:** 3, 2026-08-22
- **Phase:** Ideation ([`../processo.md`](../processo.md))
- **Owner:** Everyone
- **Deliverable:** ideation on the board and record of the three activities on Google Sites
- **Board:** [FigJam: Ideation Part 1](https://www.figma.com/board/H7ZlU9nAbR72LiXVLUBmqo)

At this stage, "solution" is a product concept, not a feature. Features derive from the user stories, in class 4.

## Inputs from Immersion

Available in the context area of the board during the session:

- Root cause and mapped causes: [`analise-causa-raiz.md`](../negocio/analise-causa-raiz.md)
- Market gaps: [`benchmarking.md`](../negocio/benchmarking.md)
- MVP objective: [`objetivos-projeto.md`](objetivos-projeto.md)
- Candidate users: [`mapa-stakeholders.md`](../negocio/mapa-stakeholders.md)
- Normative calculation methodology: [`fontes-normativas.md`](../tecnico/fontes-normativas.md)

The chosen solution has to fit the OOP requirements: Java with Spring Boot, database, at least 3 persisted domain classes and every story reading from or writing to the database ([`app/back/README.md`](../../app/back/README.md)).

## Brainstorming of Possible Solutions

The divergent round was grouped into five product concepts, plus one cross-cutting group.

| Group | Ideas | User served |
| :--- | :--- | :--- |
| **Calculates and guides the filling in** | Step-by-step form that calculates the demand<br>Assistant that explains the standard while filling in<br>Flow modeled on the income tax return<br>Each project saved in the database | Designer |
| **Checks and points out errors before submitting** | Compares the designer's calculation with the standard's<br>Screen that shows where the error happened<br>Alert when the value is below the minimum<br>Queue with automatic prioritization and a diagnosis per project<br>Cross-checking of resubmissions, showing what changed between versions | Designer and analyst |
| **Internal review side** | Analyst panel with the projects organized<br>Designer and analyst in the same system<br>Login by profile<br>Dashboard of the most rejected projects<br>Suggested correction when the calculation is wrong | Analyst |
| **Automatic data input** | Automatic PDF reading<br>Formatted descriptive memorial generation<br>Upload of the project documents<br>Export of the calculation as a PDF ready to submit<br>Final report with the parameters used | Designer and analyst |
| **History and traceability** | Designer record with the history of submissions and calculations<br>Automatic comparison between revisions of the standard | Designer and analyst |
| **User experience** (cross-cutting) | Filters and quick project search<br>Alert for forgotten fields<br>Comments and notes area<br>Export in multiple formats | Both |

### Discarded Ideas

| Idea | Reason |
| :--- | :--- |
| Separate app only to answer questions about the standard, without calculating | Does not tackle the central problem, which is the calculation |
| System that archives old calculations as examples | Support feature; does not solve the current problem |
| Tool that only checks whether the documents are complete | The document check already exists today and does not tackle the root cause |
| Browser extension to fill in the Neoenergia form | Depends on the Neoenergia website not changing; high maintenance risk |
| Direct integration with the Neoenergia system for automatic submission | Requires access and a partnership the team does not have |
| Panel of rejection statistics by region | Serves management; does not help the designer get the calculation right |
| Native mobile app in addition to the web system | Outside the MVP scope |

## Comparison of the Proposals

The five proposals came from grouping the ideas, and the sixth row is the final solution. Coverage is assessed against the two blocks of the [benchmarking](../negocio/benchmarking.md#the-gap-no-one-combines-calculation-and-process):

- **Calculate**: automatic calculator, calculation per the standard, standardized result, validation before submission, pointing out the error, calculation record
- **Be in the process**: integrated with the official submission and supporting the internal review

No market reference covers both. This is the criterion that sets the proposals apart.

| Proposal | User | Block covered | Dependency outside the team's control |
| :--- | :--- | :--- | :--- |
| Calculates and guides the filling in | Designer | **Calculate**: validates before submission, calculation record and standardizes; does not point out the error. Outside the review process | Who the MVP user is and whether they access the system from outside (questions 1 and 1c) |
| Checks and points out errors before submitting | Designer | **Calculate**, partially: validates and points out the error, without a calculation record or standardized document. Outside the review process | Same questions 1 and 1c |
| Internal review side | Analyst | **Be in the process**: points out the error, calculation record and standardizes, but only after submission. Does not prevent the error | Whether a submission system already exists to integrate with (question 9) |
| Automatic data input | Both | **Neither of the two in full**: speeds up input, but validation and standardization depend on the source format | In what format the project is submitted today (question 14) |
| History and traceability | Both | **Neither of the two**: records and audits; does not calculate, validate or point out errors | Little: works with any answer about the user (question 1) |
| **Single system, with profiles** | Both, with distinct profiles | **Both blocks**: guides and validates before submission, shows the calculation record and exports the standardized result; and gives the analyst a panel to review and point out the error within the same flow | Whether the external designer can access the same system as the analyst (question 1c) and how the internal review works today (question 9) |

**Profiles:** *external designer* is the person or company outside Neoenergia that prepares and submits the calculation; *internal analyst* is the Neoenergia team that receives and checks the project.

### Risks and Bottlenecks by Proposal

| Proposal | Main risk |
| :--- | :--- |
| Calculates and guides the filling in | A guided flow that is too long leads to abandonment; modeling every combination of rules and tables in the form is the bottleneck |
| Checks and points out errors before submitting | Without a calculation record or standardized document, the analyst still has no structured artifact to check |
| Internal review side | Does not stop the error before submission: the analyst keeps re-reviewing the same project several times |
| Automatic data input | Variation in file layout or format blocks the import and brings back manual filling in |
| History and traceability | Low impact on the central problem: records and audits, but does not prevent the wrong calculation from being submitted |
| **Single system, with profiles** | Joins two fronts in a single MVP and doubles the scope; ties both ends to question 1c |

A risk common to all, which therefore does not set them apart: the standard is revised often, seven times in less than four years ([`fontes-normativas.md`](../tecnico/fontes-normativas.md)).

## Final Solution Proposal

**Chosen solution:** single system, with profiles. The external designer is guided through the filling in, calculates and exports the demand. The internal analyst uses the same system, with a panel to review and handle what was submitted. A single system serves both profiles.

**Rationale:** it covers both sides of the [benchmarking gap](../negocio/benchmarking.md#the-gap-no-one-combines-calculation-and-process). It calculates, validates and standardizes like the designer's tool, and lives inside the submission and review process like the utility's portal. It occupies the intersection that does not exist today: both profiles use the same flow, from filling in to review and the handling between analyst and designer.

**Assumptions made:** all depend on an answer from the client and are tied to the record of [`open questions`](questoes-em-aberto.md).

| # | Assumption | Impact if false | Question |
| :- | :--- | :--- | :--- |
| 1 | The external designer can access the same system as the internal analyst | The chosen solution. Without this, "single system" becomes two separate products and the intersection argument does not hold | 1c |
| 2 | The MVP serves both profiles, external designer and internal analyst | The review panel and the findings linked to the calculation step | 1a |
| 3 | The scope is the range above 50 kVA, where the simplification of criteria has not yet been applied | The scope. Below 50 kVA the problem has already been mitigated and the simplified project is allowed by the standard (053, items 6.27.1 and 6.27.3) | 3 |
| 4 | There is no submission system to integrate with; the MVP is standalone and submission goes through the current official channel | The integration design. If a system exists, the product becomes an extension of it, not a new tool | 9 |
| 5 | Rejections are mostly due to wrong application of the rule, not to wrong input data | **The value of the product.** Automating the calculation eliminates rule errors and does not eliminate input errors | 10 |
| 6 | The normative parameters are registered and versioned within the system, not extracted from PDF or hardcoded | Nothing external: it is a technical decision of the team, recorded in [`fontes-normativas.md`](../tecnico/fontes-normativas.md) | Not applicable |

Assumption 5 is the most dangerous and has the highest priority in the question record. Assumptions 1 and 4 are the ones that decide whether the chosen solution remains the right one.

**Cross-cutting characteristics:** the *user experience* group is not a competing proposal but an attribute of the single system: filters and quick project search, alert for forgotten fields, comments and notes area, export in multiple formats. Two of them are already part of the proposals: the alert for forgotten fields is validation before submission, and the export is the standardized result.

## Outcomes of This Stage

The concrete inputs and outputs of the system, derived from the chosen solution, are in [`../tecnico/engine-calculo.md`](../tecnico/engine-calculo.md). The success metric (question 5) and the definition of who uses the MVP (question 1) remain open in the record of [`open questions`](questoes-em-aberto.md).
