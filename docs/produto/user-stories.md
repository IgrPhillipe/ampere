# User Stories Document

> **Electrical Project Management and Review System**  
> Detailed specification of requirements, business rules and acceptance criteria (BDD) for the flow of submission, normative calculation and technical audit.

---

## Table of Contents

1. [Overview and Traceability Matrix](#overview-and-traceability-matrix)
2. [US01: Project and Status Tracking](#us01-project-and-status-tracking)
3. [US02: Initial Setup of Building Parameters](#us02-initial-setup-of-building-parameters)
4. [US03: Real-Time Registration and Validation of Consumer Units](#us03-real-time-registration-and-validation-of-consumer-units)
5. [US04: Step-by-Step Check of the Demand Calculation](#us04-step-by-step-check-of-the-demand-calculation)
6. [US05: Memorial Generation and Project Submission](#us05-memorial-generation-and-project-submission)
7. [US06: Prioritized Technical Review Queue](#us06-prioritized-technical-review-queue)
8. [US07: Calculation Record Audit and Specific Findings](#us07-calculation-record-audit-and-specific-findings)
9. [US08: Protocol Timeline and History](#us08-protocol-timeline-and-history)
10. [US09: Fixing Findings and Versioned Resubmission](#us09-fixing-findings-and-versioned-resubmission)
11. [US10: Designer Registration and Profile](#us10-designer-registration-and-profile)
12. [US11: User Management](#us11-user-management)
13. [US12: Project Details and Processing History](#us12-project-details-and-processing-history)
14. [US13: Frozen Version of the Submission](#us13-frozen-version-of-the-submission)
15. [US14: In-App Notifications](#us14-in-app-notifications)
16. [US15: Review Deadlines and Approval Validity](#us15-review-deadlines-and-approval-validity)
17. [US16: Designer Dashboard](#us16-designer-dashboard)
18. [US17: Analyst Dashboard](#us17-analyst-dashboard)
19. [US18: Listing Filters and Sorting](#us18-listing-filters-and-sorting)
20. [US19: Spreadsheet Export](#us19-spreadsheet-export)
21. [US20: Draft Project Deletion](#us20-draft-project-deletion)
22. [US23: Review Queue Distribution](#us23-review-queue-distribution)
23. [US24: Administrator Dashboard](#us24-administrator-dashboard)

---

## Overview and Traceability Matrix

| ID | Story Title | Persona / Role | Priority | Sprint |
| :--- | :--- | :--- | :---: | :---: |
| **US01** | [Project and Status Tracking](#us01-project-and-status-tracking) | External Designer | `High` | `Sprint 1` |
| **US02** | [Initial Setup of Building Parameters](#us02-initial-setup-of-building-parameters) | External Designer | `High` | `Sprint 1` |
| **US03** | [Real-Time Registration and Validation of Consumer Units](#us03-real-time-registration-and-validation-of-consumer-units) | External Designer | `High` | `Sprint 2` |
| **US04** | [Step-by-Step Check of the Demand Calculation](#us04-step-by-step-check-of-the-demand-calculation) | External Designer | `High` | `Sprint 2` |
| **US05** | [Memorial Generation and Project Submission](#us05-memorial-generation-and-project-submission) | External Designer | `High` | `Sprint 3` |
| **US06** | [Prioritized Technical Review Queue](#us06-prioritized-technical-review-queue) | Utility Analyst | `High` | `Sprint 3` |
| **US07** | [Calculation Record Audit and Specific Findings](#us07-calculation-record-audit-and-specific-findings) | Utility Analyst | `High` | `Sprint 4` |
| **US08** | [Protocol Timeline and History](#us08-protocol-timeline-and-history) | Utility Analyst | `Medium` | `Sprint 6` |
| **US09** | [Fixing Findings and Versioned Resubmission](#us09-fixing-findings-and-versioned-resubmission) | External Designer | `High` | `Sprint 5` |
| **US10** | [Designer Registration and Profile](#us10-designer-registration-and-profile) | External Designer | `Medium` | `Sprint 6` |
| **US11** | [User Management](#us11-user-management) | Neoenergia Administrator | `Medium` | `Sprint 6` |
| **US12** | [Project Details and Processing History](#us12-project-details-and-processing-history) | External Designer | `High` | `Sprint 6` |
| **US13** | [Frozen Version of the Submission](#us13-frozen-version-of-the-submission) | Utility Analyst | `Medium` | `Sprint 8` |
| **US14** | [In-App Notifications](#us14-in-app-notifications) | Designer and Analyst | `Medium` | `Sprint 8` |
| **US15** | [Review Deadlines and Approval Validity](#us15-review-deadlines-and-approval-validity) | Utility Analyst | `Medium` | `Sprint 9` |
| **US16** | [Designer Dashboard](#us16-designer-dashboard) | External Designer | `Medium` | `Sprint 7` |
| **US17** | [Analyst Dashboard](#us17-analyst-dashboard) | Utility Analyst | `Medium` | `Sprint 9` |
| **US18** | [Listing Filters and Sorting](#us18-listing-filters-and-sorting) | Designer and Analyst | `High` | `Sprint 5` |
| **US19** | [Spreadsheet Export](#us19-spreadsheet-export) | Designer and Analyst | `Low` | `Sprint 9` |
| **US20** | [Draft Project Deletion](#us20-draft-project-deletion) | External Designer | `Medium` | `Sprint 4` |
| **US23** | [Review Queue Distribution](#us23-review-queue-distribution) | Neoenergia Administrator | `Medium` | `Sprint 8` |
| **US24** | [Administrator Dashboard](#us24-administrator-dashboard) | Neoenergia Administrator | `Medium` | `Sprint 9` |

---

## US01: Project and Status Tracking

`US01` `Priority: High` `Sprint 1`

### Description
Centralized management dashboard to track, filter and consult the processing status of the submitted electrical projects.

### User Story
> **As an** external designer,  
> **I want** to track all my projects and the status of each one in a central dashboard,  
> **So that** I know which ones require action without relying on email or phone.

### Conversation (Business Rules and Interface)
The listing must show:
- Project name
- Address
- Number of UCs (consumer units)
- Calculated demand
- Status
- Date of the last update

The top bar must have filters by status (**"Todos"** (all), **"Rascunho"** (draft), **"Aguardando envio"** (awaiting submission), **"Em análise"** (under review), **"Reprovado"** (rejected) and **"Aprovado"** (approved)) showing the numeric count of each state. Rejected projects must have the direct shortcut `"Ver apontamentos"` (view findings).

### Confirmation (Acceptance Criteria - BDD)

#### Scenario 1 (Positive): View Projects with Rejection Findings
- **Given** the designer is authenticated on the "Meus Projetos" (my projects) screen
- **When** they click the "Reprovado" filter
- **Then** the system shows only the rejected projects
- **And** presents the number of pending items of each one with the "Ver apontamentos" link.

#### Scenario 2 (Negative): Search for a Nonexistent Project
- **Given** the designer is on the "Meus Projetos" screen
- **When** they type a nonexistent name or protocol in the search field
- **Then** the table returns no records and shows the message *"Nenhum projeto encontrado para os critérios informados"* (no project matches the criteria).

### Implementation Checklist
- [ ] Filter projects by status showing the numeric counters of each status
- [ ] Show the "Ver apontamentos" shortcut to redirect rejected projects

---

## US02: Initial Setup of Building Parameters

`US02` `Priority: High` `Sprint 1`

### Description
Form for technical parameterization and building identification, for the automated selection and application of the utility's standards in force.

### User Story
> **As an** external designer,  
> **I want** to enter the building parameters only once,  
> **So that** the system itself automatically determines the standard and the tables applied to the calculation, eliminating differences in interpretation.

### Conversation (Business Rules and Interface)
The form collects:
- **Identification:** name, CEP (postal code), UF (state), municipality and address
- **Technical parameters:** building type, floors, voltage, connection type and service entrance standard

The CEP is looked up in ViaCEP and fills in UF, municipality and street with neighborhood; the designer completes the number. The municipality comes from the IBGE list stored in the system, with search. Only addresses in the area served by Neoenergia Pernambuco are accepted: the 185 municipalities of Pernambuco and Pedras de Fogo (PB). The CEP must be within the range of the chosen UF. If the CEP is not found or ViaCEP is down, the designer chooses UF and municipality by hand.

The system blocks manual selection of the standard and automatically assigns the applicable standards from the parameters entered. The method is split between two Neoenergia Pernambuco standards, revised independently. The project records both revisions applied:

- **DIS-NOR-053 REV 06**: structure of the calculation and the usable floor area method. The building type defines the method through items 6.22 to 6.25.
- **DIS-NOR-030 REV 07**: installed load method, item 6.27.

The connection type is single-phase or three-phase: in Pernambuco and in the served area of Paraíba, two-phase connection is not used (validated with the client on 29 Oct).

The system does not import spreadsheets: the data is entered in the form itself.

> Details of the method and the tables in [`../tecnico/fontes-normativas.md`](../tecnico/fontes-normativas.md) and [`../tecnico/engine-calculo.md`](../tecnico/engine-calculo.md).

### Confirmation (Acceptance Criteria - BDD)

#### Scenario 1 (Positive): Automatic Selection of the Governing Standard
- **Given** the designer is on the "Dados da edificação" (building data) step
- **When** they fill in the technical parameters selecting type "Residencial multifamiliar" (multi-family residential), voltage "380/220 V" and service entrance standard "Coletivo" (collective)
- **Then** the system defines and automatically shows the field "Norma aplicável: DIS-NOR-053 REV 06 e DIS-NOR-030 REV 07" (applicable standard: DIS-NOR-053 REV 06 and DIS-NOR-030 REV 07)
- **And** enables the "Avançar" (next) button.

#### Scenario 2 (Negative): Progress Blocked by Unfilled Required Fields
- **Given** the designer has started a new project
- **When** they try to move on without entering the "Tipo de edificação" (building type) or "Padrão de entrada" (service entrance standard)
- **Then** moving to step 2 is blocked
- **And** the empty required fields are highlighted with validation messages.

### Implementation Checklist
- [ ] Define the applicable standard automatically from the technical parameters
- [ ] Block progress if there are unfilled required fields
- [ ] Fill in the address from the CEP and refuse an address outside the served area

---

## US03: Real-Time Registration and Validation of Consumer Units

`US03` `Priority: High` `Sprint 2`

### Description
Interface for grouping loads by type, with an asynchronous validation engine to catch normative errors early.

### User Story
> **As an** external designer,  
> **I want** to register the consumer units grouped by type and receive instant technical validations,  
> **So that** I can fix inconsistencies before the formal submission.

### Conversation (Business Rules and Interface)
Allows adding grouped UCs (apartments, common areas, electric vehicle charging), entered in the system itself, without importing a spreadsheet. The system applies the respective normative table to each group (Tabela 3, Tabela 5, Tabela 6) and shows a real-time validation panel, blocking progress and flagging critical pending items (e.g., motors above 5 CV without a starting factor or with no indication of vehicle load management).

When a new group is saved, the system opens the group for the designer to enter the loads.

**Apartments** (validated with the client on 29 Oct):
- Each apartment group has its own connection, single-phase or three-phase. A building can have both types, and a block can have apartments with different usable floor areas, one group for each
- A single-phase apartment reports the total installed load. A three-phase apartment details the loads by type, like the common area
- The system calculates the individual demand of each apartment by the installed load method (DIS-NOR-053, item 6.22.3) and refuses as low voltage a unit above 75 kW

### Confirmation (Acceptance Criteria - BDD)

#### Scenario 1 (Positive): Registration of UC Groups with No Inconsistencies
- **Given** the designer is on the "Unidades consumidoras" (consumer units) step
- **When** they add the UC groups with all loads and factors compliant
- **Then** each group in the table receives the status "Validado" (validated)
- **And** the "Calcular demanda" (calculate demand) button becomes active to proceed.

#### Scenario 2 (Negative): Technical Inconsistency or Pending Item Blocks the Calculation
- **Given** the designer has groups with data pending technical validation or power confirmation
- **When** they view the real-time validation panel
- **Then** the groups receive the status "Revisar" (review) or "Falta dado" (missing data)
- **And** the "Calcular demanda" button stays disabled until they are settled through the action shortcuts ("Corrigir agora" (fix now) or "Informar dado" (enter data)).

### Implementation Checklist
- [ ] Validate technical and normative rules in real time while the form is filled in
- [ ] Block the demand calculation while there are groups with a pending item ("Falta dado")

---

## US04: Step-by-Step Check of the Demand Calculation

`US04` `Priority: High` `Sprint 2`

### Description
Transparent breakdown of the demand calculation record, showing formulas, the normative criteria applied and the overall electrical sizing.

### User Story
> **As an** external designer,  
> **I want** to view the demand calculation record in step-by-step detail with the normative rule used,  
> **So that** I can audit the sizing and defend it technically.

### Conversation (Business Rules and Interface)
The screen divides the calculation into 6 visible steps, in the notation of Annex I of DIS-NOR-053. Each demand component is expressed in kVA, with the power factor defined by DIS-NOR-030. There is no conversion step:
1. `Drf`: demand of the residential units (Quadros 35, 36 and 37)
2. `Ds`: demand of the common areas (DIS-NOR-030, item 6.27)
3. `Dc`: demand of the commercial loads (DIS-NOR-030, item 6.27)
4. `Dve`: demand of electric vehicle charging (Quadro 33)
5. `Ded`: total building demand, with the minimum by voltage (Tabelas 1 and 2)
6. `Dind`: individual demand of the apartments (DIS-NOR-053, item 6.22.3), outside the `Ded` sum. Shows the highest three-phase demand in kVA; with only single-phase apartments, the category comes from the installed load (DIS-NOR-030, item 6.28.1)

Beside it, it shows the technical traceability panel with:
- Calculated demand (kVA)
- Minimum by voltage (kVA)
- Supply voltage
- Design current (A)
- Service entrance standard
- Main breaker (circuit breaker)
- Service drop cross-section

**Standard revision:** the protocol uses the table revisions in force on the date of the first submission, even if a table is updated while it is being processed; resubmission recalculates with the same revisions. In a draft, a new revision leaves the calculation outdated, with a notice of which table changed (validated with the client on 29 Oct).

### Confirmation (Acceptance Criteria - BDD)

#### Scenario 1 (Positive): Full View of the Calculation Record
- **Given** all UCs were validated in the previous step
- **When** the designer opens the "Cálculo de demanda" (demand calculation) step
- **Then** the system shows the consolidated panel with the Total Demand in kVA (e.g., 165.0 kVA) and the 6 steps open with their respective formulas
- **And** enables the "Gerar memorial" (generate memorial) button.

#### Scenario 2 (Positive/Navigation): Go Back to Adjust without Losing Data
- **Given** the designer is checking the calculation at step 3
- **When** they click the "Voltar" (back) button to change the number of UCs
- **Then** the system returns to step 2 keeping the previously filled data for editing.

### Implementation Checklist
- [x] Show the calculation record opened in 6 steps with formulas and normative references
- [x] Present electrical traceability data (demand, circuit breaker and service drop)

---

## US05: Memorial Generation and Project Submission

`US05` `Priority: High` `Sprint 3`

### Description
Automated generation of the standardized descriptive memorial in the utility's format, along with a pre-submission document compliance checklist on the combined Memorial and Submission step.

### User Story
> **As an** external designer,  
> **I want** to generate the standardized descriptive memorial in the Neoenergia format and validate the document checklist,  
> **So that** the submission happens with no risk of rejection for incomplete documentation.

### Conversation (Business Rules and Interface)
The system compiles and presents the PDF preview of the descriptive memorial on the combined Memorial and Submission step, with a PDF download option. The spreadsheet export is in [US19](#us19-spreadsheet-export).  
It shows the section **"Checagem antes do envio"** (check before submission), requiring confirmation of the data, UCs, calculation and the mandatory attachment of the technical files:
- ART (Anotação de Responsabilidade Técnica, the technical responsibility record)
- Single-line diagram
- Site location plan

It enables the submission button after validation to complete the project protocol.

### Confirmation (Acceptance Criteria - BDD)

#### Scenario 1 (Positive): Submission Completed with a Full Checklist
- **Given** the memorial was generated and all checklist items (including ART, single-line diagram and plan) are checked/attached
- **When** the designer clicks "Enviar para análise" (submit for review)
- **Then** the project is submitted to the utility's queue
- **And** the project status changes to "Em análise" on the home screen.

#### Scenario 2 (Negative): Submission Prevented by a Missing Mandatory Technical Document
- **Given** the designer is on the "Memorial e envio" (memorial and submission) step and the "Diagrama unifilar (PDF)" (single-line diagram) has not been attached yet
- **When** they view the check list before submission
- **Then** the item shows the alert icon with the "anexar" (attach) button
- **And** the "Enviar para análise" button stays disabled.

### Implementation Checklist
- [ ] Generate a preview of the descriptive memorial as a standardized PDF
- [ ] Block project submission until all mandatory documents are attached

---

## US06: Prioritized Technical Review Queue

`US06` `Priority: High` `Sprint 3`

### Description
Technical triage dashboard with productivity metrics, sorting by SLA and flagging of the alerts raised by the pre-validation engine.

### User Story
> **As a** Neoenergia analyst,  
> **I want** to view the project queue ordered by due date and pre-validated by the system,  
> **So that** I can prioritize critical cases and focus the review on human technical judgment.

### Conversation (Business Rules and Interface)
The screen shows consolidated indicators at the top:
- Total projects in the queue
- Nearing the deadline
- Reviewed today
- Rejection rate in the month

The table lists the projects ordered by the urgency of the service deadline (e.g., due today, overdue, days remaining) and shows badges with the number of normative alerts previously identified by the system.

The analyst's queue shows only the projects the manager assigned to them, and the indicators count only those projects. The manager sees the whole queue ([US23](#us23-review-queue-distribution)).

### Confirmation (Acceptance Criteria - BDD)

#### Scenario 1 (Positive): Filter Priority Projects with a Critical Deadline
- **Given** the analyst is authenticated on the "Fila de análise" (review queue)
- **When** they click the "Vencendo prazo" (nearing deadline) filter
- **Then** the listing shows only projects with urgent SLA status ("vence hoje" (due today) or "atrasado" (overdue))
- **And** shows the indication of automatic alerts raised by the system.

#### Scenario 2 (Positive/Access): Start Reviewing a Project from the Queue
- **Given** the analyst selects the project with protocol "2026-0481"
- **When** they click the "Analisar" (review) button
- **Then** they are redirected to the project's checking and findings workspace ([US07](#us07-calculation-record-audit-and-specific-findings)).

### Implementation Checklist
- [ ] Sort the review queue by urgency of the service deadline
- [ ] Show badges with the number of alerts raised by the system's pre-validation

---

## US07: Calculation Record Audit and Specific Findings

`US07` `Priority: High` `Sprint 4`

### Description
Normative audit workspace for the calculation record, with a tool for granular findings linked directly to the project steps.

### User Story
> **As a** Neoenergia analyst,  
> **I want** to check the pre-validated calculation record and register findings linked directly to the step with the error,  
> **So that** the designer fixes only the divergent item without having to redo everything.

### Conversation (Business Rules and Interface)
The analyst views the submitted data and, in "Visão Geral" (overview), the submission checks: checklist, pending items of the units and alerts from the automatic verification. In "Unidades" (units), in place of the designer's validation panel, one line summarizes the pending items the submitted project still has.  
It is possible to:
- Approve the project directly
- Open findings categorized as **"Bloqueante"** (blocking) or **"Ajuste"** (adjustment), necessarily linked to a step (e.g., "Cargas especiais" (special loads), "Documentos" (documents)).

On rejection, the system notifies the designer inside the system itself ([US14](#us14-in-app-notifications)) and directs them to the step pointed out on their dashboard.

**Finding rules:**
- The project is assigned to the analyst by the manager ([US23](#us23-review-queue-distribution)). "Analisar" appears only for the responsible analyst. Another analyst cannot access the project; the manager sees it read-only, with "Em análise por" (under review by) and the name of the responsible analyst.
- The finding is created from a shortcut or from the column form. The shortcuts fill in the form: "Virar Apontamento" (turn into finding), on an alert from the automatic verification, brings the step and the item of the standard; the group open in "Unidades" brings the group; "Apontar Documento" (flag document), in "Documentos", brings the document type. The form stays collapsed behind "Novo Apontamento" (new finding), starts in the open section, and changing the section clears the chosen group, demand component or document.
- Each finding records the severity (**"Bloqueante"** or **"Ajuste"**), the step ("Dados da edificação", "Unidades consumidoras" with the group, "Cálculo" (calculation) with the demand component, or "Documentos" with the type), the description, the item of the standard when there is one, the author and the date.
- Until the decision, findings stay as drafts and can be edited or deleted by the analyst.
- "Aprovar Projeto" (approve project) is only enabled with no open blocking finding. "Reprovar com Apontamentos" (reject with findings) requires at least one finding. Both decisions ask for confirmation and record the written opinion.
- An adjustment does not stop progress: the project can be approved with pending adjustments, which become reservations in the written opinion, in "Visão Geral" and in the memorial. The designer does not respond to a reservation (validated with the client on 29 Oct).
- The project attachments open in a PDF viewer on the "Documentos" tab.
- In the re-review, the findings of the previous version appear with the designer's response. The analyst accepts the fix, which closes the finding, or reopens it.
- While there is a designer response to evaluate, no decision is enabled: the analyst accepts or reopens each answered finding before approving or rejecting.

### Confirmation (Acceptance Criteria - BDD)

#### Scenario 1 (Positive): Approval of a Compliant Project
- **Given** the analyst checked the calculation record and the attached documents with no inconsistencies
- **When** they click the "Aprovar projeto" button and confirm the decision
- **Then** the project status changes to "Aprovado"
- **And** the audit history is recorded successfully.

#### Scenario 2 (Negative/Rejection Flow): Rejection with a Specific Linked Finding
- **Given** the analyst identified that there is no proof of the vehicle charging management system
- **When** they register the blocking finding linked to "Etapa 3: cargas especiais" (step 3: special loads) and click "Reprovar com apontamentos"
- **Then** the project status changes to "Reprovado" with the number of pending items recorded
- **And** the designer receives the finding directed exclusively to the linked step on their dashboard.

#### Scenario 3 (Negative): Approval Blocked by an Open Blocking Finding
- **Given** the analyst registered a blocking finding on the project
- **When** they view the footer actions
- **Then** only the "Reprovar com Apontamentos" button is available
- **And** the footer indicates that the blocking finding must be resolved or deleted in order to approve.

#### Scenario 4 (Positive): Approval with Reservations
- **Given** the analyst registered only adjustment findings on the project
- **When** they click "Aprovar Projeto", check the reservations listed in the confirmation and confirm the decision
- **Then** the project becomes "Aprovado" with the adjustments recorded as reservations
- **And** the reservations appear in the written opinion, in "Visão Geral" and in the approval memorial, with no response from the designer.

#### Scenario 5 (Positive): Re-review of a Fixed Finding
- **Given** the project returned to the queue as "Reanálise" (re-review) with the designer's response to a finding
- **When** the analyst checks the fix and clicks "Aceitar Correção" (accept fix)
- **Then** the finding becomes "Resolvido" (resolved)
- **And** no longer counts as a pending item for approval.

### Implementation Checklist
- [ ] Assign the project to the analyst who starts the review
- [ ] Register findings categorized and linked to the exact step of the divergence
- [ ] Complete the approval or specific rejection decision, updating the project status
- [ ] Open the project attachments in a PDF viewer
- [ ] Accept or reopen the answered findings in the re-review

---

## US08: Protocol Timeline and History

`US08` `Priority: Medium` `Sprint 6`

### Description
Dashboard of time traceability and rework metrics with a chronological history of the protocol's versions and movements.

### User Story
> **As a** Neoenergia analyst,  
> **I want** to consult the protocol's timeline and rework indicators,  
> **So that** I can follow the history of versions and pending items before issuing the final decision.

### Conversation (Business Rules and Interface)
The screen shows the timeline of chronological events (versions, automatic triages, rejections and resubmissions) with an option to switch the order.  
On the side, it shows the approval cycle card in days and the table of rework metrics:
- Submitted versions
- Review cycles
- Resolved findings
- Open findings
- Calculation steps redone

It keeps the approve and reject actions in the footer.

### Confirmation (Acceptance Criteria - BDD)

#### Scenario 1 (Positive): View the Timeline and Rework Indicators
- **Given** the analyst is on the project review screen
- **When** they select the "Histórico" (history) tab
- **Then** the system shows the chronological events of the protocol's processing
- **And** presents the panel with the cycle in days and the consolidated rework metrics.

#### Scenario 2 (Positive/Navigation): Reverse the Order of the Time Milestones
- **Given** the analyst is viewing the protocol's timeline
- **When** they click the sort button "Mais recente primeiro" (newest first)
- **Then** the listing reverses the display order, listing the oldest records at the top.

### Implementation Checklist
- [ ] Show the chronological timeline with events, people responsible and milestone details
- [ ] Present the approval cycle day indicators and the rework counters

---

## US09: Fixing Findings and Versioned Resubmission

`US09` `Priority: High` `Sprint 5`

### Description
Interface for targeted fixing of the pending items raised by the utility, with automatic version control and project resubmission without losing the data already validated.

### User Story
> **As an** external designer,  
> **I want** to access the list of findings from the rejection, fix only the indicated steps and resubmit a new version of the project,  
> **So that** I do not have to redo the process from scratch.

### Conversation (Business Rules and Interface)
On clicking "Corrigir" (fix) on the home screen, the designer opens the project details ([US12](#us12-project-details-and-processing-history)). The findings column of the details shows the written opinion, the resubmission of the new version (e.g., "Versão 2" (version 2)) and the findings classified as:
- **"Bloqueante"** (blocking)
- **"Ajuste"** (adjustment)

It has shortcuts that open the exact step where the divergence occurred. The designer makes the adjustments, records a justification with the changes made, and the system increments the project version. The resubmission button stays disabled while there is a blocking finding pending resolution.

**Fix rules:**
- The rejected project becomes editable again. The step pointed out shows a badge on the indicated group, demand component or document.
- For each finding, the designer marks "Corrigido" (fixed) with a short response, or "Contestar" (dispute) with a justification, when they disagree with the finding.
- When saving a group or replacing a flagged document, the system asks whether the finding was fixed, with the response already filled in.
- A blocking finding counts as handled when it was fixed or disputed.
- Resubmission recalculates the demand and returns the project to the queue marked as "Reanálise" (re-review).

### Confirmation (Acceptance Criteria - BDD)

#### Scenario 1 (Positive): Successful Resubmission of a New Fixed Version
- **Given** the designer fixed all blocking pending items and filled in the summary of changes
- **When** they click the "Reenviar projeto" (resubmit project) button
- **Then** the system increments the project's version counter (e.g., "Versão 2")
- **And** updates the status on the home screen to "Em análise", sending the project back to the utility's queue.

#### Scenario 2 (Negative): Attempt to Resubmit with an Open Blocking Pending Item
- **Given** the designer is on the resubmission screen and has at least one unfixed blocking finding
- **When** they view the submission options
- **Then** the "Reenviar projeto" button stays disabled
- **And** the system shows an alert stating that all blocking points must be solved before resubmitting.

#### Scenario 3 (Positive/Alternative): Disputing a Finding
- **Given** the designer disagrees with a blocking finding
- **When** they click "Contestar" and record the justification
- **Then** the finding becomes "Contestado" (disputed) and no longer blocks resubmission
- **And** the justification appears to the analyst in the re-review.

### Implementation Checklist
- [ ] List all findings from the previous review with links for direct editing in the linked steps
- [ ] Respond to each finding as fixed or disputed
- [ ] Automatically increment the version number and block resubmission while there is an open blocking pending item

---

## US10: Designer Registration and Profile

`US10` `Priority: Medium` `Sprint 6`

### Description
Registration of the external designer with the professional data that identifies the responsible technical professional on the project, on the title block and on the memorial.

### User Story
> **As an** external designer,  
> **I want** to create my account and keep my professional data in the system,  
> **So that** my projects are identified with the responsible technical professional without my having to type the data on every submission.

### Conversation (Business Rules and Interface)
The login screen gets the "Criar Conta" (create account) link. Registration asks for:
- Full name, email and password
- CREA number with the UF
- Company (optional) and phone

The email is unique in the system and the password follows the minimum policy (8 characters, with a letter and a number). The created account receives the designer role; analysts are created by the administrator ([US11](#us11-user-management)).

The "Meu Perfil" (my profile) page, in the user menu, allows editing the data and changing the password. The name and CREA now fill the "Responsável técnico" (responsible technical professional) field of the project title block and the identification of the PDF memorial.

### Confirmation (Acceptance Criteria - BDD)

#### Scenario 1 (Positive): Registration Completed and Responsible Technical Professional Filled In
- **Given** the designer is on the "Criar Conta" screen
- **When** they fill in a valid name, email, password and CREA and click "Criar Conta"
- **Then** the system creates the account with the designer role and opens "Meus Projetos" (my projects)
- **And** the projects created by them show the name and CREA in the "Responsável técnico" field.

#### Scenario 2 (Negative): Email Already Registered
- **Given** an account with the email entered already exists
- **When** the designer tries to complete the registration
- **Then** the system does not create the account
- **And** shows the message *"Já existe uma conta com este e-mail."* (an account with this email already exists) in the email field.

### Implementation Checklist
- [x] Create a designer account with professional data and password policy
- [x] Edit the profile and change the password
- [x] Show the responsible technical professional on the title block and on the memorial

---

## US11: User Management

`US11` `Priority: Medium` `Sprint 6`

### Description
Administrative area to create analysts, deactivate accounts and reset passwords, without relying on manual insertion in the database.

### User Story
> **As a** Neoenergia administrator,  
> **I want** to manage the system's users and their roles,  
> **So that** the review team has controlled access and improper accounts can be blocked.

### Conversation (Business Rules and Interface)
The "Usuários" (users) screen, visible only to the administrator, lists name, email, role, status ("Ativo" (active) or "Inativo" (inactive)) and last access, with search and filter by role.

Available actions:
- **"Novo Usuário"** (new user): creates an analyst with a temporary password, shown only once on the screen.
- **"Desativar" (deactivate) and "Reativar" (reactivate):** an inactive account cannot sign in to the system, and the open session is ended on the next access to the API.
- **"Redefinir Senha"** (reset password): generates a temporary password. On the next login, the user is required to change it.

The system does not send email: the temporary password is passed on by the administrator. An administrator cannot deactivate their own account.

### Confirmation (Acceptance Criteria - BDD)

#### Scenario 1 (Positive): Creating an Analyst with a Temporary Password
- **Given** the administrator is on the "Usuários" screen
- **When** they create a user with the role "Analista" (analyst)
- **Then** the system shows the temporary password only once
- **And** on the first login the analyst is taken to the mandatory password change.

#### Scenario 2 (Negative): Access by a Deactivated Account
- **Given** the administrator deactivated a designer's account
- **When** that designer tries to sign in to the system
- **Then** the login is refused with the message *"Conta desativada. Procure a Neoenergia."* (account deactivated; contact Neoenergia)
- **And** no API route responds to the previous token.

### Implementation Checklist
- [ ] List, create, deactivate and reactivate users
- [ ] Reset the password with a mandatory change on the next login
- [ ] Block access for inactive accounts

---

## US12: Project Details and Processing History

`US12` `Priority: High` `Sprint 6`

### Description
Single project page, opened from the listing or the review queue, with the summary, the content and the processing history. Each part of the project is a section of the same page: whoever can edit does it there, the others consult.

### User Story
> **As an** external designer,  
> **I want** to open any project in my listing and see the summary and the processing history,  
> **So that** I understand where the project stands and what has happened to it without switching between screens.

### Conversation (Business Rules and Interface)
"Ver Projeto" (view project), "Continuar" (continue) and "Corrigir" (fix) in "Meus Projetos" (my projects) and "Analisar" (review) in the queue open the project at `/projetos/$id`. Designer, analyst and admin see the same page; only the actions change by role and status:
- Header: a strip of 2 to 5 cells, which changes by role and status, and "Ver Detalhes" (view details) for the rest. Below it, the breadcrumb with the open section, the name, the status and the address
  - Draft and awaiting submission (2): protocol, with the last activity, and applied standards
  - Rejected (3): protocol, with the date it was returned and, for the designer, the version being fixed; open findings; applied standards
  - Under review, designer (4): protocol, with the submission date; response deadline; applied standards; analyst
  - Under review, analyst (4 or 5): protocol, with the date received; response deadline; applied standards; findings; and the responsible analyst for those who are not that analyst, such as the manager
  - Approved and expired (4): protocol, with the approval date; validity; applied standards; approved demand
  - For those who review, the strip ends with the findings of the review, blocking and pending, in any status: rejected with 4 cells, approved with 5
  - "Ver Detalhes": responsible technical professional, units, demand, date submitted or received, elapsed and suspended days, suspended deadline of a rejected project, analyst, last activity and the date the revisions were fixed, without repeating what the strip already shows
  - Actions next to the name, as text links: "Enviar para Análise" (submit for review) (owner, draft, enabled with the check complete), "Reenviar Projeto" (resubmit project) (owner, rejected), "Excluir Projeto" (delete project) on a draft ([US20](#us20-draft-project-deletion)) and "Atribuir Analista" (assign analyst) or "Trocar Analista" (change analyst) for the manager on a project under review
- Sections: "Visão Geral" (overview), "Dados da Edificação" (building data) (`/dados`), "Unidades Consumidoras" (consumer units) (`/unidades`), "Cálculo de Demanda" (demand calculation) (`/calculo`), Memorial (`/memorial`), "Documentos" (documents) (`/documentos`) and "Histórico" (history) (`/historico`). Each section indicates whether it is complete, outdated or has findings; in a submitted project, all appear complete
- "Visão Geral": written opinion, one card per section with what it has and what is missing, findings to respond to and resubmission when rejected ([US09](#us09-fixing-findings-and-versioned-resubmission)), next steps when under review
- Sections editable in draft or rejected, by the owner or by the admin on their own project; otherwise, read-only. An admin who consults another person's project does not see the step footers or the recalculation
- The calculation runs only when the designer asks ("Calcular Demanda" (calculate demand) or "Recalcular" (recalculate)). If the data changes after the last calculation, the section warns that it is outdated
- A section's findings appear at the top of it and are answered there ("Corrigido" (fixed) or "Contestar" (dispute)). A finding reopened by the analyst appears as "Reaberto" (reopened), with the previous response
- Analyst: the same page, with the findings column beside the sections and the decision in the footer. In "Histórico", the column moves below the timeline. `/fila-de-analise/$id` redirects to `/projetos/$id`
  - The steps differ from the designer's: "Visão Geral" brings the submission checks; "Dados" (data) shows the values as text, without a form; "Unidades" (units) opens on the groups, without the validation panel, with one line of the pending items the submitted project still has; "Cálculo" (calculation) starts with the automatic verification, followed by the breakdown, the sizing and the load composition; Memorial comes without the check before submission; "Documentos" lists the attachments above the viewer. The step footers, the recalculation notice and the findings at the top of the sections belong to the designer and do not appear, not even for a manager consulting
  - Column: the list comes first, with "Nesta Seção" (in this section) and "Outras Seções" (other sections), the latter collapsed. The form stays collapsed behind "Novo Apontamento" (new finding), at the end of the list, and starts in the open section, shown in a "Vinculado a" (linked to) chip with "Alterar" (change) and the button to remove the link. "Virar Apontamento" (turn into finding), the group open in "Unidades" and "Apontar Documento" (flag document) fill in the new finding
  - Actions on the row: "Editar" (edit) and "Excluir" (delete) on a draft; "Aceitar" (accept) or "Aceitar Correção" (accept fix) and "Reabrir" (reopen) on what the designer answered. After each action, focus stays on the row, or moves to the next item when the row disappears, and the column announces the result
  - In "Visão Geral", the automatic triage is the conclusion field, at the top of the column

While the project is under review, the header strip shows the submission date and, below it, a notice says that the data stays locked until the written opinion.

### Confirmation (Acceptance Criteria - BDD)

#### Scenario 1 (Positive): Consulting the History of a Rejected Project
- **Given** the designer is in "Meus Projetos"
- **When** they click the row of the project "Condomínio Vila Nova", rejected with 3 findings
- **Then** the project page shows the header with status "Reprovado" (rejected) and version 1
- **And** "Visão Geral" shows the written opinion, the 3 findings and the resubmission.

#### Scenario 2 (Negative): Attempt to Edit a Submitted Project
- **Given** the project is "Em análise" (under review)
- **When** the designer opens the "Unidades Consumidoras" section
- **Then** the groups appear read-only, without "Adicionar Grupo" (add group) or editing
- **And** the top shows the submission date.

### Implementation Checklist
- [ ] Open the project at `/projetos/$id` from the listing and the queue, with the header and the sections
- [ ] Show the actions according to the role and the project status
- [ ] Sections editable only for those who can edit; read-only for everyone else
- [ ] Findings column and analyst decision on the same page

---

## US13: Frozen Version of the Submission

`US13` `Priority: Medium` `Sprint 8`

### Description
Immutable record of each submission, with the memorial, the calculation and the documents of the version, as evidence of the review.

### User Story
> **As a** Neoenergia analyst,  
> **I want** each submission to be recorded exactly as it was submitted,  
> **So that** my review and the written opinion refer to a version that does not change afterwards.

### Conversation (Business Rules and Interface)
On submission and on each resubmission, the system stores the project version with:
- Version number, date and author of the submission
- The PDF memorial generated at that moment, with the protocol, the version and the date printed in the footer
- The calculation used and the attached documents
- The summary of changes entered on resubmission ([US09](#us09-fixing-findings-and-versioned-resubmission))

The official memorial is that of the submission: downloading a submitted project always returns the PDF stored in the version. While the project is a draft or being fixed, the memorial is marked as "Prévia" (preview).

The version's memorial is not regenerated: changes made after the rejection go only into the next version. The list of versions and the comparison between two versions were removed from the "Histórico" (history) tab ([US08](#us08-protocol-timeline-and-history)) on 20 Nov. The versions are still stored, and each memorial remains verifiable by its code.

**Authenticity of the memorial and the spreadsheet:**
- The PDF carries in its metadata the title, the designer, the protocol, the version and the applied standards.
- On submission, the system prints in the footer a verification code and a QR code with the verification link, signs the PDF with the AMPERE certificate (PAdES) and stores the SHA-256 of the signed file. Approval with reservations issues a second memorial, signed the same way.
- The XLSX calculation spreadsheet has the "Autenticidade" (authenticity) sheet, with protocol, version, date, author, code and link. Each download generates a copy with its own code and stores its SHA-256. The spreadsheet has no cryptographic signature.
- The internal page "Verificar Autenticidade" (verify authenticity), restricted to analysts and administrators, takes the code or the file (PDF or XLSX) and reports whether it matches a registered document, with the type, the protocol, the version and the dates. For a PDF, the signature must also be intact and come from a trusted certificate. Any change to the file changes the hash, and verification fails. A designer who opens the QR code is taken back to the dashboard with the notice that verification is done by Neoenergia.

### Confirmation (Acceptance Criteria - BDD)

#### Scenario 1 (Positive): Version Memorial Preserved After a Fix
- **Given** the project was rejected on version 1 and the designer changed a UC group
- **When** the analyst downloads the version 1 memorial on the "Histórico" tab
- **Then** the PDF shows the groups and the demand exactly as they were submitted
- **And** the footer identifies the protocol, version 1 and the submission date.

#### Scenario 2 (Negative): Memorial Altered Outside the System
- **Given** the version 1 memorial was edited after download
- **When** the file is uploaded in "Verificar Autenticidade"
- **Then** the system reports that the document does not match any registered version
- **And** the code printed in the footer still leads to the original version.

### Implementation Checklist
- [ ] Store the version with memorial, calculation and documents on each submission
- [ ] Download the memorial of any version
- [ ] Store the memorial hash and metadata and print the verification code
- [ ] Verify the memorial's authenticity by the code or by the file

---

## US14: In-App Notifications

`US14` `Priority: Medium` `Sprint 8`

### Description
Notification center on the header bell for both roles, without sending email.

### User Story
> **As a** system user, designer, analyst or manager,  
> **I want** to be told inside the system when a project of mine changes status,  
> **So that** I act at the right time without having to check each project.

### Conversation (Business Rules and Interface)
The header bell shows the number of unread notifications and opens the notification panel (prototypes "Painel · Notificações" (dashboard, notifications) of each role).

Notified events:
- **Designer:** project approved, project rejected with the number of findings, finding reopened in the re-review and approval about to expire ([US15](#us15-review-deadlines-and-approval-validity))
- **Analyst:** assigned project resubmitted, review deadline due within 3 days and deadline overdue
- **Manager:** project submitted or resubmitted that was left without an analyst, "Projeto 2026-1002 aguardando analista" (project 2026-1002 awaiting an analyst), with a link to the queue filtered by "Não Atribuído" (unassigned) ([US23](#us23-review-queue-distribution)). When the project is assigned, the notice is marked as read for all managers

Each notification shows the protocol, the text and the relative date, and leads to the project screen, or to the queue in the manager's case. Clicking marks it as read, and the panel has "Marcar Todas como Lidas" (mark all as read). The system does not send email.

### Confirmation (Acceptance Criteria - BDD)

#### Scenario 1 (Positive): Designer Told of the Rejection
- **Given** the analyst rejected project "2026-1004" with 3 findings
- **When** the designer signs in to the system
- **Then** the bell shows 1 unread notification
- **And** the notification "Projeto 2026-1004 reprovado com 3 apontamentos" (project 2026-1004 rejected with 3 findings) opens the project's findings.

#### Scenario 2 (Positive): Reading the Notifications
- **Given** the analyst has 4 unread notifications
- **When** they click "Marcar Todas como Lidas"
- **Then** the bell counter disappears
- **And** the notifications remain listed in the panel as read.

### Implementation Checklist
- [ ] Generate notifications on each role's events
- [ ] Show the unread counter and the panel on the header bell
- [ ] Mark notifications as read

---

## US15: Review Deadlines and Approval Validity

`US15` `Priority: Medium` `Sprint 9`

### Description
Control of the 30-day review deadline, suspended while the project waits for the designer, and of the 36-month validity of the approval.

### User Story
> **As a** Neoenergia analyst,  
> **I want** the review deadline and the approval validity to follow the process rules,  
> **So that** the queue shows real deadlines and projects approved more than 36 months ago are not used as valid.

### Conversation (Business Rules and Interface)
Rules of the Neoenergia PE submission process:
- **Review deadline:** 30 days from submission, suspended while the project is rejected and waiting for a fix. On resubmission, the count resumes with the days that remained.
- **Approval validity:** 36 months from approval (DIS-NOR-053, item 6.27.6). Once the period ends, the project moves to the "Expirado" (expired) status.

The queue ([US06](#us06-prioritized-technical-review-queue)) and the project dashboard show the elapsed days, the suspended days and the final deadline. The designer sees the validity date of the approved project and is warned 30 days before expiry ([US14](#us14-in-app-notifications)).

### Confirmation (Acceptance Criteria - BDD)

#### Scenario 1 (Positive): Deadline Suspended During the Fix
- **Given** the project was rejected on the 12th day of review
- **When** the designer resubmits the fixed version 10 days later
- **Then** the project returns to the queue with 18 days remaining
- **And** the history records 10 days of suspended deadline.

#### Scenario 2 (Negative): Expired Approval
- **Given** a project was approved more than 36 months ago
- **When** the designer views it in "Meus Projetos" (my projects)
- **Then** the status shown is "Expirado"
- **And** the project dashboard states the date on which the validity ended.

### Implementation Checklist
- [ ] Suspend and resume the review deadline on rejection and resubmission
- [ ] Expire the approval after 36 months
- [ ] Show the remaining time, suspended days and validity

---

## US16: Designer Dashboard

`US16` `Priority: Medium` `Sprint 7`

### Description
The designer's home dashboard with what requires action and the quality indicators of their submissions.

### User Story
> **As an** external designer,  
> **I want** to see on a dashboard what requires my action and how my projects have fared in review,  
> **So that** I prioritize the work and reduce rejections in future submissions.

### Conversation (Business Rules and Interface)
The "Painel" (dashboard) item enters the designer's menu and becomes the home screen after login. The dashboard shows:
- **"Exige ação"** (requires action): rejected projects, with the number of open blocking findings, and drafts with no activity for more than 15 days, each with the shortcut to the step
- **"Em análise"** (under review): projects in the queue with the days left on the deadline
- **Period indicators:** projects submitted, approval rate on the first review, average time to approval and total approved demand
- **Most received findings:** ranking by step and item of the standard, with the count

The period can be chosen among the last 30 days, last 90 days and current year.

### Confirmation (Acceptance Criteria - BDD)

#### Scenario 1 (Positive): Project that Requires Action
- **Given** the designer has a rejected project with 2 open blocking findings
- **When** they open the "Painel"
- **Then** the project appears in "Exige ação" with the number of blocking findings
- **And** the "Ver Apontamentos" (view findings) shortcut opens the project fix.

#### Scenario 2 (Negative): Designer with No Submitted Projects
- **Given** the designer has not submitted any project yet
- **When** they open the "Painel"
- **Then** the indicators show the message *"Os indicadores aparecem depois do primeiro envio."* (the indicators appear after the first submission)
- **And** the dashboard offers the "Novo Projeto" (new project) shortcut.

### Implementation Checklist
- [ ] List the projects that require action and those under review
- [ ] Calculate the indicators of the selected period
- [ ] Show the ranking of the most received findings

---

## US17: Analyst Dashboard

`US17` `Priority: Medium` `Sprint 9`

### Description
Dashboard of the review team's indicators and history of each analyst's written opinions.

### User Story
> **As a** Neoenergia analyst,  
> **I want** to follow the review indicators and the most frequent errors in the projects received,  
> **So that** the team can gauge its workload and guide designers on recurring failures.

### Conversation (Business Rules and Interface)
The analyst's "Painel" (dashboard) and "Projetos" (projects) replace "Fila de Análise" (review queue), "Indicadores" (indicators) and "Meus Pareceres" (my written opinions) of prototype H7 (20 Nov). "Projetos" lists the projects assigned to them, under review and already decided. The "Painel" follows the layout of the other dashboards: in the strip, under review, nearing the deadline, reviewed today and rejection rate in the month; in the follow-up column, those close to the deadline and the total by status; in "Exige Ação" (requires action), those overdue or due today, with "Analisar" (review).

The period selector ("Últimos 30 dias" (last 30 days), "Últimos 90 dias" (last 90 days) and "Ano corrente" (current year)) sits at the top of the analyst's and manager's "Painel" and applies only to the indicators: the strip and "Exige Ação" always show today. After what is already in the follow-up column come the period indicators:
- Projects received, approved and rejected in the period
- Projects received and decided per week
- **Most frequent findings** by step and item of the standard
- Average review time and full cycle time to approval, with deadlines met and missed
- Rejection rate per month
- Alerts by building category (residential, non-residential and mixed)
- Municipalities with the most projects
- Projects with more than one rejection

The projects under review per analyst appear only in the manager's "Carga por Analista" (load per analyst). If the indicators do not load, only that part shows the error with "Tentar Novamente" (try again); the rest of the "Painel" keeps working.

In "Projetos", the "Aprovados" (approved) and "Reprovados" (rejected) filters list the projects decided by the analyst, with the decision and the date, from the most recent decision to the oldest, with the filters of [US18](#us18-listing-filters-and-sorting).

**Scope by role** (validated with the client on 20 Nov):
- For the analyst, the indicators, the finding ranking and the lists count only the projects assigned to them, like the queue ([US23](#us23-review-queue-distribution)). The manager sees the numbers of the whole team
- The projects listed by the ranking open for the analyst only if they are assigned to them
- The decided projects in "Projetos" are those still assigned to the analyst. A project reassigned or redistributed after the decision leaves the list of whoever had it

### Confirmation (Acceptance Criteria - BDD)

#### Scenario 1 (Positive): Consulting the Most Frequent Findings
- **Given** the analyst is on the "Painel" with the period "Últimos 90 dias"
- **When** they view the finding ranking
- **Then** the system lists the steps and the items of the standard ordered by the number of findings
- **And** clicking an item lists the projects that received that finding.

#### Scenario 2 (Positive): History of Written Opinions
- **Given** the analyst decided 12 projects in the month
- **When** they open "Projetos" and filter by "Reprovados"
- **Then** the list shows only the projects they rejected, with the number of findings
- **And** each row opens the project review in read-only mode.

### Implementation Checklist
- [x] Calculate the team indicators in the selected period
- [x] Show the ranking of the most frequent findings
- [ ] List the projects decided by the analyst in "Projetos"

---

## US18: Listing Filters and Sorting

`US18` `Priority: High` `Sprint 5`

### Description
Combinable filters and column sorting in "Meus Projetos" (my projects) and in the "Fila de Análise" (review queue), preserved in the URL.

### User Story
> **As a** designer or analyst,  
> **I want** to filter and sort the listings by the criteria that matter in my work,  
> **So that** I can quickly find the projects I need to handle.

### Conversation (Business Rules and Interface)
**"Meus Projetos"** now has, besides status and search by name or protocol:
- Sorting by name, demand, creation date and last update, ascending and descending, through the column header
- Filters by UF, municipality, creation period and status of the open findings (blocking, any or none)

**"Fila de Análise"** now has, besides the "Vencendo prazo" (nearing deadline), "Acima de 50 kVA" (above 50 kVA) and "Reanálise" (re-review) filters and sorting by deadline:
- Sorting by date received, demand and number of alerts
- Filters by responsible analyst, UF and municipality

UF, municipality and findings accept several values; the municipality options are all the served municipalities, with search. The filters combine, stay in the URL and appear as removable tags above the table, with the "Limpar Filtros" (clear filters) button. The default sorting is still the last update in "Meus Projetos" and the deadline in the queue.

### Confirmation (Acceptance Criteria - BDD)

#### Scenario 1 (Positive): Combined Filters with Sorting
- **Given** the analyst is on the "Fila de Análise"
- **When** they filter the municipality "Recife", check "Reanálise" and sort by descending demand
- **Then** the table shows only the re-reviews from Recife, from the highest to the lowest demand
- **And** the URL keeps the filters and the sorting when the page is reloaded.

#### Scenario 2 (Negative): Combination with No Results
- **Given** the designer filtered a municipality with no projects in the chosen period
- **When** the listing is updated
- **Then** the table shows *"Nenhum projeto encontrado para os critérios informados"* (no project matches the criteria)
- **And** offers the "Limpar Filtros" button.

### Implementation Checklist
- [ ] Sort "Meus Projetos" by column in both directions
- [ ] Filter "Meus Projetos" by UF, municipality, period and open findings
- [ ] Sort and filter the queue by the new criteria
- [ ] Show the active filters as removable tags

---

## US19: Spreadsheet Export

`US19` `Priority: Low` `Sprint 9`

### Description
Export of the demand calculation and the listings as a spreadsheet, for use outside the system. The system does not import spreadsheets.

### User Story
> **As a** designer or analyst,  
> **I want** to export the calculation and the listings as a spreadsheet,  
> **So that** I can archive, check or reuse the data in other tools.

### Conversation (Business Rules and Interface)
- **Demand calculation:** the "Exportar Planilha" (export spreadsheet) button, beside the memorial download, generates an `.xlsx` with an identification sheet, a UC groups sheet and one sheet with each calculation step, its formula, the details, the item of the standard and the value. The result, checks and applied tables sheets repeat the rest of the calculation screen.
- **Listings:** "Meus Projetos" (my projects) and the "Fila de Análise" (review queue) export to `.csv` the rows that are filtered on the screen, with the columns and statuses in Portuguese.

Numbers come out in the Brazilian format, with a decimal comma, dates in Recife time, and the file name carries the protocol or the export date.

### Confirmation (Acceptance Criteria - BDD)

#### Scenario 1 (Positive): Exporting the Calculation
- **Given** the project has a demand calculation done
- **When** the designer clicks "Exportar Planilha"
- **Then** the system downloads the file `2026-1008-calculo.xlsx`
- **And** the spreadsheet has the same steps and values as the calculation screen.

#### Scenario 2 (Negative): Export without a Calculation
- **Given** the project has no calculation yet
- **When** the designer views the memorial step
- **Then** the "Exportar Planilha" button is disabled
- **And** the tooltip says the demand must be calculated first.

#### Scenario 3 (Negative): Export with an Outdated Calculation
- **Given** the project data changed after the last calculation
- **When** the designer tries to export the spreadsheet
- **Then** the system refuses the export, as it does with the memorial
- **And** says the demand must be recalculated.

### Implementation Checklist
- [ ] Export the demand calculation as `.xlsx`
- [ ] Export the filtered listings as `.csv`

---

## US20: Draft Project Deletion

`US20` `Priority: Medium` `Sprint 4`

### Description
Deletion of projects not yet submitted, with confirmation, from the listing and from the project dashboard.

### User Story
> **As an** external designer,  
> **I want** to delete draft projects that I will no longer submit,  
> **So that** my listing shows only what is in progress.

### Conversation (Business Rules and Interface)
The "Excluir Projeto" (delete project) action appears in the row's action menu and on the project dashboard ([US12](#us12-project-details-and-processing-history)), only for draft projects. The confirmation shows the project's name and protocol and warns that groups, calculations and documents will be removed.

Submitted, rejected or approved projects cannot be deleted: the protocol is part of the utility's history. Deleting a UC group now asks for the same confirmation.

### Confirmation (Acceptance Criteria - BDD)

#### Scenario 1 (Positive): Confirmed Deletion
- **Given** the designer has the draft "Residencial Monte Verde"
- **When** they click "Excluir Projeto" and confirm in the dialog
- **Then** the project no longer appears in "Meus Projetos" (my projects)
- **And** the "Rascunho" (draft) counter decreases by 1.

#### Scenario 2 (Negative): A Submitted Project Cannot be Deleted
- **Given** the project is "Em análise" (under review)
- **When** the designer opens the row's action menu
- **Then** the "Excluir Projeto" option is not shown
- **And** the API refuses the deletion with the message *"Só é possível excluir um projeto em rascunho."* (only a draft project can be deleted)

### Implementation Checklist
- [ ] Delete a draft with confirmation in the listing and on the project dashboard
- [ ] Ask for confirmation when deleting a UC group

---

## US23: Review Queue Distribution

`US23` `Priority: Medium` `Sprint 8`

### Description
Distribution of submitted projects among the analysts by the manager, project by project.

### User Story
> **As a** Neoenergia manager (`admin`),  
> **I want** to assign each project to an analyst,  
> **So that** the review load stays balanced.

### Conversation (Business Rules and Interface)
The manager chooses the analyst in the header of the project under review, in "Atribuir Analista" (assign analyst) or "Trocar Analista" (change analyst). Batch selection in the queue was removed on 20 Nov. The manager finds the projects without an analyst in "Projetos" (projects), with status "Em análise" (under review) and analyst "Sem analista" (no analyst). On reassignment, draft findings pass to the new analyst; published ones stay with the original author.

When the manager creates the project on behalf of a designer, they can choose the analyst in the optional "Analista" (analyst) field. The analyst receives the project on submission and does not see the draft before that. Without that choice, the project is "Não Atribuído" (unassigned) on submission until the manager assigns it. In the re-review, the project returns to the analyst who rejected it, if that analyst can still review; otherwise, it is "Não Atribuído". When the project is "Não Atribuído", the active managers receive a notification ([US14](#us14-in-app-notifications)).

The rule by municipality (each municipality with a fixed analyst) was removed on 20 Nov: it was a proposal from the team, not a request from the client, and the manager is the one who distributes.

**Assignment only by the manager** (validated with the client on 29 Oct):
- "Projetos" shows the manager the "Analista" column, with "Sem analista" on a project under review that nobody has
- The analyst does not take a project on their own: "Analisar" (review) appears only for the responsible analyst ([US07](#us07-calculation-record-audit-and-specific-findings))
- The `admin` role appears as "Gestor" (manager) in the interface
- The "Analista" filter of "Projetos" also lists, as "(Inativo)" (inactive), a deactivated analyst who still has projects under review, so the manager can reassign them. That analyst does not appear in "Atribuir Analista"

**The analyst sees only assigned projects** (validated with the client on 20 Nov):
- The queue, the export and the project are restricted to the projects assigned to the analyst, including those they have already decided
- The queue is the analyst's only; the manager follows the projects in "Projetos" and the queue in the "Painel" (dashboard)
- A project without an analyst or belonging to another analyst does not open for the analyst; a reassigned one leaves the reach of whoever had it
- On opening a project outside their reach, the analyst sees "Projeto não encontrado" (project not found) and returns to the queue
- The analyst's notifications about a project they lost now lead to the queue, on reassignment by the manager and on redistribution at resubmission

### Confirmation (Acceptance Criteria - BDD)

#### Scenario 1 (Positive): Assignment by the Manager
- **Given** the designer submitted a project
- **When** the manager assigns it to the analyst Ana in the project header
- **Then** the project becomes "Em análise por" (under review by) Ana
- **And** the protocol history records the assignment by the manager.

#### Scenario 2 (Negative): Reassignment to an Inactive Analyst
- **Given** the manager opened "Trocar Analista" on a project under review
- **When** they try to assign it to a deactivated analyst
- **Then** the system refuses with the message *"Analista inativo."* (inactive analyst)
- **And** the project keeps the previous analyst.

### Implementation Checklist
- [ ] Assign and reassign an analyst in batch in the queue
- [ ] Leave the project "Não Atribuído" on submission and return the re-review to whoever rejected it
- [ ] Notify the managers when the project is "Não Atribuído"

---

## US24: Administrator Dashboard

`US24` `Priority: Medium` `Sprint 9`

### Description
The administrator's home dashboard with the state of the users and the queue, and the review indicators. It is the support entry point: lost access, password and deactivated account.

### User Story
> **As a** Neoenergia administrator,  
> **I want** a dashboard with the state of the users, the projects and the queue,  
> **So that** I solve access problems and follow the operation without depending on the main listings.

### Conversation (Business Rules and Interface)
The "Painel" (dashboard) item enters the administrator's menu and becomes the home screen after login. Since 21 Nov, the dashboards of the three roles have the same layout: the green strip with four numbers, a follow-up column and the "Exige Ação" (requires action) column. The project listing is in "Projetos" (projects). On the manager's dashboard:
- **Strip:** projects under review, without an analyst, with a deadline of up to 3 days and overdue
- **Follow-up:** load per analyst ([US23](#us23-review-queue-distribution)) and the active users by role and the inactive ones, each number opening the "Usuários" (users) screen ([US11](#us11-user-management)) with the filter applied. Below, the team indicators for the period chosen at the top of the "Painel", the same as the analyst's ([US17](#us17-analyst-dashboard))
- **"Exige Ação":** projects without an analyst, overdue reviews, pending password changes and accounts with no access for more than 30 days, each item with the shortcut to the filtered list; whatever is at zero does not appear

### Confirmation (Acceptance Criteria - BDD)

#### Scenario 1 (Positive): User with a Pending Password Change
- **Given** the administrator is on the "Painel"
- **When** they click "Troca de senha pendente" (pending password change)
- **Then** the "Usuários" screen lists only the users who have not yet changed the temporary password
- **And** each row offers "Redefinir Senha" (reset password).

#### Scenario 2 (Negative): Access by Another Role
- **Given** a designer is authenticated
- **When** they open the address of the administrator dashboard
- **Then** the system takes them to the designer's home screen
- **And** the API responds 403 to the administrator indicators.

### Implementation Checklist
- [ ] Calculate the user, project and queue counters
- [ ] Open the "Usuários" screen with the filter of each counter
- [ ] Show the team's review indicators
