# Delivery 04 and Status Report 2 Plan: Sprints 4 to 10

> **Deadlines:** OOP Delivery 04 on Monday, 2026-11-09, with the final presentation from 9 to 13 Nov. Projetos 3 Status Report 2 on Saturday, 2026-12-05.
> **Rule:** the code of each cycle closes one week before the delivery. The last week is only for preparation: README, POST-IT, issues screenshot, screencasts, validation with the teaching assistant and with the client, and rehearsal. OOP grading uses the GitHub content right after the deadline.
> **Stories:** US07, US08, US09, US12, US18 and US20 in Delivery 04. US10, US11, US13 to US17, US19, US23 and US24 in SR2.
> Full stories in [`user-stories.md`](user-stories.md). Criteria in [`../cronograma-poo.md`](../cronograma-poo.md) and [`../cronograma-projetos3.md`](../cronograma-projetos3.md).
> Issues in the [Entrega 03 milestone](https://github.com/IgrPhillipe/ampere/milestone/2) ("Delivery 03"), in the [Entrega 04 milestone](https://github.com/IgrPhillipe/ampere/milestone/3) ("Delivery 04") and in the [Status Report 2 milestone](https://github.com/IgrPhillipe/ampere/milestone/4), #88 to #215.

## Cycles

| Sprint | Period | Type | Scope | Milestone |
| :--- | :--- | :--- | :--- | :--- |
| Sprint 4 | 4 Oct to 18 Oct | Delivery 03 preparation and start of development | README, screencasts, teaching assistant and retro for Delivery 03. US07, US20, owner restriction and screens in Figma | Entrega 03 and Entrega 04 |
| Sprint 5 | 19 Oct to 25 Oct | Development | US09 and US18 | Entrega 04 |
| Sprint 6 | 26 Oct to 1 Nov | Development. **Code freeze on 1 Nov** | US08 and US12. Front end of US10 and US11, `AT04-US11` and SR2 screens in Figma | Entrega 04 and Status Report 2 |
| Sprint 7 | 2 Nov to 8 Nov | Delivery 04 preparation and start of SR2 | Teaching assistant, client, POST-IT, screenshot, screencasts, individual assessment and presentation rehearsal. Figma screens of `AT19-INFRA` and `AT26-INFRA`. US16, back end of US13, US14, US19 and US23, and US03 and US07 adjustments | Entrega 04 and Status Report 2 |
| Sprint 8 | 9 Nov to 15 Nov | Development | Front end of US13, US14 and US23. Back end of US15, US17 and US24. US02, US03, US07 and US15 adjustments | Status Report 2 |
| Sprint 9 | 16 Nov to 22 Nov | Development. **Code freeze on 22 Nov** | Front end of US15, US17, US19 and US24. Adjustments to US03, US04, US05, US09 and the normative tables | Status Report 2 |
| Sprint 10 | 23 Nov to 4 Dec | SR2 preparation | SR2 material and rehearsal, and AI report | Status Report 2 |

**Pace:** with no class on 31 Oct, Sprints 6 and 7 receive part of SR2: 8 tasks in Sprint 6, 6 in 7, 6 in 8 and 4 in 9. With the adjustments opened on 31 Oct, Sprint 7 rises to 8 code tasks, Sprint 8 to 10 tasks and Sprint 9 to 10 tasks.

**Sprint 7:** whoever is not on the preparation develops SR2 in PRs. Merging into main runs until Wednesday, 4 Nov, before the review with the teaching assistant and the screencasts. A PR ready after that waits until 10 Nov, after the Delivery 04 grading.

## Calendar

| Date | Milestone | Course |
| :--- | :--- | :--- |
| Fri 16 Oct | Delivery 03 reviewed with the teaching assistant | OOP |
| Sat 17 Oct | First cycle retro on the board and screenshot on Google Sites | Projetos 3 |
| Mon 19 Oct | **Delivery 03** | OOP |
| Sat 24 Oct | GitHub and Google Sites updated with the post-retro adjustments | Projetos 3 |
| Sun 1 Nov | Delivery 04 code freeze | |
| Thu 5 Nov | Delivery 04 reviewed with the teaching assistant | OOP |
| Sat 7 Nov | Client validation feedback on Google Sites | Projetos 3 |
| Mon 9 Nov | **Delivery 04** | OOP |
| 9 to 13 Nov | **Final presentation**, 8 minutes, whole team present | OOP |
| Sat 14 Nov | Rec'n Play, asynchronous activity | Projetos 3 |
| Sat 21 Nov | Project retrospective and partial SR2 material | Projetos 3 |
| Sun 22 Nov | SR2 code freeze | |
| Sat 28 Nov | AI usage report and SR2 adjustments | Projetos 3 |
| Sat 5 Dec | **Status Report 2** | Projetos 3 |
| Sat 12 Dec | Mostra TechDesign (showcase) | Projetos 3 |

Holidays with no class: 9, 10 and 12 Oct, 31 Oct, 2 Nov, 15 Nov and 20 Nov.

---

## Issue Organization

The pattern is the same as in Deliveries 02 and 03: one issue per story, which works as an epic, and two tasks per story, one **Backend** and one **Frontend**. US20 has only the front-end task, because `DELETE /api/projects/{id}` already exists and deletes in cascade.

**Milestones:** Delivery 03 management in **Entrega 03**. Delivery 04 stories and management for Sprints 4 to 7 in **Entrega 04**, due on 9 Nov. SR2 stories, adjustments opened after the Delivery 04 code freeze and management for Sprints 8 to 10 in **Status Report 2**, due on 5 Dec, whatever the sprint. `AT26-INFRA`, for the SR2 screens, also stays in Status Report 2.

**Labels:** `Sprint 4` to `Sprint 10`, `US02` to `US20`, `US23` and `US24`.

**Code tasks are opened with no assignee.** Each person assigns themselves when taking the task.

**No MSW.** The new services talk straight to the API. The contract of each endpoint is written in the back-end issue, which goes in first in each sprint. The front end starts with the interface on top of the contract and integrates as soon as the endpoint reaches main.

**Dependencies:**

- `AT17-INFRA` opens Sprint 4. It defines who reads and who writes each project.
- `AT19-INFRA` must be ready before the US09 front end, in Sprint 5.
- US07 opens the cycle: US08, US09 and the dashboards (US16 and US17) read the findings and decisions it writes.
- In Sprint 6, the US08 back end goes in before the US12 back end, which reads the same events.
- `AT26-INFRA` delivers the designer dashboard (US16) by 1 Nov and the other screens by 8 Nov.
- US23 goes in before US24, which shows the load per analyst.
- `AT05-US03`, in Sprint 8, goes in before `AT06-US03`, which builds the screens on top of its contract.

**Total:** 61 issues opened between #88 and #154: 6 in Delivery 03, 27 in Delivery 04 and 28 in Status Report 2. #142 to #147, for project duplication and supplementary documents, were closed as out of scope. US23 (#191) and US24 (#192), with tasks #193 to #196, entered Status Report 2 on 24 Oct. Also on 24 Oct: `AT32-INFRA` to `AT34-INFRA`, `AT03-US18`, `AT04-US18`, `AT03-US03`, `AT04-US05` and `AT05-US05` in Delivery 04, and `AT03-US11` and `AT04-US11` in Status Report 2. On 31 Oct, adjustments #204 to #215 entered Status Report 2.

---

# Management

## Delivery 03

### `AT12-INFRA: "Delivery 03" section in the README with the POST-ITs [Gestão]` (#88)
`Sprint 4`, `Gestão`

- [ ] US05 and US06 POST-ITs in the "Delivery 03" section. The US03 and US04 ones are already there
- [ ] Replace the sentence "US05 e US06 estão em desenvolvimento na Sprint 3" (US05 and US06 are under development in Sprint 3)
- [ ] GitHub Issues screenshot

### `AT13-INFRA: Screencast of the system running [Gestão]` (#89)
`Sprint 4`, `Gestão`

Video on YouTube, with audio or captions, following the script in [`plano-entrega-03.md`](plano-entrega-03.md). Deadline: Sunday, 18 Oct.

### `AT14-INFRA: Code walkthrough screencast [Gestão]` (#90)
`Sprint 4`, `Gestão`

Video on YouTube, following the script in [`plano-entrega-03.md`](plano-entrega-03.md). Deadline: Sunday, 18 Oct.

### `AT15-INFRA: First cycle retrospective [Gestão]` (#91)
`Sprint 4`, `Gestão`

Projetos 3 deliverable for Saturday, 17 Oct: Status Report 1 feedback, retro on the Trello board and screenshot of the retro on Google Sites.

### `AT16-INFRA: Open the GitHub Issues for Delivery 04 and Status Report 2 [Gestão]` (#92)
`Sprint 4`, `Gestão`

Completed: milestones, labels and the issues of this plan.

### `AT29-INFRA: Validate Delivery 03 with the teaching assistant [Gestão]` (#152)
`Sprint 4`, `Gestão`

Review with the teaching assistant, by Friday, 16 Oct, the README, the "Delivery 03" section, the issues screenshot and the two screencasts.

## Delivery 04

### `AT17-INFRA: Restrict each project to its owner [Backend]` (#93)
`Sprint 4`, `Backend`, `Infra`

`Project` has stored the `owner` since #86, but no service checks it. Any authenticated user reads, changes, submits and deletes another user's project by id.

- [ ] For the `user` role: listing, counters and search filter by owner. Reading and writing another owner's project return 404
- [ ] For the `reviewer` role: reading of all submitted projects and no writing on the designer endpoints; `admin` reads and writes all
- [ ] The rule applies to project, groups, calculation, documents, memorial and submission
- [ ] Seed projects receive an owner
- [ ] Access tests between two designers and between designer and analyst

### `AT32-INFRA: Read-only normative tables for the analyst [Backend/Frontend]` (#179)
`Sprint 5`, `Backend`, `Frontend`, `Infra`

- [x] `GET /normative-tables`, `GET /normative-tables/{id}` and `GET /normative-tables/codes` opened to `reviewer`; writing only for `admin`
- [x] "Tabelas Normativas" (Normative Tables) screen in read-only mode for the analyst, with the menu item
- [x] Access tests by role and tests of the screen in read-only mode

### `AT33-INFRA: Submission date of the old seed projects [Backend]` (#180)
`Sprint 5`, `Backend`, `Infra`

- [x] `submittedAt` filled in on the submitted seed projects that did not have the date
- [x] New seed writes `submittedAt` on every submitted project

### `AT34-INFRA: Local environment CORS for POST, PUT and DELETE [Backend/Frontend]` (#185)
`Sprint 5`, `Backend`, `Frontend`, `Infra`, `bug`

- [x] The Vite proxy removes `Origin`, and the local environment stops refusing writes with 403

### `AT19-INFRA: Design the review and correction screens in Figma [Gestão]` (#112)
`Sprint 7`, `Gestão`. Open since Sprint 5.

- [ ] Designer correction and resubmission screen (US09), which has no prototype
- [ ] Finding badge inside steps H3 and H4

### `AT18-INFRA: Update Google Sites with the post-retro adjustments [Gestão]` (#111)
`Sprint 5`, `Gestão`

Projetos 3 deliverable for Saturday, 24 Oct.

### `AT21-INFRA: "Delivery 04" section in the README with the POST-ITs [Gestão]` (#114)
`Sprint 7`, `Gestão`

- [ ] US07, US08, US09, US12, US18 and US20 POST-ITs in the "Delivery 04" section
- [ ] GitHub Issues screenshot
- [ ] Deliveries table: mark Delivery 03 as "Completed"

### `AT22-INFRA: Final screencast of the system [Gestão]` (#115)
`Sprint 7`, `Gestão`

Video on YouTube, with audio or captions. Script:
1. As analyst, open the queue, click "Analisar" (Review), open an attachment and turn a warning into a blocking finding (US07).
2. Reject with findings.
3. As designer, open the project from the listing with "Corrigir" (Fix), see the details and the history (US12), answer the findings, fix the indicated step and resubmit version 2 from the details page itself (US09).
4. As analyst, filter the queue by "Reanálise" (Re-review) (US18), accept the fix, approve and show the protocol history (US08).
5. Delete a draft (US20).

### `AT23-INFRA: Code walkthrough screencast [Gestão]` (#116)
`Sprint 7`, `Gestão`

The focus is the project life cycle: the status transitions encapsulated in `Project`, the `Finding` with severity and step, and the rule that only allows approval with no open blocking finding. It also covers the owner restriction of `AT17-INFRA`.

### `AT30-INFRA: Validate Delivery 04 with the teaching assistant [Gestão]` (#153)
`Sprint 7`, `Gestão`

Review with the teaching assistant, by Thursday, 5 Nov, the README, the "Delivery 04" section, the issues screenshot and the two screencasts.

### `AT20-INFRA: Client validation [Gestão]` (#113)
`Sprint 7`, `Gestão`

Completed on 29 Oct, ahead of schedule. The Neoenergia feedback became adjustments #204 to #215, in [Adjustments Opened on 31 Oct](#adjustments-opened-on-31-oct). The record on Google Sites is the Projetos 3 deliverable for Saturday, 7 Nov.

### `AT31-INFRA: Prepare for the OOP individual assessment [Gestão]` (#154)
`Sprint 7`, `Gestão`

The individual assessment happens together with the unit assessment, with questions about Spring Boot, Java and the AMPERE code: back-end layers, inheritance and polymorphism in `ConsumerUnitGroup`, encapsulation in `Project` and `NormativeTable`, JPA without Lombok, JWT and the flow of a request from the front end to the database.

### `AT24-INFRA: OOP final presentation [Gestão]` (#117)
`Sprint 7`, `Gestão`

Summary of up to 8 minutes, from 9 to 13 Nov, with the whole team present: problem, solution, workflow, tools with links, lessons learned and demonstration. The rehearsal happens in Sprint 7.

### `AT26-INFRA: Design the SR2 screens in Figma [Gestão]` (#149)
`Sprint 7`, `Gestão`, milestone Status Report 2

Designer dashboard (US16) by 1 Nov. Queue distribution (US23), version comparison (US13), administrator dashboard (US24) and analyst indicators (US17) by 8 Nov. Registration and profile (US10) and users (US11) follow the patterns of the login and the listing, with no prototype. Notifications already have a prototype.

## Status Report 2

### `AT25-INFRA: Project retrospective [Gestão]` (#148)
`Sprint 9`, `Gestão`

Projetos 3 deliverable for Saturday, 21 Nov: retro on the board and partial SR2 material.

### `AT27-INFRA: AI usage report [Gestão]` (#150)
`Sprint 10`, `Gestão`

Projetos 3 deliverable for Saturday, 28 Nov, based on the cases in [`../uso-de-ia/`](../uso-de-ia/).

### `AT28-INFRA: Status Report 2 (script and slides) [Gestão]` (#151)
`Sprint 10`, `Gestão`

Presentation on Saturday, 5 Dec. It counts as one of the two Projetos 3 grades.

---

# Delivery 04 Stories

## US07: Calculation Record Audit and Specific Findings (#94)
`Sprint 4`, `US07`. Prototype: [H7 · Project review](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2083-2).

### Scope cut

- **Notification stays in US14.** Rejection only changes the status and saves the findings.
- **The automatic verification uses the `checks` and `warnings` of the existing calculation.** There is no new pre-validation rule.
- **One analyst per project.** There is no redistribution of the queue.

### `AT01-US07: Back end of the review and the findings [Backend]` (#95)

- [ ] `Finding` gains severity (`BLOCKING`, `ADJUSTMENT`), step (`PROJECT_DATA`, `CONSUMER_UNITS`, `CALCULATION`, `DOCUMENTS`), optional reference to the group, demand component or document type, description, standard item, author, date, version and status (`DRAFT`, `OPEN`, `FIXED`, `CONTESTED`, `RESOLVED`)
- [ ] `POST /api/projects/{id}/review` assigns the project to the analyst. Returns 409 if another analyst has already taken it
- [ ] `GET`, `POST`, `PUT` and `DELETE` on `/api/projects/{id}/findings`. Only the assigned analyst writes, and only while the finding is a draft
- [ ] `POST /api/projects/{id}/decision` with `APPROVE` or `REJECT` and the written opinion. On approval, returns 422 if there is an open blocking finding. On rejection, returns 422 with no finding. Writes `reviewedAt` and moves the drafts to `OPEN`
- [ ] `POST /api/projects/{id}/findings/{findingId}/resolution` with `ACCEPT` or `REOPEN`, for the re-review
- [ ] `GET /api/projects/{id}/documents/{documentId}/file` returns the PDF to the owner and to the analyst
- [ ] Status transitions encapsulated in `Project`, with no setter
- [ ] Tests of the decision, the assignment and the access to the file

### `AT02-US07: "Análise do projeto" (Project Review) screen [Frontend]` (#96)

- [ ] Route `/fila-de-analise/$id`, protected for the `admin` role. The "Analisar" button of the queue stops being a tooltip (today it redirects to `/projetos/$id`, #184)
- [ ] Header with designer, units, demand, standards and date received
- [ ] Tabs "Memória de Cálculo" (Calculation Record), "Unidades Consumidoras" (Consumer Units), "Documentos" (Documents) and "Histórico" (History). The history arrives in US08
- [ ] Automatic verification with the "Virar Apontamento" (Turn into Finding) shortcut
- [ ] Findings side panel with the form for severity, step, description and standard item
- [ ] PDF viewer for the attachments
- [ ] Footer with "Reprovar com Apontamentos" (Reject with Findings) and "Aprovar Projeto" (Approve Project), with a confirmation modal and written opinion
- [ ] On re-review, each finding shows the designer's response with "Aceitar Correção" (Accept Fix) and "Reabrir" (Reopen)

## US09: Fixing Findings and Versioned Resubmission (#97)
`Sprint 5`, `US09`. Prototype: the correction screen comes out of `AT19-INFRA`.

### Scope cut

- **The version is a number and a summary.** The memorial frozen per version stays in US13.
- **Resubmission recalculates the demand** with the same engine as US04.

### `AT01-US09: Back end of correction and resubmission [Backend]` (#98)

- [ ] A `REJECTED` project accepts changes to data, groups and documents again
- [ ] `PUT /api/projects/{id}/findings/{findingId}/response` with `FIXED` or `CONTESTED` and the text. Contesting requires a justification
- [ ] `POST /api/projects/{id}/submission` accepts `REJECTED`: requires the summary of changes, returns 422 with an unanswered blocking finding, recalculates the demand, increments the version and the `reviewCycle` and returns to `UNDER_REVIEW`
- [ ] The resubmitted project appears in the queue with the "Reanálise" filter from #86
- [ ] Tests of the resubmission block and of the version increment

### `AT02-US09: "Apontamentos e reenvio" (Findings and Resubmission) screen [Frontend]` (#99)

- [ ] "Corrigir" in the listing opens the project details at `/projetos/$id` (US12). `/projetos/$id/apontamentos` redirects to it
- [ ] Findings column in the details, by severity, with the shortcut to the step and the item
- [ ] Finding badge on the indicated group, demand component or document inside the steps
- [ ] "Corrigido" (Fixed) and "Contestar" (Contest) actions, with the response field
- [ ] Summary of changes and "Reenviar Projeto" (Resubmit Project) in the same column, disabled with an unanswered blocking finding
- [ ] Project version in the details header

## US20: Draft Project Deletion (#100)
`Sprint 4`, `US20`.

### `AT01-US20: Draft deletion in the listing [Frontend]` (#101)

- [ ] "Excluir Projeto" (Delete Project) in the row actions menu, only for drafts, with a confirmation dialog with name and protocol
- [ ] The listing and the counters update after deletion
- [ ] "Excluir Grupo" (Delete Group) now asks for confirmation (pending item 30)

## US08: Protocol Timeline and History (#102)
`Sprint 6`, `US08`. Prototype: [H8 · Protocol history](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2085-2).

### Scope cut

- **Events from AT01-US08 onward.** No backfill: earlier projects show the empty state, and the seed recreates the demonstration ones.
- **Comparison between versions stays in US13.**

### `AT01-US08: Back end of the protocol history [Backend]` (#103)

- [x] `ProjectEvent` entity with type, version, author, role, description and date, written on creation, submission, decision, resubmission and responses to findings
- [x] `GET /api/projects/{id}/events?direction=desc`, for the owner and the analyst
- [x] `GET /api/projects/{id}/rework`: cycle days, versions submitted, review cycles, resolved and open findings, and redone steps
- [x] Event seed following the timeline of each `ScenarioCase` (#190)
- [x] Tests of the event order and the metrics

### `AT02-US08: "Histórico" tab of the review [Frontend]` (#104)

With the single page of #184, the history is the "Histórico" section of the project, the same for both profiles, and the decision stays in the side column.

- [x] Timeline with the "Mais Recente Primeiro" (Newest First) toggle
- [x] Cycle days card and rework metrics table
- [x] Empty state for a project with no events

## US12: Project Details and Processing History (#105)
`Sprint 6`, `US12`. Prototype: [H1b · Project details](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2155-2).

### `AT01-US12: Back end of the project summary [Backend]` (#106)

- [x] `GET /api/projects/{id}` now returns responsible technical professional, open findings, version and last activity
- [x] The designer reads the events of their own project through the `AT01-US08` endpoint. Depends on it

### `AT02-US12: Single project page [Frontend]` (#107)

- [x] "Ver Projeto" (View Project), "Continuar" (Continue) and "Corrigir" in the listing open `/projetos/$id`. `/projetos/$id/envio` redirects to it
- [x] Header with protocol, status, address, designer, units, demand, standards, created on and submitted on, and the profile's main action ("Enviar para Análise" (Submit for Review) or "Reenviar Projeto")
- [x] Sections on the same page: "Visão Geral" (Overview), "Dados da Edificação" (Building Data), "Unidades Consumidoras", "Cálculo de Demanda" (Demand Calculation), "Memorial", "Documentos" and "Histórico", editable only for those who can edit (#184)
- [x] "Visão Geral" with written opinion, summary per section, findings to answer and resubmission (US09)
- [x] On-demand calculation, with an outdated calculation warning (#184)
- [x] Answered findings at the top of the indicated section (#184)
- [x] Analyst on the same page, with the findings column and the decision; `/fila-de-analise/$id` redirects to `/projetos/$id` (#184)
- [x] Header with units, demand, open findings and last activity read from the summary of `GET /api/projects/{id}` (#106)
- [x] "Excluir Projeto" in the details, for drafts (US20)

The "Histórico" section reading the US08 events moved to `AT02-US08` (#104).

## US18: Listing Filters and Sorting (#108)
`Sprint 5`, `US18`.

### `AT01-US18: Back end of filters and sorting [Backend]` (#109)

- [ ] `GET /api/projects` with `sort` (`name`, `demand`, `createdAt`, `updatedAt`), `direction`, `createdFrom`, `createdTo` and the multi-value filters `state`, `municipality` and `findings` (repeated parameter)
- [ ] `GET /api/review-queue` with `sort` (`deadline`, `submittedAt`, `demand`, `warnings`), `reviewer`, `state` and `municipality`
- [ ] Project with CEP (postal code) and UF (state); only addresses in the served area are accepted: Pernambuco or Pedras de Fogo (PB)
- [ ] Stable sorting by id on ties, as in #86

### `AT02-US18: Filters and sorting in the listings [Frontend]` (#110)

- [ ] Sorting by column header in "Meus Projetos" (My Projects) and in the queue
- [ ] New filters kept in the URL with `nuqs`; UF, municipality and findings with multiple selection
- [ ] Municipality options coming from IBGE, with search; CEP filled in by ViaCEP on registration
- [ ] Removable chips for the active filters and the "Limpar Filtros" (Clear Filters) button

### `AT03-US18: Search, filters and sorting in the normative tables [Backend/Frontend]` (#177)

- [x] `GET /api/normative-tables` with `search`, `status`, `sort` and `direction`
- [x] Search, "Situação" (Status) filter and "Ordenar por" (Sort by) on the screen, kept in the URL, and sorting by the headers
- [x] Empty state with "Limpar Filtros"

### `AT04-US18: Address by CEP in the concession area [Backend/Frontend]` (#181)

- [x] CEP looked up in ViaCEP, filling in UF, municipality and street
- [x] Static list of the municipalities of Pernambuco and of Pedras de Fogo (PB), on the front end and the back end
- [x] Only accepts addresses in the served area; with no CEP found, UF and municipality are chosen by hand
- [x] Old addresses in the "Recife/PE" format are split when the application starts

## Fixes to the Delivery 03 Stories
`Sprint 5`, `bug`. Tasks opened on 24 Oct in the stories already delivered.

### `AT03-US03: "Tomadas" (Outlets) lamp technology in an old database [Backend]` (#187)

- [x] `EnumCheckConstraints` rewrites on every boot the constraints of `app_user.role` and `load_group_item.lamp_technology` with the current enum values

### `AT04-US05: Submission refuses a calculation older than the last project change [Backend/Frontend]` (#186)

- [x] Every submission of a draft or rejected project recalculates the demand, and the memorial does not mix current groups with an old calculation

### `AT05-US05: Memorial comparison by value, regardless of scale [Backend]` (#188)

- [x] The calculation snapshot is compared by numeric value (`60` equal to `60.00`), with a regression test in `SubmissionIntegrationTest`

---

# Status Report 2 Stories

Each story has the epic issue, the back-end task and the front-end task, in this numbering order. The tasks detail the story checklist in [`user-stories.md`](user-stories.md).

| Story | Back end | Front end |
| :--- | :--- | :--- |
| US10: Designer Registration and Profile (#118) | Delivered. `AT01-US10`: `POST /api/auth/register`, CREA and company in `User`, `GET` and `PUT /api/users/me`, password change, responsible technical professional in the memorial | **Sprint 6.** `AT02-US10`: "Criar Conta" (Create Account) and "Meu Perfil" (My Profile) screens, responsible technical professional in the title block |
| US11: User Management (#121) | Delivered. `AT01-US11`: CRUD on `/api/users`, active status, temporary password with mandatory change, blocking of inactive accounts in the JWT filter. `AT03-US11` (#182): designer, analyst and administrator roles. `AT04-US11` (#178): designer of a project created by the administrator | Delivered. `AT02-US11`: "Usuários" (Users) screen with search and filters by role and status, temporary password shown only once and mandatory password change on login. The last access filter stays with `AT01-US24` |
| US16: Designer Dashboard (#133) | **Sprint 7.** `AT01-US16`: `GET /api/dashboard/designer?period=` | **Sprint 7.** `AT02-US16`: "Painel" (Dashboard) screen as the designer's home |
| US13: Frozen Version of the Submission (#124) | **Sprint 7.** `AT01-US13`: `ProjectVersion` entity with memorial, calculation and documents, `GET /api/projects/{id}/versions` and `GET .../versions/{n}/memorial`, comparison | **Sprint 8.** `AT02-US13`: versions and "Comparar Versões" (Compare Versions) in the "Histórico" section |
| US14: In-App Notifications (#127) | **Sprint 7.** `AT01-US14`: `Notification` entity, generation on the events of US07, US09 and US15, `GET /api/notifications` and mark as read | **Sprint 8.** `AT02-US14`: counter on the bell and notifications panel for both profiles |
| US19: Spreadsheet Export (#139) | **Sprint 7.** `AT01-US19`: `GET /api/projects/{id}/calculation.xlsx` and `.csv` export of the listings with the filters | **Sprint 9.** `AT02-US19`: "Exportar Planilha" (Export Spreadsheet) and "Exportar CSV" (Export CSV) buttons |
| US23: Review Queue Distribution (#191) | **Sprint 7.** `AT01-US23`: batch assignment and resubmission back to whoever rejected. The rule by municipality was removed on 20 Nov | **Sprint 8.** `AT02-US23`: batch selection and "Atribuir Analista" (Assign Analyst) in the queue. The "Distribuição" (Distribution) screen was removed on 20 Nov |
| US15: Review Deadlines and Approval Validity (#130) | **Sprint 8.** `AT01-US15`: suspension and resumption of the deadline, `EXPIRED` status after 36 months, daily job | **Sprint 9.** `AT02-US15`: deadline, suspended days and validity in the queue and in the project dashboard |
| US17: Analyst Dashboard (#136) | **Sprint 8.** `AT01-US17`: `GET /api/dashboard/review?period=` and `GET /api/review-queue/mine` | **Sprint 9.** `AT02-US17`: "Indicadores" (Indicators) and "Meus Pareceres" (My Written Opinions) screens |
| US24: Administrator Dashboard (#192) | Delivered. `AT01-US24` (#195): `GET /api/dashboard/admin` and filters for pending password change and last access in `GET /api/users` | Delivered. `AT02-US24` (#196): "Painel" screen as the administrator's home, with user counters that open "Usuários" filtered, active projects with search and filter by designer, and the queue with the load per analyst |

## Adjustments Opened on 31 Oct

Most come from the client validation of 29 Oct. All in the Status Report 2 milestone.

| Sprint | Task | Adjustment |
| :--- | :--- | :--- |
| Sprint 7 | `AT04-US07: Finding form follows the open section [Frontend]` (#205) | The empty form receives the section of the open tab, and changing the section clears the reference |
| Sprint 7 | `AT04-US03: Loads open when saving the group [Frontend]` (#208) | Saving a new group opens the `GroupSheet` on the loads |
| Sprint 8 | `AT03-US07: Approval with reservations [Backend/Frontend]` (#204) | A pending adjustment becomes a reservation and does not prevent approval |
| Sprint 8 | `AT03-US02: Only single-phase or three-phase connection [Backend/Frontend]` (#206) | Two-phase is removed, and projects saved with it become three-phase |
| Sprint 8 | `AT03-US15: Return deadline in the designer view [Backend/Frontend]` (#207) | Return deadline and analyst on a project under review |
| Sprint 8 | `AT05-US03: Connection per group and individual apartment demand [Backend]` (#209) | Connection per apartment, individual demand per DIS-NOR-030 and 75 kW limit |
| Sprint 9 | `AT06-US03: Apartment connection and loads on the screens [Frontend]` (#210) | Apartment connection and loads on the screens, on top of the #209 contract |
| Sprint 9 | `AT03-US04: Standard revision fixed at the first submission [Backend/Frontend]` (#211) | The protocol calculates with the revisions in force at the first submission |
| Sprint 9 | `AT03-US09: Fix marked when saving the flagged item [Frontend]` (#212) | Saving the flagged item asks whether the finding was fixed |
| Sprint 9 | `AT06-US05: Submission documents without duplication [Frontend]` (#213) | The submission check becomes the single list of attachments |
| Sprint 9 | `AT35-INFRA: Reviewer registers and approves normative table revisions [Backend/Frontend]` (#214) | The reviewer registers and approves, and whoever registers does not approve |
| Sprint 9 | `AT36-INFRA: Normative table revision history [Backend/Frontend]` (#215) | History and comparison of revisions. First item to drop if time runs short |

---

# Issue Summary

| Milestone | Management | Stories | Back end | Front end | Total |
| :--- | :-: | :-: | :-: | :-: | :-: |
| Entrega 03 | 6 (AT12 to AT16 and AT29) | | | | 6 |
| Entrega 04 | 9 (AT18 to AT24, AT30 and AT31) | 6 | 6 (with AT17) | 6 | 27 |
| Status Report 2 | 4 (AT25 to AT28) | 10 | 10 | 10 | 34 |
| **Total** | **19** | **16** | **16** | **16** | **67** |

The count does not include the tasks opened outside the original plan: on 24 Oct, 8 in Delivery 04 and 2 in Status Report 2; on 31 Oct, 12 in Status Report 2.
