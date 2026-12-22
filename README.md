# AMPERE: Automation and Modeling for Building Network Energy Projects

Electrical demand calculator for multi-unit buildings with Neoenergia Pernambuco rules, step-by-step records and project review.

[Demo](https://ampere-virid.vercel.app) · [API](https://ampere-4eyz.onrender.com/api)

## Features

- Demand calculation under current Neoenergia Pernambuco rules
- Record of the rule applied at each calculation step
- Project review with findings, decision and history
- Calculation memorial as a signed PDF
- Normative tables versioned by revision
- Designer, analyst and administrator profiles

## Stack

- **Frontend:** React 19, Vite 8, TypeScript 6, TanStack Router, Tailwind CSS 4
- **Backend:** Java 21, Spring Boot 4, Spring Data JPA
- **Database:** PostgreSQL
- **Testing:** JUnit, Vitest 5
- **Tooling:** Maven, pnpm, Biome 2, Spotless, Figma, Markdown, Trello, GitHub Issues
- **Infra:** Docker, Vercel, Render

## Setup

Requires Docker, Node 24+ and pnpm.

```bash
git clone git@github.com:IgrPhillipe/ampere.git
cd ampere
cp app/back/.env.example app/back/.env
cp app/front/.env.example app/front/.env
pnpm install
pnpm --dir app/front install
pnpm dev # database, API and front end; Ctrl+C stops all three
```

App: `http://localhost:5173`. API: `http://localhost:8080/api`, documentation at `/api/docs`.
Variables: [back-end](app/back/.env.example) and [front-end](app/front/.env.example).
Test credentials and commands: [front-end](app/front/README.md).
Local run with JDK 21: [back-end](app/back/README.md).

---

## Deliveries

| Delivery | Date | Status |
| :--- | :--- | :--- |
| [Delivery 01](#delivery-01) | 2026-08-31 | Completed |
| [Delivery 02](#delivery-02) | 2026-09-21 | Completed |
| [Delivery 03](#delivery-03) | 2026-10-19 | Completed |
| [Delivery 04](#delivery-04) | 2026-11-09 | Completed |

Criteria for each delivery: [`docs/cronograma-poo.md`](docs/cronograma-poo.md) (OOP) and [`docs/cronograma-projetos3.md`](docs/cronograma-projetos3.md) (Projetos 3).

### Delivery 01

- **Date:** 2026-08-31
- **Scope:** 7 user stories in BDD, Lo-Fi prototype of both journeys and prototype screencast.

#### Artifacts

| Artifact | Link |
| :--- | :--- |
| User stories | [`docs/produto/user-stories.md`](docs/produto/user-stories.md) |
| Lo-Fi prototype | [Figma](https://www.figma.com/design/gSwTyjY0iSzmDNAe4s6XeE/Prot%C3%B3tipo-LO-FI?node-id=18-4) |
| Prototype screencast | [YouTube](https://youtu.be/OI0QDboGtk4) |

#### User Stories and Screens

| Story | Title | Profile | Hi-Fi prototype screens |
| :---: | :--- | :---: | :--- |
| US01 | [Project and status tracking](docs/produto/user-stories.md#us01-acompanhamento-de-projetos-e-status) | Designer | [H1: My projects](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2037-2)<br>[H1a: Search with no results](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2118-2)<br>[H1b: Details](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2155-2) |
| US02 | [Initial setup of building parameters](docs/produto/user-stories.md#us02-configuração-inicial-dos-parâmetros-da-edificação) | Designer | [H2: New project](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2042-2) |
| US03 | [Real-time registration and validation of consumer units](docs/produto/user-stories.md#us03-cadastro-e-validação-em-tempo-real-de-unidades-consumidoras) | Designer | [H3: Consumer units](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2044-2)<br>[H3a: Add group](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2152-2) |
| US04 | [Step-by-step check of the demand calculation](docs/produto/user-stories.md#us04-conferência-do-cálculo-passo-a-passo-da-demanda) | Designer | [H4: Demand calculation](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2032-2) |
| US05 | [Memorial generation and project submission](docs/produto/user-stories.md#us05-geração-de-memorial-e-envio-do-projeto) | Designer | [H5: Memorial](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2045-2)<br>[H5b: Submission complete](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2147-2) |
| US06 | [Prioritized technical review queue](docs/produto/user-stories.md#us06-fila-de-análise-técnica-priorizada) | Analyst | [H6: Review queue](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2082-2) |
| US07 | [Calculation record audit and findings](docs/produto/user-stories.md#us07-auditoria-de-memória-e-registro-pontual-de-apontamentos) | Analyst | [H7: Project review](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2083-2)<br>[H8: Protocol history](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2085-2) |

---

### Delivery 02

- **Date:** 2026-09-21
- **Scope:** US01 and US02 implemented with a Spring Boot back-end, a React front-end and PostgreSQL.

#### Implemented Stories

##### US01: Project and Status Tracking

> **As an** external designer,  
> **I want** to track all my projects and the status of each one in a central dashboard,  
> **So that** I know exactly which ones require action without relying on email or phone.

| Item | Description |
| :--- | :--- |
| **Delivered** | Listing with name, address, number of consumer units, demand, status and last update<br>Filters by status with counts, preserved in the URL<br>Search by name or protocol<br>Empty state "Nenhum projeto encontrado para os critérios informados" (no project matches the criteria)<br>"Corrigir" (fix) shortcut on rejected projects |
| **Back-end** | [`ProjectController`](app/back/src/main/java/br/com/ampere/controller/ProjectController.java), [`ProjectListing`](app/back/src/main/java/br/com/ampere/service/ProjectListing.java) |
| **Front-end** | [`ProjectsPage`](app/front/src/features/projects/pages/ProjectsPage/ProjectsPage.tsx) |
| **Issues** | [#13](https://github.com/IgrPhillipe/ampere/issues/13), [#19](https://github.com/IgrPhillipe/ampere/issues/19), [#23](https://github.com/IgrPhillipe/ampere/issues/23) |

##### US02: Initial Setup of Building Parameters

> **As an** external designer,  
> **I want** to enter the building parameters only once,  
> **So that** the system itself automatically determines the standard and the tables applied to the calculation, eliminating differences in interpretation.

| Item | Description |
| :--- | :--- |
| **Delivered** | Form for identification and technical parameters<br>Required fields block progress<br>DIS-NOR-053 REV 06 and DIS-NOR-030 REV 07 assigned from the building type, with no manual selection<br>Standard persisted with the project |
| **Back-end** | [`BuildingType`](app/back/src/main/java/br/com/ampere/domain/BuildingType.java) and subclasses, [`ApplicableStandards`](app/back/src/main/java/br/com/ampere/service/ApplicableStandards.java), [`ProjectCreation`](app/back/src/main/java/br/com/ampere/service/ProjectCreation.java) |
| **Front-end** | [`ProjectDataPage`](app/front/src/features/projects/pages/ProjectDataPage/ProjectDataPage.tsx) |
| **Issues** | [#14](https://github.com/IgrPhillipe/ampere/issues/14), [#26](https://github.com/IgrPhillipe/ampere/issues/26), [#30](https://github.com/IgrPhillipe/ampere/issues/30) |

#### OOP Requirements

| Requirement | Where it is met |
| :--- | :--- |
| At least 3 persisted domain classes | `Project`, `BuildingType`, `Standard`, `Finding` and `User` |
| Stories that read from and write to the database | US02 writes the project; US01 reads the listing |
| **Inheritance** | Abstract `BuildingType`, extended by `ResidentialMultifamily`, `NonResidential` and `Mixed` |
| **Polymorphism** | Each subclass overrides `demandRules()`. The applicable standard is derived from these rules, with no conditional by type |
| **Encapsulation** | Private fields, invariants validated in the constructor and no unused setters |
| No automatic code generation | Lombok forbidden. DTOs are `record` and entities have handwritten getters |

#### Artifacts

| Artifact | Link |
| :--- | :--- |
| Implemented stories (POST-IT) | [Implemented stories](#implemented-stories) |
| GitHub Issues screenshot | ![GitHub Issues screenshot](docs/produto/Issues.png) |
| System screencast | [YouTube, part 1](https://youtu.be/YMnBWUuncdQ)<br>[YouTube, part 2](https://youtu.be/6X58x5Wv9ho) |
| Code walkthrough screencast | [YouTube, part 1](https://youtu.be/_4FRXZAnfkg)<br>[YouTube, part 2](https://youtu.be/_nDhOTqJTPY) |

---

### Delivery 03

- **Date:** 2026-10-19
- **Scope:** US03 and US04 in Sprint 2 (2026-09-20 to 2026-09-26); US05 and US06 in Sprint 3 (2026-09-27 to 2026-10-03).
- **Planning:** [`docs/produto/plano-entrega-03.md`](docs/produto/plano-entrega-03.md) and [Delivery 03 milestone](https://github.com/IgrPhillipe/ampere/milestone/2).

#### Implemented Stories

##### US03: Real-Time Registration and Validation of Consumer Units

> **As an** external designer,  
> **I want** to register the consumer units grouped by type and receive instant technical validations,  
> **So that** I can fix inconsistencies before the formal submission.

| Item | Description |
| :--- | :--- |
| **Delivered** | Unit groups by type: residential, common area or commercial loads and electric vehicle charging<br>Status of each group ("validado" (validated), "revisar" (needs checking), "falta dado" (missing data)) according to DIS-NOR-053 and DIS-NOR-030<br>Real-time validation panel, with the pending items that block the calculation and a shortcut to fix them<br>"Calcular demanda" (calculate demand) enabled only with no pending items |
| **Back-end** | [`ConsumerUnitGroup`](app/back/src/main/java/br/com/ampere/domain/ConsumerUnitGroup.java) and subclasses, [`ConsumerUnitGroupController`](app/back/src/main/java/br/com/ampere/controller/ConsumerUnitGroupController.java) |
| **Front-end** | [`ConsumerUnitsPage`](app/front/src/features/projects/pages/ConsumerUnitsPage/ConsumerUnitsPage.tsx) |
| **Issues** | [#53](https://github.com/IgrPhillipe/ampere/issues/53), [#57](https://github.com/IgrPhillipe/ampere/issues/57), [#58](https://github.com/IgrPhillipe/ampere/issues/58), [#68](https://github.com/IgrPhillipe/ampere/issues/68) |

##### US04: Step-by-Step Check of the Demand Calculation

> **As an** external designer,  
> **I want** to view the demand calculation record in step-by-step detail with the normative rule used,  
> **So that** I can audit the sizing and defend it technically.

| Item | Description |
| :--- | :--- |
| **Delivered** | Calculation engine with the demand components Drf, Ds, Dc and Dve and the total demand Ded (DIS-NOR-053 Annex I and DIS-NOR-030)<br>Calculation record per step, with formula, values and applied normative table<br>Traceability panel: calculated demand, minimum by voltage, current, service entrance standard, main breaker and service drop<br>Each calculation stored with the standard revisions and the tables applied at the time<br>Normative tables in the database, registered and approved by different people in the admin area<br>Revision history of each table, with a row comparison<br>Examples 1 and 2 of Annex I of DIS-NOR-053 as regression tests |
| **Back-end** | [`DemandEngine`](app/back/src/main/java/br/com/ampere/domain/DemandEngine.java), [`Calculation`](app/back/src/main/java/br/com/ampere/domain/Calculation.java), [`NormativeTable`](app/back/src/main/java/br/com/ampere/domain/NormativeTable.java), [`DemandCalculationController`](app/back/src/main/java/br/com/ampere/controller/DemandCalculationController.java), [`NormativeTableController`](app/back/src/main/java/br/com/ampere/controller/NormativeTableController.java) |
| **Front-end** | [`CalculationPage`](app/front/src/features/projects/pages/CalculationPage/CalculationPage.tsx), [`NormativeTablesPage`](app/front/src/features/normative-tables/pages/NormativeTablesPage/NormativeTablesPage.tsx) |
| **Issues** | [#54](https://github.com/IgrPhillipe/ampere/issues/54), [#59](https://github.com/IgrPhillipe/ampere/issues/59), [#60](https://github.com/IgrPhillipe/ampere/issues/60), [#68](https://github.com/IgrPhillipe/ampere/issues/68) |

##### US05: Memorial Generation and Project Submission

> **As an** external designer,  
> **I want** to generate the standardized descriptive memorial in the Neoenergia format and validate the document checklist,  
> **So that** the submission happens with no risk of rejection for incomplete documentation.

| Item | Description |
| :--- | :--- |
| **Delivered** | Descriptive demand calculation memorial as a PDF, with on-screen preview and download, in the system's visual identity<br>Check before submission: completed calculation and required attachments (ART (technical responsibility record), single-line diagram and site plan)<br>"Enviar para Análise" (submit for review) enabled only with a complete checklist<br>Submission records the date and changes the status to "Em análise" (under review) |
| **Back-end** | [`SubmissionService`](app/back/src/main/java/br/com/ampere/service/SubmissionService.java), [`SubmissionChecklist`](app/back/src/main/java/br/com/ampere/service/SubmissionChecklist.java), [`ProjectDocument`](app/back/src/main/java/br/com/ampere/domain/ProjectDocument.java), [`MemorialPdfService`](app/back/src/main/java/br/com/ampere/service/MemorialPdfService.java), [`SubmissionController`](app/back/src/main/java/br/com/ampere/controller/SubmissionController.java) |
| **Front-end** | [`MemorialPage`](app/front/src/features/projects/pages/MemorialPage/MemorialPage.tsx), [`ProjectDetailPage`](app/front/src/features/projects/pages/ProjectDetailPage/ProjectDetailPage.tsx) |
| **Issues** | [#55](https://github.com/IgrPhillipe/ampere/issues/55), [#61](https://github.com/IgrPhillipe/ampere/issues/61), [#62](https://github.com/IgrPhillipe/ampere/issues/62) |

##### US06: Prioritized Technical Review Queue

> **As a** Neoenergia analyst,  
> **I want** to view the project queue ordered by due date and pre-validated by the system,  
> **So that** I can prioritize critical cases and focus the review on human technical judgment.

| Item | Description |
| :--- | :--- |
| **Delivered** | Queue of projects under review ordered by the urgency of the 30-day deadline: "atrasado" (overdue), "vence hoje" (due today) or "no prazo" (on time)<br>Indicators at the top: all in the queue, nearing the deadline, above 50 kVA and re-review, which also filter the listing<br>Pre-validation alerts from the last calculation on each project<br>Search by protocol, designer or municipality<br>"Analisar" (review) opens the project review |
| **Back-end** | [`ReviewQueueService`](app/back/src/main/java/br/com/ampere/service/ReviewQueueService.java), [`ReviewQueueListing`](app/back/src/main/java/br/com/ampere/service/ReviewQueueListing.java), [`DeadlineStatus`](app/back/src/main/java/br/com/ampere/domain/DeadlineStatus.java), [`ReviewQueueController`](app/back/src/main/java/br/com/ampere/controller/ReviewQueueController.java) |
| **Front-end** | [`ReviewQueuePage`](app/front/src/features/review-queue/pages/ReviewQueuePage/ReviewQueuePage.tsx) |
| **Issues** | [#56](https://github.com/IgrPhillipe/ampere/issues/56), [#63](https://github.com/IgrPhillipe/ampere/issues/63), [#64](https://github.com/IgrPhillipe/ampere/issues/64) |

#### OOP Requirements

| Requirement | Where it is met |
| :--- | :--- |
| Persisted domain classes | `ConsumerUnitGroup` and subclasses, `Calculation`, `NormativeTable` and `ProjectDocument` |
| Stories that read from and write to the database | US03 writes and reads the groups; US04 reads the published tables and writes the calculation; US05 writes the attachments and the submission; US06 reads the queue of projects under review |
| **Inheritance** | Abstract `ConsumerUnitGroup`, extended by `ResidentialGroup`, `LoadGroup` and `EvChargingGroup` |
| **Polymorphism** | Each subclass overrides `validate()` and `demand()`. `DemandEngine` iterates over the groups with no conditional by type. `DemandComponent` and `LoadCategory` implement the calculation in each constant |
| **Encapsulation** | `NormativeTable` changes state only through `revise`, `publish` and `supersede`, and whoever registers it does not publish it. `Calculation` has no setters |
| No automatic code generation | Lombok forbidden. DTOs are `record` and entities have handwritten getters |

#### Artifacts

| Artifact | Link |
| :--- | :--- |
| Implemented stories (POST-IT) | [Implemented stories](#implemented-stories-1) |
| GitHub Issues screenshot (Sprint 2) | ![GitHub Issues screenshot](docs/produto/Issues-Sprint02.png) |
| GitHub Issues screenshot (Sprint 3) | ![GitHub Issues screenshot](docs/produto/Issues-Sprint03.png) |
| System screencast | [YouTube](https://youtu.be/0YldcnTvi8g) |
| Code walkthrough screencast | [YouTube](https://youtu.be/EUo41qSNQ8I) |

---

### Delivery 04

- **Date:** 2026-11-09
- **Scope:** US07, US08, US09, US12, US18 and US20, in Sprints 4 to 6 (2026-10-04 to 2026-11-01).
- **Planning:** [`docs/produto/plano-entrega-04.md`](docs/produto/plano-entrega-04.md) and [Delivery 04 milestone](https://github.com/IgrPhillipe/ampere/milestone/3).

#### Implemented Stories

##### US07: Calculation Record Audit and Specific Findings

> **As a** Neoenergia analyst,  
> **I want** to check the pre-validated calculation record and register findings linked directly to the step with the error,  
> **So that** the designer fixes only the divergent item without having to redo everything.

| Item | Description |
| :--- | :--- |
| **Delivered** | "Analisar" assigns the project to the analyst, and another analyst cannot take the same project<br>Review with the tabs "Memória de Cálculo" (calculation record), "Unidades Consumidoras" (consumer units), "Documentos" (documents) and "Histórico" (history), and a viewer for the attached PDFs<br>Findings with severity (blocking or adjustment), step, reference to the group, demand component or document, description and standard item<br>An automatic check alert becomes a finding with one click<br>"Aprovar Projeto" (approve project) only with no open blocking finding and "Reprovar com Apontamentos" (reject with findings) only with a finding, both with a written opinion<br>On re-review, "Aceitar Correção" (accept fix) or "Reabrir" (reopen) on each finding |
| **Back-end** | [`Finding`](app/back/src/main/java/br/com/ampere/domain/Finding.java), [`ProjectReviewService`](app/back/src/main/java/br/com/ampere/service/ProjectReviewService.java), [`FindingService`](app/back/src/main/java/br/com/ampere/service/FindingService.java), [`ProjectReviewController`](app/back/src/main/java/br/com/ampere/controller/ProjectReviewController.java), [`FindingController`](app/back/src/main/java/br/com/ampere/controller/FindingController.java) |
| **Front-end** | [`ProjectReviewWorkspace`](app/front/src/features/review-queue/pages/ProjectReviewWorkspace), [`FindingsPanel`](app/front/src/features/review-queue/components/FindingsPanel) |
| **Issues** | [#94](https://github.com/IgrPhillipe/ampere/issues/94), [#95](https://github.com/IgrPhillipe/ampere/issues/95), [#96](https://github.com/IgrPhillipe/ampere/issues/96), [#205](https://github.com/IgrPhillipe/ampere/issues/205) |

##### US08: Protocol Timeline and History

> **As a** Neoenergia analyst,  
> **I want** to consult the protocol's timeline and rework indicators,  
> **So that** I can follow the history of versions and pending items before issuing the final decision.

| Item | Description |
| :--- | :--- |
| **Delivered** | Events recorded on creation, submission, pre-validation, assignment, decision, responses to findings and resubmission<br>Timeline with author, role ("Projetista" (designer), "Analista" (analyst) or "Sistema" (system)), version and date, with the "Mais Recente Primeiro" (newest first) toggle<br>Cycle in days and rework metrics for the protocol<br>History visible to the analyst and to the designer who owns the project |
| **Back-end** | [`ProjectEvent`](app/back/src/main/java/br/com/ampere/domain/ProjectEvent.java), [`ProjectEventService`](app/back/src/main/java/br/com/ampere/service/ProjectEventService.java), [`ProjectHistoryService`](app/back/src/main/java/br/com/ampere/service/ProjectHistoryService.java), [`ProjectRework`](app/back/src/main/java/br/com/ampere/service/ProjectRework.java), [`ProjectHistoryController`](app/back/src/main/java/br/com/ampere/controller/ProjectHistoryController.java) |
| **Front-end** | [`ProjectHistoryPage`](app/front/src/features/projects/pages/ProjectHistoryPage), [`ProjectTimeline`](app/front/src/features/projects/components/ProjectTimeline/ProjectTimeline.tsx), [`ReworkPanel`](app/front/src/features/projects/components/ReworkPanel/ReworkPanel.tsx) |
| **Issues** | [#102](https://github.com/IgrPhillipe/ampere/issues/102), [#103](https://github.com/IgrPhillipe/ampere/issues/103), [#104](https://github.com/IgrPhillipe/ampere/issues/104) |

##### US09: Fixing Findings and Versioned Resubmission

> **As an** external designer,  
> **I want** to access the list of findings from the rejection, fix only the indicated steps and resubmit a new version of the project,  
> **So that** I do not have to redo the process from scratch.

| Item | Description |
| :--- | :--- |
| **Delivered** | "Corrigir", in the listing, opens the findings and the written opinion of the rejection<br>List by severity, with a shortcut to the step and item pointed out, and a finding badge inside the steps<br>A rejected project accepts changes to data, units, calculation and documents again<br>"Corrigido" (fixed) or "Contestar" (dispute) response on each finding, with a required justification when disputing<br>"Reenviar Projeto" (resubmit project) requires a summary of the changes and stays blocked while a blocking finding has no response<br>Resubmission recalculates the demand, increments the version and returns the project to the queue as a re-review |
| **Back-end** | [`Finding`](app/back/src/main/java/br/com/ampere/domain/Finding.java), [`SubmissionService`](app/back/src/main/java/br/com/ampere/service/SubmissionService.java), [`SubmissionChecklist`](app/back/src/main/java/br/com/ampere/service/SubmissionChecklist.java), [`FindingController`](app/back/src/main/java/br/com/ampere/controller/FindingController.java) |
| **Front-end** | [`ProjectOverviewPage`](app/front/src/features/projects/pages/ProjectOverviewPage), [`ProjectFindingsOverview`](app/front/src/features/projects/components/ProjectFindingsOverview/ProjectFindingsOverview.tsx), [`StageFindingsNotice`](app/front/src/features/projects/components/StageFindingsNotice/StageFindingsNotice.tsx) |
| **Issues** | [#97](https://github.com/IgrPhillipe/ampere/issues/97), [#98](https://github.com/IgrPhillipe/ampere/issues/98), [#99](https://github.com/IgrPhillipe/ampere/issues/99) |

##### US12: Project Details and Processing History

> **As an** external designer,  
> **I want** to open any project in my listing and see the summary and the processing history,  
> **So that** I understand where the project stands and what has happened to it without switching between screens.

| Item | Description |
| :--- | :--- |
| **Delivered** | "Ver Projeto" (view project) and "Corrigir" open the single project page<br>Header with responsible technical professional, version, open findings, units, demand and last activity<br>"Projeto enviado em" (project submitted on) banner with the date and protocol<br>Sections with their own URL, editable by the owner in draft or rejected and read-only for everyone else<br>"Histórico" section with the US08 timeline |
| **Back-end** | [`ProjectService`](app/back/src/main/java/br/com/ampere/service/ProjectService.java), [`ProjectSummary`](app/back/src/main/java/br/com/ampere/service/ProjectSummary.java), [`ProjectController`](app/back/src/main/java/br/com/ampere/controller/ProjectController.java) |
| **Front-end** | [`ProjectWorkspace`](app/front/src/features/projects/components/ProjectWorkspace/ProjectWorkspace.tsx), [`ProjectDetailHeader`](app/front/src/features/projects/components/ProjectDetailHeader/ProjectDetailHeader.tsx), [`ProjectOverviewPage`](app/front/src/features/projects/pages/ProjectOverviewPage) |
| **Issues** | [#105](https://github.com/IgrPhillipe/ampere/issues/105), [#106](https://github.com/IgrPhillipe/ampere/issues/106), [#107](https://github.com/IgrPhillipe/ampere/issues/107) |

##### US18: Listing Filters and Sorting

> **As a** designer or analyst,  
> **I want** to filter and sort the listings by the criteria that matter in my work,  
> **So that** I can quickly find the projects I need to handle.

| Item | Description |
| :--- | :--- |
| **Delivered** | "Meus Projetos" (my projects) sorts by name, demand, creation and update, and filters by municipality, period and findings<br>Review queue sorts by deadline, submission, demand and alerts, and filters by analyst and municipality<br>Sorting by column header and filters kept in the URL<br>Removable tags for active filters and "Limpar Filtros" (clear filters)<br>Search, status and sorting in the normative tables<br>Address by CEP (postal code), limited to the area served by Neoenergia Pernambuco, with state and municipality filters |
| **Back-end** | [`ProjectListing`](app/back/src/main/java/br/com/ampere/service/ProjectListing.java), [`ProjectListQuery`](app/back/src/main/java/br/com/ampere/service/ProjectListQuery.java), [`ReviewQueueListing`](app/back/src/main/java/br/com/ampere/service/ReviewQueueListing.java), [`ReviewQueueQuery`](app/back/src/main/java/br/com/ampere/service/ReviewQueueQuery.java), [`NormativeTableQuery`](app/back/src/main/java/br/com/ampere/service/NormativeTableQuery.java), [`ConcessionArea`](app/back/src/main/java/br/com/ampere/domain/ConcessionArea.java) |
| **Front-end** | [`ProjectsPage`](app/front/src/features/projects/pages/ProjectsPage/ProjectsPage.tsx), [`ReviewQueuePage`](app/front/src/features/review-queue/pages/ReviewQueuePage/ReviewQueuePage.tsx), [`NormativeTablesPage`](app/front/src/features/normative-tables/pages/NormativeTablesPage/NormativeTablesPage.tsx) |
| **Issues** | [#108](https://github.com/IgrPhillipe/ampere/issues/108), [#109](https://github.com/IgrPhillipe/ampere/issues/109), [#110](https://github.com/IgrPhillipe/ampere/issues/110), [#177](https://github.com/IgrPhillipe/ampere/issues/177), [#181](https://github.com/IgrPhillipe/ampere/issues/181) |

##### US20: Draft Project Deletion

> **As an** external designer,  
> **I want** to delete draft projects that I will no longer submit,  
> **So that** my listing shows only what is in progress.

| Item | Description |
| :--- | :--- |
| **Delivered** | "Excluir Projeto" (delete project) only for drafts, in the listing and in the project details<br>Confirmation dialog with the name and protocol<br>Listing and counters updated after deletion<br>"Excluir Grupo" (delete group) also asks for confirmation |
| **Back-end** | `DELETE /api/projects/{id}` already existing in [`ProjectController`](app/back/src/main/java/br/com/ampere/controller/ProjectController.java), which deletes in cascade |
| **Front-end** | [`ProjectDeleteDialog`](app/front/src/features/projects/components/ProjectDeleteDialog/ProjectDeleteDialog.tsx), [`ProjectsPage`](app/front/src/features/projects/pages/ProjectsPage/ProjectsPage.tsx) |
| **Issues** | [#100](https://github.com/IgrPhillipe/ampere/issues/100), [#101](https://github.com/IgrPhillipe/ampere/issues/101) |

#### OOP Requirements

| Requirement | Where it is met |
| :--- | :--- |
| Persisted domain classes | `Finding` and `ProjectEvent`, in addition to the previous deliveries |
| Stories that read from and write to the database | US07 writes the assignment, the findings and the decision; US08 writes and reads the events; US09 writes the responses and the new version; US12 reads the summary and the history; US18 reads the filtered listings; US20 deletes the draft |
| **Encapsulation** | `Project` changes status only through `submit`, `approve`, `reject` and `assignReviewer`, with no setter. `Finding` changes only through `publish`, `respond` and `resolve`. `ProjectEvent` is immutable |
| No automatic code generation | Lombok forbidden. DTOs are `record` and entities have handwritten getters |

#### Artifacts

| Artifact | Link |
| :--- | :--- |
| Implemented stories (POST-IT) | [Implemented stories](#implemented-stories-2) |
| GitHub Issues screenshot | Pending |
| Final system screencast | [Youtube](https://youtu.be/uo62ex86vuQ) |
| Code walkthrough screencast | [Youtube](https://youtu.be/QCxPnMIqprI) |

---

## Links

| Area | Link |
| :--- | :--- |
| Deploy (front-end) | [Vercel](https://ampere-virid.vercel.app) |
| Deploy (API) | [Render](https://ampere-4eyz.onrender.com/api) |
| Group site | [Google Sites](https://sites.google.com/cesar.school/ampere) |
| Backlog | [GitHub Project](https://github.com/users/IgrPhillipe/projects/4) |
| Issues | [GitHub Issues](https://github.com/IgrPhillipe/ampere/issues) |
| Project management | [Trello](https://trello.com/b/yd35ygrF/cesar-projetos-3) |
| Ideation | [FigJam](https://www.figma.com/board/H7ZlU9nAbR72LiXVLUBmqo) |
| Discovery | [Figma](https://www.figma.com/files/team/1541129127160121770/project/636750169?fuid=1543015890914897932) |
| Hi-Fi prototype | [Figma](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI) |
| Lo-Fi prototype | [Figma](https://www.figma.com/design/gSwTyjY0iSzmDNAe4s6XeE/Prot%C3%B3tipo-LO-FI?node-id=18-4) |
| Drive | [Google Drive](https://drive.google.com/drive/u/1/folders/13xm3xImWBu0tH-wV9_ENizb65mgrkQ3l) |
| Documentation | [`docs/README.md`](docs/README.md) |
| Process and discovery | [`docs/processo.md`](docs/processo.md) |
| Technical documentation | [`docs/tecnico/README.md`](docs/tecnico/README.md) |
| Back-end | [`app/back/README.md`](app/back/README.md) |
| Front-end | [`app/front/README.md`](app/front/README.md) |
| Projetos 3 schedule | [`docs/cronograma-projetos3.md`](docs/cronograma-projetos3.md) |
| OOP schedule | [`docs/cronograma-poo.md`](docs/cronograma-poo.md) |

---

## Team and Roles

| Name | Role | Email | Joined | Left | LinkedIn | GitHub |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| _Afonso Araujo_ | Data Engineer | ahma@cesar.school | 2026-08-08 | | [LinkedIn](https://www.linkedin.com/in/afonso-araujo-8ab810369/) | [GitHub](https://github.com/araujo1901mx) |
| _André Montenegro_ | FullStack Dev | agmos@cesar.school | 2026-08-08 | | [LinkedIn](https://www.linkedin.com/in/andr%C3%A9-montenegro-420132391/) | [GitHub](https://github.com/andre4383) |
| _Gabriel Boeckmann_ | FullStack Dev | gabs@cesar.school | 2026-09-08 | | [LinkedIn](https://www.linkedin.com/in/gabriel-araujo-boeckmann-e-silva/) | [GitHub](https://github.com/bielabs) |
| _Igor Aragão_ | Tech Lead and FullStack Dev | ipara@cesar.school | 2026-08-08 | | [LinkedIn](https://www.linkedin.com/in/igrphillipe/) | [GitHub](https://github.com/IgrPhillipe) |
| _Jean Augusto_ | FullStack Dev | jasm2@cesar.school | 2026-08-08 | | [LinkedIn](https://www.linkedin.com/in/jean-augusto-0562953b4/) | [GitHub](https://github.com/jeanaugustox) |
| _Kellwen Costa_ | Back-End Dev | kilc@cesar.school | 2026-08-08 | | [LinkedIn](https://www.linkedin.com/in/kellwencosta/) | [GitHub](https://github.com/kellwencosta) |
| _Lucas Gabriel_ | FullStack Dev | lgcs2@cesar.school | 2026-08-08 | | [LinkedIn](https://www.linkedin.com/in/lucasgabrielcs/) | [GitHub](https://github.com/lucasgabrielcs) |
| _Williams Pontes_ | Product Owner and Back-End Dev | jwlp@cesar.school | 2026-08-08 | | [LinkedIn](https://www.linkedin.com/in/williams-pontes/) | [GitHub](https://github.com/WillPontes) |

---

Project for the **Projetos 3** and **Object-Oriented Programming** courses, CESAR School, 2026.2.
Partner company: **Neoenergia Pernambuco** (Iberdrola group).
