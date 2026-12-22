# Delivery 03 Plan: Sprints 2, 3 and 4

> **Deadline:** Monday, 2026-10-19. **Stories:** US03, US04, US05 and US06, two per sprint.
> The delivery requires at least 2. With all four, US07, US08 and US09 move to Delivery 04 ([`plano-entrega-04.md`](plano-entrega-04.md)).
> Full criteria in [`../cronograma-poo.md`](../cronograma-poo.md). Issues of Sprints 2 and 3 in the [Entrega 03 milestone](https://github.com/IgrPhillipe/ampere/milestone/2) ("Delivery 03"), #53 to #68.

| Sprint | Period | Focus |
| :--- | :--- | :--- |
| Sprint 2 | 20 Sep to 26 Sep | US03 and US04 |
| Sprint 3 | 27 Sep to 3 Oct | US05 and US06. Includes exam week and ends at Status Report 1 |
| Sprint 4 | 4 Oct to 18 Oct | README, screencasts and Delivery 03 adjustments. Extended because of the holidays; issues in [`plano-entrega-04.md`](plano-entrega-04.md) |

| Date | Delivery | Owner |
| :--- | :--- | :--- |
| Sat 26 Sep | Projetos 3, Sprint 2: GitHub and Google Sites updated | Sites: André |
| Sat 3 Oct | Projetos 3, Status Report 1: script and slides | Jean and Kellwen |
| Mon 19 Oct | OOP, Delivery 03 | README and screencasts: Will; code: Afonso, Gabriel, Igor and Lucas |

---

## Issue Organization

The pattern is the same as in Sprint 1: one issue per story, which works as an epic, and two tasks per story, one **Backend** and one **Frontend**. All of them are in the **Entrega 03** milestone. The new labels are `Sprint 2`, `Sprint 3`, `US03`, `US04`, `US05` and `US06`.

**There are 4 code tasks per sprint**, opened with no assignee. Each person assigns themselves when taking the task.

**Back end and front end run in parallel.** The contract of each endpoint is written in the issue itself. The front end is developed on top of MSW handlers with that contract. At integration, the handler is removed, as in Sprint 1.

The Management issues do not depend on code.

---

# Management

## `AT08-INFRA: Open the GitHub Issues for Delivery 03 [Gestão]`
`Sprint 2`, `Gestão`

Create the Entrega 03 milestone, the labels `Sprint 2`, `Sprint 3`, `US03`, `US04`, `US05` and `US06` and the issues of Sprints 2 and 3. Deadline: Saturday, 26 Sep.

## `AT09-INFRA: Status Report 1 (script and slides) [Gestão]`
`Sprint 3`, `Gestão`

Presentation on Saturday, 3 Oct. The week before is exam week. The goal is to finish on the weekend of 26 and 27 Sep.

## `AT10-INFRA: Update Google Sites with Sprint 2 [Gestão]`
`Sprint 2`, `Gestão`

Projetos 3 deliverable for Saturday, 26 Sep.

## `AT11-INFRA: Align US03 and US04 with the standards [Gestão]`
`Sprint 2`, `Gestão`

The text of the two stories was written before the normative research, the same case as `AT04-INFRA` of Sprint 1. The code follows [`engine-calculo.md`](../tecnico/engine-calculo.md). This correction does not block any task.

- [ ] US03: replace "Tabela 3, Tabela 5, Tabela 6" (Table 3, Table 5, Table 6) with Quadro 35 (DIS-NOR-053) for residential, Tabelas 6 to 18 (DIS-NOR-030) for common and commercial areas, and Quadro 33 (DIS-NOR-053) for charging
- [x] US04: the "Conversão para kVA" (Conversion to kVA) step does not exist, because each demand component is already expressed in kVA. The steps become `Drf`, `Ds`, `Dc`, `Dve` and the final `Ded` with the minimum by voltage

## `AT12-INFRA: "Delivery 03" section in the README with the POST-ITs [Gestão]`
`Sprint 4`, `Gestão`

- [ ] US03, US04, US05 and US06 POST-ITs in the "Delivery 03" section
- [ ] GitHub Issues screenshot
- [x] Deliveries table: mark Delivery 02 as "Completed"

## `AT13-INFRA: Screencast of the system running [Gestão]`
`Sprint 4`, `Gestão`

Video on YouTube, with audio or captions. Script:
1. As designer, add a group, see its pending item block "Calcular demanda" (Calculate Demand) and resolve it through the panel (US03).
2. Fix the group and open the step-by-step calculation (US04).
3. Generate the memorial, attach the documents and submit for review (US05).
4. As analyst, open the queue, filter "Vencendo prazo" (Nearing Deadline) and click "Analisar" (Review) (US06).

## `AT14-INFRA: Code walkthrough screencast [Gestão]`
`Sprint 4`, `Gestão`

Video on YouTube explaining the code. The focus is the `ConsumerUnitGroup` hierarchy, with `validate()` and `demand()` overridden in each group type, and the calculation engine adding up the groups with no `if` by type. It also covers the SLA status calculated from the submission date, in US06.

---

# US03: Real-Time Registration and Validation of Consumer Units

`Sprint 2`, `US03`

## Description

Interface for grouping loads by type, with real-time validation to catch normative errors before submission.

## User Story

**As an** external designer,
**I want** to register the consumer units grouped by type and receive instant technical validations,
**So that** I can fix inconsistencies before the formal submission.

## Conversation

The designer adds groups of UCs (consumer units) of three types: apartments, common areas or commercial loads, and electric vehicle charging. Each group receives a status: "Validado" (Validated), "Revisar" (Needs Checking) or "Falta dado" (Missing Data). Critical pending items lock the calculation, for example a motor above 5 CV with no starting data, or charging with no indication of load management.

## Acceptance Criteria (BDD)

**Scenario 1 (Positive): Groups registered with no inconsistencies**
- **Given** that the designer is on the "Unidades consumidoras" (Consumer Units) step
- **When** they register the groups with all loads and factors compliant
- **Then** the table shows the "Validado" status on each UC group
- **And** the "Calcular demanda" button becomes enabled

**Scenario 2 (Negative): A pending item blocks the calculation**
- **Given** that the designer has groups with pending data
- **When** they view the validation panel
- **Then** the groups receive the "Revisar" or "Falta dado" status
- **And** "Calcular demanda" stays disabled until the correction through the "Corrigir agora" (Fix Now) or "Informar dado" (Provide Data) shortcuts

## Scope cut

- **No `.xlsx` import.** Scenario 1 is now met by manual registration; the adjustment to the story text is in #68.
- **Adding a group is the H3a row**, inside the table: name, use type, quantity and load. The data specific to each type (usable floor area, loads, power per point, load management) is in a `Sheet`, which does not exist in the prototype. The group name and the panel shortcuts open this `Sheet`.
- **Title block and FATOR (factor) column as in the prototype, with a placeholder:** the responsible technical professional shows a dash until the ART of US05, and FATOR shows "AUTO" until the US04 calculation.
- **The validation rules live only in the back end.** The front end queries the status and does not repeat the rules in Zod.
- **Only one tower.** Tower grouping (Annex I, item 9) is left out.

## Relation to the OOP Requirement

The groups form a new hierarchy: `ConsumerUnitGroup` → `ResidentialGroup` / `LoadGroup` / `EvChargingGroup`. Each type overrides `validate()` with its own rules. In US04 the same hierarchy gains `demand()`.

## Tasks

- [ ] Back end of the consumer unit groups
- [ ] "Unidades consumidoras" screen

## Prototype (Hi-Fi)

| Screen | What for |
| :--- | :--- |
| [H3: Consumer units](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2044-2) | group table, status and validation panel |
| [H3a: Add group](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2152-2) | the add row inside the table |

---

## `AT01-US03: Back end of the consumer unit groups [Backend]`
`Sprint 2`, `US03`, `Backend`

The group domain and the validation.

### Steps

- [x] Abstract class `ConsumerUnitGroup`, N-1 relationship with `Project`, mapped with `@Inheritance`
- [x] Subclasses `ResidentialGroup`, `LoadGroup` (with items per demand component, from a to i, from 030) and `EvChargingGroup`, with the fields of sections 3 to 5 of [`engine-calculo.md`](../tecnico/engine-calculo.md)
- [x] `validate()` overridden in each subclass, returning the status `VALIDATED`, `REVIEW` or `MISSING_DATA` and the messages; the rules of each demand component are in the body of the `LoadCategory` constant
- [x] CRUD on `/api/projects/{id}/groups`; an incomplete group is saved and comes back with the pending item
- [x] `GET /api/projects/{id}/groups/validation`, with `canCalculate`, pending items and step totals
- [x] Seed with the five H3 groups in the draft project
- [x] Domain, controller and integration tests

### Relevance Beyond the Story

**This task introduces the second class hierarchy of the project.** The rule "each group type has its own validation" becomes dispatch by type, not a chain of `if`.

### Notes

- **The groups are in their own table, with no new column in `project`.** Without Flyway, a new `NOT NULL` column on a table with data breaks the environment (pending items 16 and 23)
- Validation messages in Portuguese, because they are screen text

Part of US03

---

## `AT02-US03: "Unidades consumidoras" screen [Frontend]`
`Sprint 2`, `US03`, `Frontend`

Step 2 of the project, from the service to the interface.

### Steps

- [x] `consumer-units` service with endpoints, requests, query-keys, Zod schema and hooks, integrated directly with the API (no MSW mocks)
- [x] Title block, step index (extracted into `ProjectStepper`) and group table as in H3, with the status in mono uppercase
- [x] "Adicionar grupo" (Add Group) row of H3a inside the table, with the footer switching to the "Cancelar" (Cancel) and "Salvar grupo" (Save Group) buttons
- [x] Green validation panel, with the "Corrigir agora" and "Informar dado" shortcuts opening the group `Sheet` at the field of the pending item
- [x] "Calcular demanda" disabled while `canCalculate` is false
- [x] The "Avançar" (Next) button of the "Novo Projeto" (New Project) screen now leads to this screen

### Notes

- The validation status comes from the back end, after each change. The front end does not repeat the rules

Part of US03

---

# US04: Step-by-Step Check of the Demand Calculation

`Sprint 2`, `US04`

## Description

Detailed demand calculation record, with the formulas, the normative criteria applied and the general electrical sizing.

## User Story

**As an** external designer,
**I want** to view the demand calculation record in step-by-step detail with the normative rule used,
**So that** I can audit the sizing and defend it technically.

## Conversation

The calculation appears in steps: `Drf` (residential), `Ds` (common areas), `Dc` (commercial), `Dve` (charging) and the final `Ded` with the minimum by voltage. Each step shows the formula and the standard item. Beside it is the traceability panel: total demand, current, service entrance standard, circuit breaker and service drop cross-section.

## Acceptance Criteria (BDD)

**Scenario 1 (Positive): Complete view of the calculation record**
- **Given** that all UCs were validated in the previous step
- **When** the designer opens the "Cálculo de demanda" (Demand Calculation) step
- **Then** the system displays the total demand in kVA and the steps expanded with their formulas
- **And** enables the "Gerar memorial" (Generate Memorial) button

**Scenario 2 (Navigation): Go back to adjust without losing data**
- **Given** that the designer is checking the calculation
- **When** they click "Voltar" (Back)
- **Then** the system returns to step 2 with the data filled in

## Scope cut

- **The normative tables are registered in an admin area**, "Normas e tabelas" (Standards and Tables), restricted to the `admin` role. Whoever types a table does not publish it, and a published table is not edited. In development, the seed publishes the tables that the calculation reads (pending item 31).
- **Traceability panel with the fields of the methodology**: calculated demand, minimum by voltage, voltage, current, service entrance standard, main breaker and service drop. H4 showed active demand in kW and power factor, which the methodology does not have.
- **From H4, the "Composição das cargas" (Load Composition) bar and the "Verificação automática concluída" (Automatic Verification Completed) notice stay**, with the five normative checks of each calculation.
- **`Fr` only at the value recommended** by Quadro 37. A factor above the recommended one, with justification, is left out.
- **"Gerar memorial" is enabled, but has no action.** Generating the memorial is US05.

## Relation to the OOP Requirement

The engine goes through the groups and calls `demand()` without knowing which type each one is. Each `ConsumerUnitGroup` subclass knows which standard and which table to use.

## Tasks

- [x] Back end of the calculation engine
- [x] "Cálculo de demanda" screen
- [x] "Normas e tabelas" screen

## Prototype (Hi-Fi)

| Screen | What for |
| :--- | :--- |
| [H4: Demand calculation](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2032-2) | the steps, the formulas and the traceability panel |

---

## `AT01-US04: Back end of the calculation engine [Backend]`
`Sprint 2`, `US04`, `Backend`

The normative tables, the calculation and the record of each run.

### Steps

- [x] Parametric table entity with standard, revision, table identification, item and page
- [x] Admin area at `/api/admin/normative-tables`, `admin` only, with publication checked by another person
- [x] Seed of Quadros 33, 35, 36 and 37 and of Tabelas 1 and 2 of DIS-NOR-053, and of Tabelas 6 to 19 and 22 of DIS-NOR-030
- [x] `demand()` overridden in each `ConsumerUnitGroup` subclass
- [x] `Fc` calculated over the total number of apartments in the building, not per group
- [x] Calculated `Ded`, minimum `Ded` by voltage, final `Ded` and category (circuit breaker and service drop)
- [x] `POST /api/projects/{id}/calculation` persists a `Calculation` with the traceability fields of [`engine-calculo.md`](../tecnico/engine-calculo.md). Returns 422 if any group is not validated
- [x] `GET` of the last calculation, with the steps, the formulas and the normative reference of each line
- [ ] The five solved examples of Annex I as regression tests: Examples 1 and 2 pass; 3 to 5 are in pending item 32

### Relevance Beyond the Story

**A table value typed wrong still looks plausible.** The five examples of Annex I detect this kind of error. The task is only done with all five passing.

### Notes

- **Only point of contact with US03:** `demand()` lives in the `ConsumerUnitGroup` subclasses. The person responsible for `AT01-US03` first publishes the class skeleton (fields and signatures), in a small PR on the first day. Until then, this task starts with the table seed, which has no dependencies
- Each seed value is checked against the PDF by a second person, using the page printed in the footer of the standard

Part of US04

---

## `AT02-US04: "Cálculo de demanda" screen [Frontend]`
`Sprint 2`, `US04`, `Frontend`

Step 3 of the project, from the service to the interface.

### Steps

- [x] `calculation` service with hooks, integrated directly with the API (no MSW mocks)
- [x] Expanded steps, each with the formula and the normative reference
- [x] Traceability panel with total demand, current, service entrance standard, circuit breaker and service drop
- [x] "Voltar" returns to step 2 without losing data
- [x] "Gerar memorial" enabled, with no action
- [x] "UCs" and "Demanda" (Demand) columns back in the project listing (pending item 24)
- [x] "Normas e tabelas" screen for `admin`, in place of the disabled header item

Part of US04

---

# US05: Memorial Generation and Project Submission

`Sprint 3`, `US05`

## Description

Generation of the descriptive memorial in the Neoenergia format, with a document checklist before submission.

## User Story

**As an** external designer,
**I want** to generate the standardized descriptive memorial in the Neoenergia format and validate the document checklist,
**So that** the submission happens with no risk of rejection for incomplete documentation.

## Conversation

The "Memorial e envio" (Memorial and Submission) step shows the preview of the memorial as a PDF, with download. The "Checagem antes do envio" (Check Before Submission) section requires three attachments: ART (technical responsibility record), single-line diagram and site plan. The submit button is only released with a complete checklist.

## Acceptance Criteria (BDD)

**Scenario 1 (Positive): Submission completed with a complete checklist**
- **Given** that the memorial was generated and all required documents are attached
- **When** the designer clicks "Enviar para análise" (Submit for Review)
- **Then** the project is submitted to the utility's queue
- **And** the status changes to "Em análise" (Under Review) on the home screen

**Scenario 2 (Negative): Submission prevented by a missing required document**
- **Given** that the "Diagrama unifilar (PDF)" (Single-line diagram) has not been attached yet
- **When** the designer views the check before submission
- **Then** the item displays the warning with the "Anexar" (Attach) button
- **And** "Enviar para análise" remains disabled

## Scope cut

- **Only the PDF export.** The spreadsheet export is left out, because it does not appear in any scenario.
- **Only the three attachments of the story.** The service entrance drawing and the grounding statement (above 1 MVA) are left out.
- **Files stored in the database or on local disk.** External storage is left for when there is a deploy.

## Tasks

- [ ] Back end of the memorial and the submission
- [ ] "Memorial e envio" screen

## Prototype (Hi-Fi)

| Screen | What for |
| :--- | :--- |
| [H5: Memorial](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2045-2) | preview, download and checklist |
| [H5b: Submission complete](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2147-2) | the submission confirmation |

---

## `AT01-US05: Back end of the memorial and the submission [Backend]`
`Sprint 3`, `US05`, `Backend`

The PDF generation, the attachments and the submission.

### Steps

- [ ] `GET /api/projects/{id}/memorial` generates the PDF with identification, UCs, calculation record, expected demand and the revisions of the applied standards
- [ ] `ProjectDocument` entity with the type (ART, single-line diagram, site plan), N-1 relationship with `Project`
- [ ] `POST` and `DELETE` on `/api/projects/{id}/documents`, accepting only PDF
- [ ] `GET /api/projects/{id}/submission` returns the checklist and `canSubmit`
- [ ] `POST /api/projects/{id}/submit` changes the status to `UNDER_REVIEW` and writes `submittedAt`. Returns 422 if a document is missing
- [ ] Tests of the submission block

### Notes

- The memorial reads the last US04 calculation. Until US04 is integrated, the PDF is built on a calculation from the seed
- `submittedAt` is also used by US06, in the SLA. It is a **nullable** column in `project`, because a draft project has no submission date (and because of pending items 16 and 23)

Part of US05

---

## `AT02-US05: "Memorial e envio" screen [Frontend]`
`Sprint 3`, `US05`, `Frontend`

Step 4 of the project, from the service to the interface.

### Steps

- [ ] `submission` service with hooks and MSW handlers following the `AT01-US05` contract
- [ ] Preview of the memorial as a PDF, with a download button
- [ ] "Checagem antes do envio" checklist: a pending item shows the warning and the "Anexar" button
- [ ] Upload of the three documents, accepting only PDF
- [ ] "Enviar para análise" disabled while `canSubmit` is false
- [ ] Submission complete screen, returning to the listing with the "Em análise" status
- [ ] The "Gerar memorial" of the calculation screen now leads to this screen

Part of US05

---

# US06: Prioritized Technical Review Queue

`Sprint 3`, `US06`

## Description

Analyst triage dashboard, with indicators, sorting by deadline and the warnings raised by pre-validation.

## User Story

**As a** Neoenergia analyst,
**I want** to view the project queue ordered by due date and pre-validated by the system,
**So that** I can prioritize critical cases and focus the review on human technical judgment.

## Conversation

The indicators are at the top: total in the queue, nearing the deadline, reviewed today and rejection rate this month. The table is sorted by deadline urgency (overdue, due today, days remaining) and shows a badge with the number of pre-validation warnings.

## Acceptance Criteria (BDD)

**Scenario 1 (Positive): Filter projects with a critical deadline**
- **Given** that the analyst is on the "Fila de análise" (Review Queue)
- **When** they click the "Vencendo prazo" filter
- **Then** the listing displays only the projects that are due today or overdue
- **And** displays the automatic warnings raised by the system

**Scenario 2 (Access): Start reviewing a project**
- **Given** that the analyst selects a project from the queue
- **When** they click "Analisar"
- **Then** they are redirected to the project review screen (US07)

## Scope cut

- **The deadline is 30 calendar days from submission**, according to [`processo-submissao.md`](../negocio/processo-submissao.md). Suspension of the deadline for lack of information is left out.
- **The analyst is the `ADMIN` role** of the development users, until Q1c defines the real roles (pending item 13).
- **"Analisar" leads to an empty route.** The review screen is US07, of Delivery 04.

## Tasks

- [ ] Back end of the review queue
- [ ] "Fila de análise" screen

## Prototype (Hi-Fi)

| Screen | What for |
| :--- | :--- |
| [H6: Review queue](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2082-2) | indicators, filters, sorting and badges |

---

## `AT01-US06: Back end of the review queue [Backend]`
`Sprint 3`, `US06`, `Backend`

The analyst listing, with the indicators and the deadline.

### Steps

- [ ] `GET /api/review-queue` lists the `UNDER_REVIEW` projects, sorted by deadline, with the "Vencendo prazo" filter and pagination
- [ ] Deadline and status (overdue, due today, days remaining) calculated from `submittedAt`, not persisted
- [ ] Number of warnings per project, coming from the `validationWarnings` of the US04 calculation
- [ ] Indicators: total in the queue, nearing the deadline, reviewed today and rejection rate this month
- [ ] Endpoint restricted to the `ADMIN` role
- [ ] Seed of projects under review with varied submission dates: overdue, due today and on time

### Notes

- This task does not wait for US05: the queue projects come from the seed. If the `submittedAt` column does not exist yet, the first task that needs it creates it (nullable), and the other reuses it
- Without a seed with varied dates, the "Vencendo prazo" filter displays no results in the screencast

Part of US06

---

## `AT02-US06: "Fila de análise" screen [Frontend]`
`Sprint 3`, `US06`, `Frontend`

The analyst's home screen, from the service to the interface.

### Steps

- [ ] `review-queue` service with hooks and MSW handlers following the `AT01-US06` contract
- [ ] Indicator cards at the top
- [ ] Table sorted by deadline, with a status badge and a warnings badge
- [ ] "Vencendo prazo" filter in the URL via nuqs
- [ ] "Analisar" button leading to the project review route
- [ ] After login, the analyst is taken to the queue and the designer to "Meus projetos" (My Projects)

Part of US06
