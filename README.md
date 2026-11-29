# AMPERE

AMPERE (Automação e Modelagem para Projetos de Energia em Redes Edificadas) automates the electrical demand calculation for buildings with multiple consumer units. It applies Neoenergia Pernambuco's current standards the same way every time, removes misreadings of the standards and records the rule behind every step, cutting project rejections caused by calculation errors.

## Features
- **Project tracking for designers:** a dashboard of every project with its status, filters, search and sorting kept in the URL, a single project page with summary and history, and deletion of drafts
- **Building and consumer unit data:** the building type assigns DIS-NOR-053 REV 06 and DIS-NOR-030 REV 07 automatically, and consumer unit groups (residential, common-area or commercial loads, EV charging) are validated in real time before the calculation unlocks
- **Step-by-step demand calculation:** an engine for the Drf, Ds, Dc and Dve parcels and the total demand Ded (DIS-NOR-053 Annex I and DIS-NOR-030), with the formula, values and normative table of every step, stored with the standard revisions in force at the time
- **Normative tables in the database:** versioned by revision, registered and published by different people, with a row-by-row comparison of each revision
- **Memorial and submission:** a standardized calculation memorial in PDF, digitally signed and carrying a verification code and QR code, a submission checklist (ART, single-line diagram, site plan), and XLSX and CSV exports
- **Analyst review:** a review queue ordered by the 30-day deadline with pre-validation alerts, assignment, findings tied to the calculation step, approval or rejection with an opinion, resubmission with versioning, and a protocol timeline with rework metrics

## Tech Stack
- **Backend:** Java 21, Spring Boot 4.1, Spring Data JPA, Spring Security (JWT), springdoc OpenAPI, OpenPDF, Bouncy Castle, ZXing, Apache POI
- **Database:** PostgreSQL 16, with normative tables versioned by revision
- **Frontend:** React 19, Vite 8, TypeScript 6, TanStack Router, Query and Table, Zustand, Zod, React Hook Form, ky, Tailwind CSS 4, shadcn/ui on Base UI
- **Testing:** Spring Boot Test, Vitest, Testing Library, MSW
- **Tooling:** Maven, Spotless, pnpm, Biome, ESLint, Husky, Docker Compose
- **Infra:** Vercel (front-end), Render (API and database), GitHub Actions
- **Design and management:** Figma (Lo-Fi and Hi-Fi prototypes of both profiles), Trello and GitHub Issues (backlog and weekly tracking), Markdown docs versioned with the code

## Getting Started

### Prerequisites
- Docker, for PostgreSQL and the API (JDK 21 to run the API outside a container)
- Node.js 24 or later, pnpm 10

### Installation
```bash
git clone git@github.com:IgrPhillipe/ampere.git
cd ampere
cp app/back/.env.example app/back/.env
cp app/front/.env.example app/front/.env
pnpm install
pnpm --dir app/front install
```

### Running
Everything together: the root brings up the database, the API and the front-end in one terminal, and `Ctrl+C` stops all three.

```bash
pnpm dev
```

Or each layer on its own. The front-end talks to the real API, and the API persists the domain classes in PostgreSQL.

```bash
cd app/back && docker compose up     # API at http://localhost:8080/api, docs at /api/docs
cd app/front && pnpm dev             # front-end at http://localhost:5173, proxies /api to the back-end
```

With JDK 21, the API also runs locally against the containerized database: `docker compose up -d db` then `./mvnw spring-boot:run`.

Other commands:
- `./mvnw clean verify` (in `app/back`): compiles, checks formatting and runs the tests; needs PostgreSQL with the `ampere_test` database
- `./mvnw spotless:apply` (in `app/back`): formats the code, required before a PR
- `pnpm test`, `pnpm lint`, `pnpm build` and `pnpm validate` (in `app/front`)

Development users, test credentials, authentication and API details are in [`app/back/README.md`](app/back/README.md) and [`app/front/README.md`](app/front/README.md); the demo scenarios are in [`docs/produto/dados-de-demonstracao.md`](docs/produto/dados-de-demonstracao.md). Contribution rules are in [CONTRIBUTING.md](CONTRIBUTING.md).

## Project Structure
```text
app/back/        Spring Boot API and demand calculation engine
app/front/       React interface for designers, analysts and administrators
docs/negocio/    challenge, root cause, benchmarking, stakeholders, submission process
docs/produto/    user stories, objectives, delivery plans, demo data
docs/tecnico/    standards, calculation engine, conventions, document signing
docs/uso-de-ia/  AI usage log
.github/         CI and pull request template
```

Documentation by layer: [`app/back/README.md`](app/back/README.md), [`app/front/README.md`](app/front/README.md), [`docs/tecnico/README.md`](docs/tecnico/README.md) and the index in [`docs/README.md`](docs/README.md). The docs are in Portuguese.

### Discovery and Analysis

The project has three phases: Immersion, Ideation and MVP Development ([`docs/processo.md`](docs/processo.md)). Immersion is complete and produced these documents:

| Document | Content |
| :--- | :--- |
| [Challenge premises](docs/negocio/premissas-desafio.md) | The challenge presented by Neoenergia PE: problem, impact and proposed solution |
| [Root cause analysis](docs/negocio/analise-causa-raiz.md) | 5 Whys and Ishikawa on project rejections |
| [Benchmarking](docs/negocio/benchmarking.md) | COPEL, CEMIG, Enel, CPFL and AltoQi compared on 9 criteria. None combines calculation and approval |
| [Project objectives](docs/produto/objetivos-projeto.md) | MVP goals and how they relate to discovery |
| [Stakeholder map](docs/negocio/mapa-stakeholders.md) | Affected actors, by proximity to the problem and position inside or outside Neoenergia |
| [Submission process](docs/negocio/processo-submissao.md) | Current flow for submitting, reviewing and returning a project |
| [Normative sources](docs/tecnico/fontes-normativas.md) | DIS-NOR-053, DIS-NOR-030, calculation methodology and revisions |
| [Open questions](docs/produto/questoes-em-aberto.md) | Pending decisions to turn objectives into requirements |

## Context
Built for the **Projetos 3** and **Programação Orientada a Objetos** (Object-Oriented Programming) courses at CESAR School, 2026.2, with **Neoenergia Pernambuco** (Iberdrola group) as partner company.

Neoenergia Pernambuco receives about 1,400 electrical projects a year for buildings with multiple consumer units, and about 50% are rejected for errors in the demand calculation. The complexity of the tables, parameters and normative rules leads both clients and review teams into mistakes. Details in [`docs/negocio/premissas-desafio.md`](docs/negocio/premissas-desafio.md).

### Deploy

| Environment | URL |
| :--- | :--- |
| Front-end | https://ampere-virid.vercel.app |
| Back-end (API) | https://ampere-4eyz.onrender.com/api |

### Deliveries

| Delivery | Date | Status |
| :--- | :--- | :--- |
| [Delivery 01](#delivery-01) | 2026-08-31 | Done |
| [Delivery 02](#delivery-02) | 2026-09-21 | Done |
| [Delivery 03](#delivery-03) | 2026-10-19 | Done |
| [Delivery 04](#delivery-04) | 2026-11-09 | Done |

Criteria for each delivery: [`docs/cronograma-poo.md`](docs/cronograma-poo.md) (POO) and [`docs/cronograma-projetos3.md`](docs/cronograma-projetos3.md) (Projetos 3).

#### Delivery 01

- **Date:** 2026-08-31
- **Scope:** 7 user stories in BDD, a Lo-Fi prototype of both journeys and a screencast of the prototype.

| Artifact | Link |
| :--- | :--- |
| User stories | [`docs/produto/user-stories.md`](docs/produto/user-stories.md) |
| Lo-Fi prototype | [Figma](https://www.figma.com/design/gSwTyjY0iSzmDNAe4s6XeE/Prot%C3%B3tipo-LO-FI?node-id=18-4) |
| Prototype screencast | [YouTube](https://youtu.be/OI0QDboGtk4) |

Stories and screens:

| Story | Title | Profile | Screens in the Hi-Fi prototype |
| :---: | :--- | :---: | :--- |
| US01 | [Project and status tracking](docs/produto/user-stories.md#us01-acompanhamento-de-projetos-e-status) | Designer | [H1: My projects](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2037-2)<br>[H1a: Search with no results](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2118-2)<br>[H1b: Details](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2155-2) |
| US02 | [Initial setup of the building parameters](docs/produto/user-stories.md#us02-configuração-inicial-dos-parâmetros-da-edificação) | Designer | [H2: New project](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2042-2) |
| US03 | [Registration and real-time validation of consumer units](docs/produto/user-stories.md#us03-cadastro-e-validação-em-tempo-real-de-unidades-consumidoras) | Designer | [H3: Consumer units](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2044-2)<br>[H3a: Add group](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2152-2) |
| US04 | [Step-by-step review of the demand calculation](docs/produto/user-stories.md#us04-conferência-do-cálculo-passo-a-passo-da-demanda) | Designer | [H4: Demand calculation](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2032-2) |
| US05 | [Memorial generation and project submission](docs/produto/user-stories.md#us05-geração-de-memorial-e-envio-do-projeto) | Designer | [H5: Memorial](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2045-2)<br>[H5b: Submission complete](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2147-2) |
| US06 | [Prioritized technical review queue](docs/produto/user-stories.md#us06-fila-de-análise-técnica-priorizada) | Analyst | [H6: Review queue](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2082-2) |
| US07 | [Calculation audit and findings](docs/produto/user-stories.md#us07-auditoria-de-memória-e-registro-pontual-de-apontamentos) | Analyst | [H7: Project review](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2083-2)<br>[H8: Protocol history](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI?node-id=2085-2) |

#### Delivery 02

- **Date:** 2026-09-21
- **Scope:** US01 and US02 implemented with a Spring Boot back-end, a React front-end and PostgreSQL.

##### US01: Project and Status Tracking

> **As** an external designer,
> **I want** to track all my projects and the status of each one on a central dashboard,
> **So that** I know exactly which ones need action without relying on email or phone.

| Item | Description |
| :--- | :--- |
| **Delivered** | List with name, address, number of consumer units, demand, status and last update<br>Status filters with counts, kept in the URL<br>Search by name or protocol<br>Empty state "No project found for the given criteria"<br>"Fix" shortcut on rejected projects |
| **Back-end** | [`ProjectController`](app/back/src/main/java/br/com/ampere/controller/ProjectController.java), [`ProjectListing`](app/back/src/main/java/br/com/ampere/service/ProjectListing.java) |
| **Front-end** | [`ProjectsPage`](app/front/src/features/projects/pages/ProjectsPage/ProjectsPage.tsx) |
| **Issues** | [#13](https://github.com/IgrPhillipe/ampere/issues/13), [#19](https://github.com/IgrPhillipe/ampere/issues/19), [#23](https://github.com/IgrPhillipe/ampere/issues/23) |

##### US02: Initial Setup of the Building Parameters

> **As** an external designer,
> **I want** to enter the building parameters only once,
> **So that** the system itself determines the standard and tables that apply to the calculation, removing divergent interpretations.

| Item | Description |
| :--- | :--- |
| **Delivered** | Identification and technical parameters form<br>Required fields block progress<br>DIS-NOR-053 REV 06 and DIS-NOR-030 REV 07 assigned from the building type, with no manual selection<br>Standard persisted with the project |
| **Back-end** | [`BuildingType`](app/back/src/main/java/br/com/ampere/domain/BuildingType.java) and subclasses, [`ApplicableStandards`](app/back/src/main/java/br/com/ampere/service/ApplicableStandards.java), [`ProjectCreation`](app/back/src/main/java/br/com/ampere/service/ProjectCreation.java) |
| **Front-end** | [`ProjectDataPage`](app/front/src/features/projects/pages/ProjectDataPage/ProjectDataPage.tsx) |
| **Issues** | [#14](https://github.com/IgrPhillipe/ampere/issues/14), [#26](https://github.com/IgrPhillipe/ampere/issues/26), [#30](https://github.com/IgrPhillipe/ampere/issues/30) |

##### OOP Requirements

| Requirement | Where it is met |
| :--- | :--- |
| At least 3 persisted domain classes | `Project`, `BuildingType`, `Standard`, `Finding` and `User` |
| Stories that read from and write to the database | US02 saves the project; US01 reads the list |
| **Inheritance** | Abstract `BuildingType`, extended by `ResidentialMultifamily`, `NonResidential` and `Mixed` |
| **Polymorphism** | Each subclass overrides `demandRules()`. The applicable standard is derived from those rules, with no conditional per type |
| **Encapsulation** | Private fields, invariants validated in the constructor and no unused setter |
| No code generation | Lombok is forbidden. DTOs are `record`s and entities have hand-written getters |

##### Artifacts

| Artifact | Link |
| :--- | :--- |
| Implemented stories (POST-IT) | [Delivery 02](#delivery-02) |
| GitHub Issues screenshot | ![GitHub Issues screenshot](docs/produto/Issues.png) |
| System screencast | [YouTube, part 1](https://youtu.be/YMnBWUuncdQ)<br>[YouTube, part 2](https://youtu.be/6X58x5Wv9ho) |
| Code walkthrough screencast | [YouTube, part 1](https://youtu.be/_4FRXZAnfkg)<br>[YouTube, part 2](https://youtu.be/_nDhOTqJTPY) |

#### Delivery 03

- **Date:** 2026-10-19
- **Scope:** US03 and US04 in Sprint 2 (2026-09-20 to 2026-09-26); US05 and US06 in Sprint 3 (2026-09-27 to 2026-10-03).
- **Planning:** [`docs/produto/plano-entrega-03.md`](docs/produto/plano-entrega-03.md) and the [Entrega 03 milestone](https://github.com/IgrPhillipe/ampere/milestone/2).

##### US03: Registration and Real-Time Validation of Consumer Units

> **As** an external designer,
> **I want** to register the consumer units grouped by type and get instant technical validation,
> **So that** I can fix inconsistencies before the formal submission.

| Item | Description |
| :--- | :--- |
| **Delivered** | Unit groups by type: residential, common-area or commercial loads, and electric vehicle charging<br>Status of each group (validated, review, missing data) according to DIS-NOR-053 and DIS-NOR-030<br>Real-time validation panel with the issues that block the calculation and a shortcut to fix them<br>"Calculate demand" enabled only with no pending issues |
| **Back-end** | [`ConsumerUnitGroup`](app/back/src/main/java/br/com/ampere/domain/ConsumerUnitGroup.java) and subclasses, [`ConsumerUnitGroupController`](app/back/src/main/java/br/com/ampere/controller/ConsumerUnitGroupController.java) |
| **Front-end** | [`ConsumerUnitsPage`](app/front/src/features/projects/pages/ConsumerUnitsPage/ConsumerUnitsPage.tsx) |
| **Issues** | [#53](https://github.com/IgrPhillipe/ampere/issues/53), [#57](https://github.com/IgrPhillipe/ampere/issues/57), [#58](https://github.com/IgrPhillipe/ampere/issues/58), [#68](https://github.com/IgrPhillipe/ampere/issues/68) |

##### US04: Step-by-Step Review of the Demand Calculation

> **As** an external designer,
> **I want** to see the demand calculation report step by step, with the normative rule used,
> **So that** I can audit the sizing and back it up technically.

| Item | Description |
| :--- | :--- |
| **Delivered** | Calculation engine with the Drf, Ds, Dc and Dve parcels and the total demand Ded (DIS-NOR-053 Annex I and DIS-NOR-030)<br>Calculation report per step, with formula, values and the normative table applied<br>Traceability panel: calculated demand, minimum per voltage, current, service entrance standard, main protection and service drop<br>Each calculation stored with the standard revisions and tables applied at the time<br>Normative tables in the database, registered and approved by different people in the admin area<br>Revision history of each table, with a row comparison<br>Examples 1 and 2 of DIS-NOR-053 Annex I as regression tests |
| **Back-end** | [`DemandEngine`](app/back/src/main/java/br/com/ampere/domain/DemandEngine.java), [`Calculation`](app/back/src/main/java/br/com/ampere/domain/Calculation.java), [`NormativeTable`](app/back/src/main/java/br/com/ampere/domain/NormativeTable.java), [`DemandCalculationController`](app/back/src/main/java/br/com/ampere/controller/DemandCalculationController.java), [`NormativeTableController`](app/back/src/main/java/br/com/ampere/controller/NormativeTableController.java) |
| **Front-end** | [`CalculationPage`](app/front/src/features/projects/pages/CalculationPage/CalculationPage.tsx), [`NormativeTablesPage`](app/front/src/features/normative-tables/pages/NormativeTablesPage/NormativeTablesPage.tsx) |
| **Issues** | [#54](https://github.com/IgrPhillipe/ampere/issues/54), [#59](https://github.com/IgrPhillipe/ampere/issues/59), [#60](https://github.com/IgrPhillipe/ampere/issues/60), [#68](https://github.com/IgrPhillipe/ampere/issues/68) |

##### US05: Memorial Generation and Project Submission

> **As** an external designer,
> **I want** to generate the standardized descriptive memorial in Neoenergia's format and validate the document checklist,
> **So that** the submission carries no risk of rejection for incomplete documentation.

| Item | Description |
| :--- | :--- |
| **Delivered** | Descriptive memorial of the demand calculation in PDF, with on-screen preview and download, in the system's visual identity<br>Check before submission: calculation complete and required attachments (ART, single-line diagram and site plan)<br>"Submit for Review" enabled only with the checklist complete<br>Submission records the date and changes the status to "Under review" |
| **Back-end** | [`SubmissionService`](app/back/src/main/java/br/com/ampere/service/SubmissionService.java), [`SubmissionChecklist`](app/back/src/main/java/br/com/ampere/service/SubmissionChecklist.java), [`ProjectDocument`](app/back/src/main/java/br/com/ampere/domain/ProjectDocument.java), [`MemorialPdfService`](app/back/src/main/java/br/com/ampere/service/MemorialPdfService.java), [`SubmissionController`](app/back/src/main/java/br/com/ampere/controller/SubmissionController.java) |
| **Front-end** | [`MemorialPage`](app/front/src/features/projects/pages/MemorialPage/MemorialPage.tsx), [`ProjectDetailPage`](app/front/src/features/projects/pages/ProjectDetailPage/ProjectDetailPage.tsx) |
| **Issues** | [#55](https://github.com/IgrPhillipe/ampere/issues/55), [#61](https://github.com/IgrPhillipe/ampere/issues/61), [#62](https://github.com/IgrPhillipe/ampere/issues/62) |

##### US06: Prioritized Technical Review Queue

> **As** a Neoenergia analyst,
> **I want** to see the queue of projects ordered by due date and pre-validated by the system,
> **So that** I can prioritize critical cases and focus the review on human technical judgment.

| Item | Description |
| :--- | :--- |
| **Delivered** | Queue of projects under review ordered by the urgency of the 30-day deadline: overdue, due today or on time<br>Indicators at the top (all in queue, deadline approaching, above 50 kVA, re-review) that also filter the list<br>Pre-validation alerts from each project's latest calculation<br>Search by protocol, designer or municipality<br>"Review" opens the project review |
| **Back-end** | [`ReviewQueueService`](app/back/src/main/java/br/com/ampere/service/ReviewQueueService.java), [`ReviewQueueListing`](app/back/src/main/java/br/com/ampere/service/ReviewQueueListing.java), [`DeadlineStatus`](app/back/src/main/java/br/com/ampere/domain/DeadlineStatus.java), [`ReviewQueueController`](app/back/src/main/java/br/com/ampere/controller/ReviewQueueController.java) |
| **Front-end** | [`ReviewQueuePage`](app/front/src/features/review-queue/pages/ReviewQueuePage/ReviewQueuePage.tsx) |
| **Issues** | [#56](https://github.com/IgrPhillipe/ampere/issues/56), [#63](https://github.com/IgrPhillipe/ampere/issues/63), [#64](https://github.com/IgrPhillipe/ampere/issues/64) |

##### OOP Requirements

| Requirement | Where it is met |
| :--- | :--- |
| Persisted domain classes | `ConsumerUnitGroup` and subclasses, `Calculation`, `NormativeTable` and `ProjectDocument` |
| Stories that read from and write to the database | US03 saves and reads the groups; US04 reads the published tables and saves the calculation; US05 saves the attachments and the submission; US06 reads the queue of projects under review |
| **Inheritance** | Abstract `ConsumerUnitGroup`, extended by `ResidentialGroup`, `LoadGroup` and `EvChargingGroup` |
| **Polymorphism** | Each subclass overrides `validate()` and `demand()`. `DemandEngine` walks the groups with no conditional per type. `DemandComponent` and `LoadCategory` implement the calculation in each constant |
| **Encapsulation** | `NormativeTable` changes state only through `revise`, `publish` and `supersede`, and whoever registers it does not publish it. `Calculation` has no setters |
| No code generation | Lombok is forbidden. DTOs are `record`s and entities have hand-written getters |

##### Artifacts

| Artifact | Link |
| :--- | :--- |
| Implemented stories (POST-IT) | [Delivery 03](#delivery-03) |
| GitHub Issues screenshot (Sprint 2) | ![GitHub Issues screenshot](docs/produto/Issues-Sprint02.png) |
| GitHub Issues screenshot (Sprint 3) | ![GitHub Issues screenshot](docs/produto/Issues-Sprint03.png) |
| System screencast | [YouTube](https://youtu.be/0YldcnTvi8g) |
| Code walkthrough screencast | [YouTube](https://youtu.be/EUo41qSNQ8I) |

#### Delivery 04

- **Date:** 2026-11-09
- **Scope:** US07, US08, US09, US12, US18 and US20, in Sprints 4 to 6 (2026-10-04 to 2026-11-01).
- **Planning:** [`docs/produto/plano-entrega-04.md`](docs/produto/plano-entrega-04.md) and the [Entrega 04 milestone](https://github.com/IgrPhillipe/ampere/milestone/3).

##### US07: Calculation Audit and Findings

> **As** a Neoenergia analyst,
> **I want** to check the pre-validated calculation report and record findings tied directly to the step with the error,
> **So that** the designer fixes only the divergent item without redoing everything.

| Item | Description |
| :--- | :--- |
| **Delivered** | "Review" assigns the project to the analyst, and another analyst cannot take the same project<br>Review with the Calculation Report, Consumer Units, Documents and History tabs, and a viewer for the attached PDFs<br>Findings with severity (blocking or adjustment), step, reference to the group, parcel or document, description and standard item<br>An automatic check alert becomes a finding in one click<br>"Approve Project" only with no open blocking finding and "Reject with Findings" only with a finding, both with an opinion<br>On re-review, "Accept Fix" or "Reopen" on each finding |
| **Back-end** | [`Finding`](app/back/src/main/java/br/com/ampere/domain/Finding.java), [`ProjectReviewService`](app/back/src/main/java/br/com/ampere/service/ProjectReviewService.java), [`FindingService`](app/back/src/main/java/br/com/ampere/service/FindingService.java), [`ProjectReviewController`](app/back/src/main/java/br/com/ampere/controller/ProjectReviewController.java), [`FindingController`](app/back/src/main/java/br/com/ampere/controller/FindingController.java) |
| **Front-end** | [`ProjectReviewWorkspace`](app/front/src/features/review-queue/pages/ProjectReviewWorkspace), [`FindingsPanel`](app/front/src/features/review-queue/components/FindingsPanel) |
| **Issues** | [#94](https://github.com/IgrPhillipe/ampere/issues/94), [#95](https://github.com/IgrPhillipe/ampere/issues/95), [#96](https://github.com/IgrPhillipe/ampere/issues/96), [#205](https://github.com/IgrPhillipe/ampere/issues/205) |

##### US08: Protocol Timeline and History

> **As** a Neoenergia analyst,
> **I want** to see the protocol's timeline and rework indicators,
> **So that** I can follow the history of versions and pending issues before issuing the final decision.

| Item | Description |
| :--- | :--- |
| **Delivered** | Events recorded on creation, submission, pre-validation, assignment, decision, finding responses and resubmission<br>Timeline with author, role (Designer, Analyst or System), version and date, with a "Newest First" toggle<br>Cycle in days and rework metrics for the protocol<br>History visible to the analyst and to the designer who owns the project |
| **Back-end** | [`ProjectEvent`](app/back/src/main/java/br/com/ampere/domain/ProjectEvent.java), [`ProjectEventService`](app/back/src/main/java/br/com/ampere/service/ProjectEventService.java), [`ProjectHistoryService`](app/back/src/main/java/br/com/ampere/service/ProjectHistoryService.java), [`ProjectRework`](app/back/src/main/java/br/com/ampere/service/ProjectRework.java), [`ProjectHistoryController`](app/back/src/main/java/br/com/ampere/controller/ProjectHistoryController.java) |
| **Front-end** | [`ProjectHistoryPage`](app/front/src/features/projects/pages/ProjectHistoryPage), [`ProjectTimeline`](app/front/src/features/projects/components/ProjectTimeline/ProjectTimeline.tsx), [`ReworkPanel`](app/front/src/features/projects/components/ReworkPanel/ReworkPanel.tsx) |
| **Issues** | [#102](https://github.com/IgrPhillipe/ampere/issues/102), [#103](https://github.com/IgrPhillipe/ampere/issues/103), [#104](https://github.com/IgrPhillipe/ampere/issues/104) |

##### US09: Fixing Findings and Resubmitting with Versioning

> **As** an external designer,
> **I want** to open the list of findings from the rejection, fix only the steps pointed out and resubmit a new version of the project,
> **So that** I do not have to start the process over.

| Item | Description |
| :--- | :--- |
| **Delivered** | "Fix", on the list, opens the findings and the rejection opinion<br>List by severity, with a shortcut to the step and item pointed out, and a finding badge inside the steps<br>A rejected project accepts changes to data, units, calculation and documents again<br>"Fixed" or "Contest" response on each finding, with a required justification when contesting<br>"Resubmit Project" requires a summary of changes and stays blocked while a blocking finding has no response<br>Resubmission recalculates the demand, increments the version and returns the project to the queue as a re-review |
| **Back-end** | [`Finding`](app/back/src/main/java/br/com/ampere/domain/Finding.java), [`SubmissionService`](app/back/src/main/java/br/com/ampere/service/SubmissionService.java), [`SubmissionChecklist`](app/back/src/main/java/br/com/ampere/service/SubmissionChecklist.java), [`FindingController`](app/back/src/main/java/br/com/ampere/controller/FindingController.java) |
| **Front-end** | [`ProjectOverviewPage`](app/front/src/features/projects/pages/ProjectOverviewPage), [`ProjectFindingsOverview`](app/front/src/features/projects/components/ProjectFindingsOverview/ProjectFindingsOverview.tsx), [`StageFindingsNotice`](app/front/src/features/projects/components/StageFindingsNotice/StageFindingsNotice.tsx) |
| **Issues** | [#97](https://github.com/IgrPhillipe/ampere/issues/97), [#98](https://github.com/IgrPhillipe/ampere/issues/98), [#99](https://github.com/IgrPhillipe/ampere/issues/99) |

##### US12: Project Detail and Handling History

> **As** an external designer,
> **I want** to open any project on my list and see its summary and handling history,
> **So that** I understand where the project stands and what happened to it without switching screens.

| Item | Description |
| :--- | :--- |
| **Delivered** | "View Project" and "Fix" open the single project page<br>Header with technical lead, version, open findings, units, demand and last activity<br>"Project submitted on" banner with the date and the protocol<br>Sections with their own URL, editable by the owner while draft or rejected and read-only for everyone else<br>"History" section with the US08 timeline |
| **Back-end** | [`ProjectService`](app/back/src/main/java/br/com/ampere/service/ProjectService.java), [`ProjectSummary`](app/back/src/main/java/br/com/ampere/service/ProjectSummary.java), [`ProjectController`](app/back/src/main/java/br/com/ampere/controller/ProjectController.java) |
| **Front-end** | [`ProjectWorkspace`](app/front/src/features/projects/components/ProjectWorkspace/ProjectWorkspace.tsx), [`ProjectDetailHeader`](app/front/src/features/projects/components/ProjectDetailHeader/ProjectDetailHeader.tsx), [`ProjectOverviewPage`](app/front/src/features/projects/pages/ProjectOverviewPage) |
| **Issues** | [#105](https://github.com/IgrPhillipe/ampere/issues/105), [#106](https://github.com/IgrPhillipe/ampere/issues/106), [#107](https://github.com/IgrPhillipe/ampere/issues/107) |

##### US18: List Filters and Sorting

> **As** a designer or analyst,
> **I want** to filter and sort the lists by the criteria that matter in my work,
> **So that** I quickly find the projects I need to handle.

| Item | Description |
| :--- | :--- |
| **Delivered** | "My Projects" sorts by name, demand, creation and update, and filters by municipality, period and findings<br>The review queue sorts by deadline, submission, demand and alerts, and filters by analyst and municipality<br>Sorting from the column headers and filters kept in the URL<br>Removable tags for active filters and "Clear Filters"<br>Search, status and sorting on the normative tables<br>Address by postal code (CEP), limited to the area served by Neoenergia Pernambuco, with state and municipality filters |
| **Back-end** | [`ProjectListing`](app/back/src/main/java/br/com/ampere/service/ProjectListing.java), [`ProjectListQuery`](app/back/src/main/java/br/com/ampere/service/ProjectListQuery.java), [`ReviewQueueListing`](app/back/src/main/java/br/com/ampere/service/ReviewQueueListing.java), [`ReviewQueueQuery`](app/back/src/main/java/br/com/ampere/service/ReviewQueueQuery.java), [`NormativeTableQuery`](app/back/src/main/java/br/com/ampere/service/NormativeTableQuery.java), [`ConcessionArea`](app/back/src/main/java/br/com/ampere/domain/ConcessionArea.java) |
| **Front-end** | [`ProjectsPage`](app/front/src/features/projects/pages/ProjectsPage/ProjectsPage.tsx), [`ReviewQueuePage`](app/front/src/features/review-queue/pages/ReviewQueuePage/ReviewQueuePage.tsx), [`NormativeTablesPage`](app/front/src/features/normative-tables/pages/NormativeTablesPage/NormativeTablesPage.tsx) |
| **Issues** | [#108](https://github.com/IgrPhillipe/ampere/issues/108), [#109](https://github.com/IgrPhillipe/ampere/issues/109), [#110](https://github.com/IgrPhillipe/ampere/issues/110), [#177](https://github.com/IgrPhillipe/ampere/issues/177), [#181](https://github.com/IgrPhillipe/ampere/issues/181) |

##### US20: Deleting a Draft Project

> **As** an external designer,
> **I want** to delete draft projects I will no longer submit,
> **So that** my list shows only what is in progress.

| Item | Description |
| :--- | :--- |
| **Delivered** | "Delete Project" only for drafts, on the list and on the project detail<br>Confirmation dialog with the name and the protocol<br>List and counters updated after deletion<br>"Delete Group" also asks for confirmation |
| **Back-end** | The existing `DELETE /api/projects/{id}` in [`ProjectController`](app/back/src/main/java/br/com/ampere/controller/ProjectController.java), which deletes in cascade |
| **Front-end** | [`ProjectDeleteDialog`](app/front/src/features/projects/components/ProjectDeleteDialog/ProjectDeleteDialog.tsx), [`ProjectsPage`](app/front/src/features/projects/pages/ProjectsPage/ProjectsPage.tsx) |
| **Issues** | [#100](https://github.com/IgrPhillipe/ampere/issues/100), [#101](https://github.com/IgrPhillipe/ampere/issues/101) |

##### OOP Requirements

| Requirement | Where it is met |
| :--- | :--- |
| Persisted domain classes | `Finding` and `ProjectEvent`, plus those of earlier deliveries |
| Stories that read from and write to the database | US07 saves the assignment, the findings and the decision; US08 saves and reads the events; US09 saves the responses and the new version; US12 reads the summary and the history; US18 reads the filtered lists; US20 deletes the draft |
| **Encapsulation** | `Project` changes status only through `submit`, `approve`, `reject` and `assignReviewer`, with no setter. `Finding` changes only through `publish`, `respond` and `resolve`. `ProjectEvent` is immutable |
| No code generation | Lombok is forbidden. DTOs are `record`s and entities have hand-written getters |

##### Artifacts

| Artifact | Link |
| :--- | :--- |
| Implemented stories (POST-IT) | [Delivery 04](#delivery-04) |
| GitHub Issues screenshot | Pending |
| Final system screencast | [YouTube](https://youtu.be/uo62ex86vuQ) |
| Code walkthrough screencast | [YouTube](https://youtu.be/QCxPnMIqprI) |

### Links

| Area | Link |
| :--- | :--- |
| Deploy (front-end) | [Vercel](https://ampere-virid.vercel.app) |
| Deploy (API) | [Render](https://ampere-4eyz.onrender.com/api) |
| Team site | [Google Sites](https://sites.google.com/cesar.school/site-grupo-4/) |
| Backlog | [GitHub Project](https://github.com/users/IgrPhillipe/projects/4) |
| Issues | [GitHub Issues](https://github.com/IgrPhillipe/ampere/issues) |
| Project management | [Trello](https://trello.com/b/yd35ygrF/cesar-projetos-3) |
| Ideation | [FigJam](https://www.figma.com/board/H7ZlU9nAbR72LiXVLUBmqo) |
| Discovery | [Figma](https://www.figma.com/files/team/1541129127160121770/project/636750169?fuid=1543015890914897932) |
| Hi-Fi prototype | [Figma](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI) |
| Lo-Fi prototype | [Figma](https://www.figma.com/design/gSwTyjY0iSzmDNAe4s6XeE/Prot%C3%B3tipo-LO-FI?node-id=18-4) |
| Drive | [Google Drive](https://drive.google.com/drive/u/1/folders/13xm3xImWBu0tH-wV9_ENizb65mgrkQ3l) |
| Projetos 3 schedule | [`docs/cronograma-projetos3.md`](docs/cronograma-projetos3.md) |
| POO schedule | [`docs/cronograma-poo.md`](docs/cronograma-poo.md) |

### Team and Roles

| Name | Role | Email | Joined | Left | LinkedIn | GitHub |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| _Afonso Araujo_ | Data Engineer | ahma@cesar.school | 2026-08-08 | | [LinkedIn](https://www.linkedin.com/in/afonso-araujo-8ab810369/) | [GitHub](https://github.com/araujo1901mx) |
| _André Montenegro_ | Full-Stack Developer | agmos@cesar.school | 2026-08-08 | | [LinkedIn](https://www.linkedin.com/in/andr%C3%A9-montenegro-420132391/) | [GitHub](https://github.com/andre4383) |
| _Gabriel Boeckmann_ | Full-Stack Developer | gabs@cesar.school | 2026-09-08 | | [LinkedIn](https://www.linkedin.com/in/gabriel-araujo-boeckmann-e-silva/) | [GitHub](https://github.com/bielabs) |
| _Igor Aragão_ | Tech Lead and Full-Stack Developer | ipara@cesar.school | 2026-08-08 | | [LinkedIn](https://www.linkedin.com/in/igrphillipe/) | [GitHub](https://github.com/IgrPhillipe) |
| _Jean Augusto_ | Full-Stack Developer | jasm2@cesar.school | 2026-08-08 | | [LinkedIn](https://www.linkedin.com/in/jean-augusto-0562953b4/) | [GitHub](https://github.com/jeanaugustox) |
| _Kellwen Costa_ | Back-End Developer | kilc@cesar.school | 2026-08-08 | | [LinkedIn](https://www.linkedin.com/in/kellwencosta/) | [GitHub](https://github.com/kellwencosta) |
| _Lucas Gabriel_ | Full-Stack Developer | lgcs2@cesar.school | 2026-08-08 | | [LinkedIn](https://www.linkedin.com/in/lucasgabrielcs/) | [GitHub](https://github.com/lucasgabrielcs) |
| _Williams Pontes_ | Product Owner and Back-End Developer | jwlp@cesar.school | 2026-08-08 | | [LinkedIn](https://www.linkedin.com/in/williams-pontes/) | [GitHub](https://github.com/WillPontes) |
