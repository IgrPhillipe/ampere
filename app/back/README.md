# Back-end

> Electrical demand calculation API and engine in Java with Spring Boot.

**Stack:** Java 21, Spring Boot 4.1, Spring Data JPA, PostgreSQL 16, Maven, springdoc, Spotless

---

## Purpose

- Expose HTTP endpoints that receive the parameters of electrical projects and return the demand calculation
- Encapsulate the Neoenergia Pernambuco normative rules in domain classes
- Ensure traceability: each result states which rules were applied

---

## Technical Requirements (OOP Course)

- At least **3 domain classes** (entities persisted in the database)
- Every story reads from and/or writes to the database
- OOP principles applied: encapsulation, inheritance, polymorphism
- Automatic boilerplate generation (e.g., Lombok) is **not allowed**

---

## How to Run

Requirements: **JDK 21** and **Docker**.

Everything in containers:

```bash
cp .env.example .env
docker compose up
```

Only the database in a container, with the application run from the IDE or the wrapper:

```bash
cp .env.example .env
docker compose up -d db
./mvnw spring-boot:run
```

API at `http://localhost:8080/api`, documentation at `http://localhost:8080/api/docs`.

### Exports

- `GET /api/projects/{id}/calculation.xlsx` downloads the last saved calculation, with the sheets
  "Identificação" (Identification), "Grupos" (Groups), "Etapas" (Steps), "Resultado" (Result),
  "Verificações" (Checks), "Tabelas Aplicadas" (Applied Tables) and "Autenticidade" (Authenticity). A
  project without a calculation responds 404; data changed after the calculation responds 409, as in the
  memorial. Each download is recorded with its own code, which analysts and administrators check at
  `/verificar-autenticidade`.
- `GET /api/projects/export.csv` exports all projects visible to the user.
- `GET /api/review-queue/export.csv` exports the queue projects visible to the user (only
  `reviewer` and `admin`).

The CSV exports accept the same filters and `sort`/`direction` parameters as their respective
listings, without pagination. The files use semicolons, UTF-8 encoding with BOM, headers and
statuses in Portuguese, numbers in pt-BR and dates in Recife time.

---

## Commands

| Command | What it does |
| :--- | :--- |
| `docker compose up` | database and API in containers |
| `docker compose up -d db` | only the database |
| `./mvnw spring-boot:run` | runs the application locally |
| `./mvnw spotless:apply` | formats the code; required before the PR |
| `./mvnw clean verify` | compiles, checks formatting and runs the tests; requires PostgreSQL running with the `ampere_test` database |
| `docker compose down -v` | brings everything down and **deletes the database volume** |

---

## Authentication

`/api/projects` requires a token. On every startup outside the `prod` and `test` profiles, or with the `demo` profile, `DataSeeder` creates the development users that do not exist yet (the check is by email). All of them have the password `senha@123`:

| Email | Role | Note |
| :--- | :--- | :--- |
| `user@ampere.com` | `user` | CREA 123456/PE |
| `projetista@ampere.com` | `user` | Carla Projetista, CREA 654321/PE |
| `joao@ampere.com` | `user` | João Batista, CREA 223344/PB, projects in Pedras de Fogo |
| `novo@ampere.com` | `user` | Diego Novato, temporary password: changes it at first login |
| `inativo@ampere.com` | `user` | Deactivated account |
| `admin@ampere.com` | `admin` | |
| `conferente@ampere.com` | `admin` | Publishes the tables that the admin registers |
| `revisor@ampere.com` | `reviewer` | |
| `analista@ampere.com` | `reviewer` | Ana Analista |

`DemoScenarioSeeder` creates, by protocol, the projects for each case in the system: drafts, review, rejections, approvals and normative table revisions. Each scenario is added only if the protocol is free, with consistent dates and deadlines relative to the moment of the seed. A seed project created before the protocol history existed gets the events of its own story on the next startup, without a reset. `ampere.seed.reset-scenarios=true` (or `SEED_RESET_SCENARIOS=true`) deletes and recreates only the seed projects, with new dates. The scenarios are in [`docs/produto/dados-de-demonstracao.md`](../../docs/produto/dados-de-demonstracao.md). In production, `SPRING_PROFILES_ACTIVE=prod,demo` turns on both seeds and keeps `JWT_SECRET` required; in that case the seed never changes a project it did not create.

The verifier (`conferente`) exists for the double reading of the normative tables: whoever registers a table does not publish it. The `revisor` account is the analyst; in an old database, where it was `admin`, `DataSeeder` moves it to `reviewer`.

```bash
curl -s -X POST http://localhost:8080/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"user@ampere.com","password":"senha@123"}'
```

User management (`/api/users/**`, except `/api/users/me`), bulk assignment (`/api/review-queue/assignment`), the list of analysts for assignment (`/api/review-queue/reviewers`) and the administrator dashboard (`/api/dashboard/admin`) require the `admin` role; the normative tables (`/api/normative-tables/**`) and the rest of the queue (`/api/review-queue/**`) accept `reviewer` and `admin`. In the tables, whoever registers a revision does not publish it, and only whoever registered it changes the draft; deleting it is for whoever registered it or for the `admin`. The paths name the resource, never the role: the restriction lives in `SecurityConfig`.

### Registration and Profile

| Method and path | What it does |
| :--- | :--- |
| `POST /api/auth/register` | Creates the designer account, open to anyone, and already returns the token like login does |
| `GET /api/users/me` | Session profile with the professional data |
| `PUT /api/users/me` | Updates name, CREA, state, company and phone; the email does not change |
| `PUT /api/users/me/password` | Changes the password given the current one |

- Registration always creates the `user` role; analysts are created by the administrator.
- Email is unique regardless of case: a duplicate responds 409. The password has at least 8 characters, with a letter and a number.
- CREA is only the number, and the state goes in its own field. It is required for the designer and optional for the analyst.
- The owner's name and CREA are returned in `technicalResponsible` in the project details and in the PDF memorial.

Each project belongs to whoever created it. The designer sees only their own projects; the analyst reads the submitted ones that the manager assigned to them and changes none. The seed projects belong to `user@ampere.com`, `projetista@ampere.com`, `joao@ampere.com`, `inativo@ampere.com` and `admin@ampere.com`. Details in [`convencoes-back.md`](../../docs/tecnico/convencoes-back.md#project-owner).

### Project Summary and History

`GET /api/projects/{id}` includes, besides the technical data, the values used in the summary:

| Field | Rule |
| :--- | :--- |
| `technicalResponsible` | Name and CREA of the project owner |
| `reviewCycle` | Number of the submission for review |
| `openFindingsCount` | `OPEN` or `CONTESTED` findings; zero on an approved project |
| `consumerUnitsCount` | Sum of the quantities of the consumer unit groups |
| `demandKva` | Demand from the last calculation; `null` while there is no calculation |
| `lastActivityAt` | Date of the most recent history event, including the demand calculation requested by the designer; an edit without an event does not count. Without events, uses `updatedAt` |
| `reviewDeadline` | Last day of the review deadline, with suspended days already added; `null` outside `UNDER_REVIEW` |
| `deadlineStatus` | `ON_TIME`, `DUE_TODAY` or `OVERDUE`; `null` outside `UNDER_REVIEW` |
| `daysRemaining` | Days until the deadline, negative when overdue. In `UNDER_REVIEW` and while rejected (frozen: these are the days with which the resubmission returns to the queue); `null` otherwise |
| `elapsedDays` | Calendar days of review, without the suspended ones; stops at the decision. `null` before the first submission |
| `suspendedDays` | Days in which the deadline was suspended, including the current wait; `null` before the first submission |
| `reviewSuspended` | `true` when rejected and awaiting fixes: the deadline does not run |
| `approvalValidUntil` | Last day the approval is valid (36 months); remains filled in on `EXPIRED`, `null` if never approved |
| `standards` | Applicable standards in force before the first submission; after it, the pair of standards and revisions saved in the version 1 calculation |
| `applicableStandards` | The standards in `standards` on one line, such as "DIS-NOR-053 REV 06 e DIS-NOR-030 REV 07" (DIS-NOR-053 REV 06 and DIS-NOR-030 REV 07) |
| `standardsFixedAt` | Date of version 1, when the revisions were fixed; `submittedAt` while version 1 is not saved, and always on a project submitted before versions existed; `null` before the first submission |

The `GET /api/projects` listing returns `reviewDeadline`, `reviewSuspended` and `approvalValidUntil` with the same rules, and `GET /api/projects/status-counts` counts `expired` separately from `approved`.

Each listing item also returns `reviewerId` and `reviewerName`, of the responsible analyst, `null` while there is none. The `reviewer` parameter filters by the analyst's ID, or `none` for projects without an analyst, as in the queue; it applies only to the `admin` and is ignored for designer and analyst. An ID that is invalid, nonexistent or belongs to someone who does not review responds 400. `GET /api/projects/export.csv` accepts the same filter and includes the "Analista" (Analyst) column, with "Sem analista" (No analyst) when empty.

The owner reads the history of their own project at `GET /api/projects/{id}/events?direction=DESC`. Analysts access the history of submitted projects; administrators, that of any project. The rule is the same as for the details. Another designer receives 404, without revealing that the project exists.

### User Management

Restricted to the `admin` role by `SecurityConfig`, with no role prefix in the path. `/api/users/me` remains open to all roles.

| Method and path | What it does |
| :--- | :--- |
| `GET /api/users` | Lists in name order, paginated; `search` searches name and email ignoring accents, `role` filters by `user`, `reviewer` or `admin`, `active` by status, `mustChangePassword` by pending password change and `inactiveDays` (1 or more) by last login more than N days ago or never made |
| `POST /api/users` | Creates the account with name, email and role; returns the temporary password |
| `PUT /api/users/{id}` | Replaces name, role and status (`active`), all three required; this is how an account is deactivated and reactivated. The email does not change |
| `POST /api/users/{id}/password-reset` | Generates a new temporary password |

- The temporary password is only returned in `data.temporaryPassword`, in the creation and reset responses. There is no email: the administrator passes it on.
- With a temporary password, `mustChangePassword` comes as `true` at login and in `/api/auth/me`, until the change at `PUT /api/users/me/password`. Until then, only the change, `GET /api/users/me` and `GET /api/auth/me` respond; the other routes return 403 with `code: "PASSWORD_CHANGE_REQUIRED"`, also in an already open session when the administrator resets the password.
- An inactive account receives 403 at login, with *"Conta desativada. Procure a Neoenergia."* (Account deactivated. Contact Neoenergia.), but only if the password is correct. An already issued token starts responding 401 with the same message: the JWT filter rereads the account status and role on every request. A changed role and a nonexistent account also invalidate the token, with the expired session message.
- A password reset does not invalidate an already open token. To cut access immediately, deactivate the account.
- The administrator cannot deactivate their own account or remove their own `admin` role (400).
- Errors: 400 for invalid data or filter, 404 for a nonexistent user, 409 for an email already registered.

---

## Review Queue

`GET /api/review-queue` lists the `UNDER_REVIEW` projects, with a deadline of 30 calendar days from submission, suspended while the project is rejected (see [Deadlines and Validity](#deadlines-and-validity)). Each item returns `deadline`, `daysRemaining`, `elapsedDays` (calendar days without the suspended ones) and `suspendedDays`. The full contract is in Swagger; the criteria it does not explain:

| Parameter | Default | Values |
| :--- | :--- | :--- |
| `search` | empty | protocol, designer or municipality, ignoring case and accents |
| `filter` | `ALL` | Under review: `ALL`, `DUE_SOON` (due today or overdue), `HIGH_DEMAND` (last calculation above 50 kVA), `REANALYSIS` (two or more submissions). Decided: `APPROVED` (includes expired approval) and `REJECTED`, from the most recent decision to the oldest when the order is `deadline` |
| `sort` | `deadline` | `deadline` (final deadline, with suspension), `submittedAt` (date of the last submission), `demand` (last calculation) or `warnings` (warnings from the last calculation) |
| `direction` | `ASC` | `ASC` or `DESC`; ties are broken by ascending ID |
| `reviewer` | empty | Analyst ID, or `none` for projects without an analyst |
| `state`, `municipality` | empty | States and municipalities; repeat the parameter for more than one |

Search, filter and sorting apply before pagination. The analyst sees only the projects assigned to them, and the `reviewer` parameter is ignored for them. `GET /api/review-queue/indicators` returns the counters, which do not depend on these parameters: those of the whole queue for the `admin` and the analyst's own for the `reviewer`. `GET /api/review-queue/reviewers`, only for the `admin`, lists the analysts of the `reviewer` filter and of the assignment. Anyone deactivated with a project still under review comes with `active: false`: they appear in the filter, not in the assignment.

Each item returns `status` and `reviewedAt` (null while under review). In decided ones, `deadline` and `deadlineStatus` come as null. The indicators also return `approved` and `rejected`, the decided ones of each filter.

---

## Designer Dashboard

`GET /api/dashboard/designer?period=` responds only to the `user` role; `reviewer` and `admin` receive 403. `period` accepts `LAST_30_DAYS` (default), `LAST_90_DAYS` and `CURRENT_YEAR`, counted in the Recife time zone with today included.

| Block | Period | Rule |
| :--- | :--- | :--- |
| `actionRequired` | no | every `REJECTED`, with the count of `BLOCKING` findings in `OPEN` (may be 0), then `DRAFT` unchanged for more than 15 days, from the longest idle to the least |
| `underReview` | no | `UNDER_REVIEW` from the shortest deadline to the longest; negative `daysRemaining` when overdue |
| `indicators` | yes | read from the history (`ProjectEvent`), because resubmission overwrites `submittedAt` |
| `findingsRanking` | yes | published findings, by step and standard item, the 10 most frequent; the period applies to the finding's creation date, not its publication date |

- `submitted` counts projects with a `SUBMITTED` event in the period; `RESUBMITTED` is not included.
- `firstReviewApprovalPercent` considers the first decision of each project that fell in the period: approved after a resubmission counts as rejected on first review. Null without decisions in the period.
- `averageDaysToApproval` runs from the first `SUBMITTED` to `APPROVED`, in calendar days; null without approvals. An approval without `SUBMITTED` in the history is left out of the average. `approvedDemand` sums the last calculation of all projects approved in the period.
- Each `actionRequired` item returns `version` (submission number), `consumerUnits`, `rejectedAt` on the rejected one and `pendingStage` on the draft: the first incomplete step, in the order units, up-to-date calculation and documents; null when all that is left is to submit. Each `underReview` item returns `version`, and above 1 it is a re-review.
- A draft's "unchanged" uses `Project.updatedAt`. Editing groups, loads or documents and calculating the demand also update the date (`Project.touch()`).
- `hasSubmissions` tells whether any of the designer's projects has ever been submitted (`submittedAt` filled in), on any date.

---

## Administrator Dashboard

`GET /api/dashboard/admin` responds only to the `admin` role; `user` and `reviewer` receive 403. The numbers are global and have no period.

| Block | Fields | Rule |
| :--- | :--- | :--- |
| `users` | `activeByRole`, `inactive`, `mustChangePassword`, `withoutAccess30Days` | `activeByRole` returns the three roles, with 0 when empty. `withoutAccess30Days` counts only active accounts without a login for more than 30 days or ever |
| `projects` | `draft`, `awaitingSubmission`, `underReview`, `rejected` | Projects of all designers; `underReview` counts only the submitted ones |
| `queue` | `unassigned`, `dueIn3Days`, `overdue`, `byReviewer` | Deadline by the queue rule (`Project.deadlineStatus`); `dueIn3Days` runs from today to 3 days and excludes the overdue ones |

- `byReviewer` lists the active analysts and administrators, even with no assigned projects, and also anyone deactivated with projects still assigned, with `active: false`.
- The shortcuts in the `users` block open `GET /api/users` with `mustChangePassword=true`, `active=false` or `active=true&inactiveDays=30`. The active projects table uses `GET /api/projects?status=DRAFT&status=AWAITING_SUBMISSION&status=UNDER_REVIEW&status=REJECTED`, with `search` and `owner`.

---

## Analyst Dashboard

> Implemented in #137 (AT01-US17). The front end validates the response with `services/dashboard/schemas/review-dashboard.schema.ts`, and the analyst dashboard and the manager dashboard show the indicators at the end of the follow-up column. "Meus Pareceres" (My Written Opinions) was removed on 20 Nov: the analyst's decided projects come from `GET /api/review-queue` with `filter=APPROVED` or `REJECTED`, and `GET /api/review-queue/mine` is no longer needed.

### Scope by Role

| Role | Indicators |
| :--- | :--- |
| `reviewer` | Only the projects assigned to them, including those they have already decided |
| `admin` | The whole team |
| `user` | 403 |

The rule is the same as the queue's (#255): the analyst cannot reach a project without an analyst or belonging to another analyst. Every project cited in the response opens for whoever asked. The scope follows the current assignment: a reassigned project takes its history to the new analyst.

### Indicators

`GET /api/dashboard/review?period=` responds to `reviewer` and `admin`; the designer receives 403 from `SecurityConfig` and from the service. `period` accepts `LAST_30_DAYS` (default), `LAST_90_DAYS` and `CURRENT_YEAR`, counted in the Recife time zone with today included, as in the designer dashboard. The events come from the history (`ProjectEvent`), because resubmission overwrites `submittedAt`.

The response is `{ data: { ... } }`, without pagination:

| Field | Period | Rule |
| :--- | :--- | :--- |
| `totals.received` | yes | Distinct projects with `SUBMITTED` or `RESUBMITTED` in the period |
| `totals.approved`, `totals.rejected` | yes | Distinct projects with `APPROVED` or `REJECTED` in the period |
| `totals.underReview` | no | Projects in `UNDER_REVIEW` today |
| `averageReviewDays` | yes | Average, with 1 decimal place, of the calendar days from submission or resubmission to the decision of the same cycle, for each decision in the period; null without decisions. A decision without a recorded submission is left out |
| `averageCycleDays` | yes | Average, with 1 decimal place, from the first `SUBMITTED` to `APPROVED`, for the approvals in the period; null without approvals |
| `weekly[]` | yes | One entry per week that touches the period, from the oldest to the most recent, including empty ones. `weekStart` is the Monday (`YYYY-MM-DD`), `received` counts the week's `SUBMITTED` and `RESUBMITTED` events and `decided` the `APPROVED` and `REJECTED` ones |
| `monthlyRejection[]` | yes | One entry per month that touches the period (`month` as `YYYY-MM`). `rejectionPercent` is rejections over the month's decisions, from 0 to 100, with 1 decimal place; null in a month without decisions. The first week and the first month count only the events from the start of the period |
| `deadlines.met`, `deadlines.overdue` | yes | Decisions in the period made within the deadline or after it. The days used add up, cycle by cycle, from submission to decision; up to 30 meets it. The wait for fixes does not count, as in the queue deadline |
| `findingsRanking[]` | yes | Published findings, by step (`stage`) and standard item (`standardItem`, null without an item), the 10 most frequent, with `total`. The period applies to the finding's creation date. `projects[]` returns the distinct projects that received the item, with `id`, `name` and `protocol`, in protocol order |
| `municipalities[]` | yes | The 5 municipalities with the most projects received in the period, with `municipality`, `state` and `total`; ties are broken by name |
| `repeatedRejections[]` | yes | Projects with two or more rejections in the history and the last of them in the period, with `id`, `name`, `protocol` and `rejections` (always 2 or more), from the highest number to the lowest and then by protocol |
| `alertsByCategory[]` | yes | Projects received in the period by building category (`RESIDENTIAL_MULTIFAMILY`, `NON_RESIDENTIAL`, `MIXED`), with `projects` and `alerts`, the sum of the warnings of the calculation of the version of the last submission in the period; a project without `ProjectVersion` (database older than `ProjectVersionBackfill`) counts with 0 warnings. Only the categories with a project |

- `id` is returned as a string, as in the rest of the API.
- The `reviewer` and `admin` numbers use the same rules; only the set of projects changes.
- The totals count distinct projects and the weeks count events: a project submitted and resubmitted in the period counts once in `totals.received` and twice in `weekly[]`.

## Technical Review and Findings

The `reviewer` role represents the analyst, and the `admin` does everything the analyst does. An `UNDER_REVIEW` project has a single responsible analyst, set by the manager, or, on resubmission, returned to whoever rejected it: the analyst does not take on a project on their own. The review write routes are restricted to `reviewer` and `admin` by `SecurityConfig`.

| Method and path | Who uses it | Main rule |
| :--- | :--- | :--- |
| `POST /api/projects/{id}/review` | Assigned analyst | Opens the review; responds 404 to an analyst who is not the responsible one and 403 to an `admin` who is not the responsible one or is the project owner |
| `GET /api/projects/{id}/findings` | Owner or analyst | Lists in creation order; the owner does not see drafts |
| `POST /api/projects/{id}/findings` | Assigned analyst | Creates a `DRAFT` finding in the current cycle |
| `PUT /api/projects/{id}/findings/{findingId}` | Assigned analyst | Changes only a `DRAFT` finding |
| `DELETE /api/projects/{id}/findings/{findingId}` | Assigned analyst | Deletes only a `DRAFT` finding |
| `POST /api/projects/{id}/decision` | Assigned analyst | Approves or rejects and publishes the drafts as `OPEN` |
| `POST /api/projects/{id}/findings/{findingId}/resolution` | Assigned analyst | On re-review, accepts or reopens a finding from an earlier cycle |
| `GET /api/projects/{id}/documents/{documentId}/file` | Owner or analyst | Returns the PDF; the same read rule as the project applies |

### Distribution

| Method and path | Who uses it | Main rule |
| :--- | :--- | :--- |
| `PUT /api/review-queue/assignment` | `admin` | Assigns or reassigns several projects; responds 204 |

- **Submission.** The project stays without a responsible analyst in the queue until the manager assigns one.
- **Resubmission.** It returns to whoever rejected it. If that person can no longer review, it stays without a responsible analyst.
- **Batch.** All or nothing: `{ "projectIds": ["12", "15"], "reviewerId": "7" }`. Draft findings pass to the new analyst; published ones stay with the author. Repeating the current analyst generates no event.
- **Owner.** No one receives their own project: the batch responds 422.

Every assignment records an `ASSIGNED` event, with the manager as author, or without an author when the resubmission returns to whoever rejected it.

### Finding Contract

```json
{
  "severity": "BLOCKING",
  "stage": "DOCUMENTS",
  "consumerUnitGroupId": null,
  "calculationStepCode": null,
  "documentType": "ART",
  "description": "A ART não traz a assinatura do responsável técnico.",
  "standardItem": "DIS-NOR-053, item 6.17"
}
```

- `severity`: `BLOCKING` or `ADJUSTMENT`. `stage`: `PROJECT_DATA`, `CONSUMER_UNITS`, `CALCULATION` or `DOCUMENTS`.
- The reference is optional and only valid in its step: group in `CONSUMER_UNITS`, demand component of the calculation in `CALCULATION`, document type in `DOCUMENTS`. A reference outside its step responds 400.
- The response adds author, date, cycle (`version`) and `status`: `DRAFT`, `OPEN`, `FIXED`, `CONTESTED` or `RESOLVED`.

### Decision and Re-review

`POST /decision` receives `{"decision": "APPROVE" | "REJECT", "opinion": "..."}`, with a required written opinion of up to 2,000 characters.

- Any decision responds 422 while there is a designer response (`FIXED` or `CONTESTED`) to assess: the analyst accepts or reopens first.
- `APPROVE` responds 422 if there is a `BLOCKING` finding in `DRAFT` or `OPEN`.
- An unresolved adjustment on an approved project is a reservation: it stays `OPEN`, without a status of its own, and the designer does not respond. The `APPROVED` event and the notification include the number of reservations.
- `REJECT` responds 422 if there is no pending finding: a draft of the current cycle or a reopened finding.
- The decision saves `reviewedAt` and the written opinion, and publishes the drafts as `OPEN`.
- The pending count in the designer's listing ignores drafts and approved projects.
- `/resolution` receives `{"resolution": "ACCEPT"}` for `RESOLVED` or `{"resolution": "REOPEN"}` for `OPEN`, only for findings from earlier cycles.

A project of another owner or nonexistent responds 404; wrong role or analyst, 403; conflicting assignment or state, 409; decision rule, 422.

### Fixes and Resubmission

A `REJECTED` project becomes editable by the owner again: data, groups, calculation and documents. Editing does not change the status; the project stays `REJECTED` until resubmission. Deletion remains only in `DRAFT`.

| Method and path | Who uses it | Main rule |
| :--- | :--- | :--- |
| `PUT /api/projects/{id}/findings/{findingId}/response` | Owner | Marks the finding as `FIXED` or `CONTESTED` |
| `GET /api/projects/{id}/submission` | Owner or analyst | Checklist with `unansweredBlocking` and `requiresChangeSummary` |
| `POST /api/projects/{id}/submission` | Owner | Submits or resubmits; on resubmission, requires `{"changeSummary": "..."}` |

- `/response` receives `{"status": "FIXED" | "CONTESTED", "response": "..."}`, with up to 2,000 characters. The justification is required for `CONTESTED`.
- Any published and not accepted finding can be answered, including one reopened from an earlier cycle. The last response counts.
- `unansweredBlocking` counts the `BLOCKING` findings in `OPEN`; with any, `canSubmit` is `false` and resubmission responds 422.
- Resubmission recalculates the demand, saves the `changeSummary`, increments the `reviewCycle`, clears the written opinion and keeps the analyst. The project enters the queue as a re-review.
- The project details expose `reviewCycle` (the version), `reviewOpinion` and `changeSummary`.

A project outside `REJECTED` responds 409 on `/response`; a draft or accepted finding, also 409.

### Deadlines and Validity

Rules of US15, in `Project` (calendar days in the Recife calendar):

- **Review deadline:** 30 days from submission. Rejection suspends the deadline; resubmission resumes the count with the days that remained. Rejected on the 12th day and resubmitted 10 days later, the project returns to the queue with 18 days remaining and 10 days suspended.
- Resubmission saves `reviewClockStartedAt`, the submission moved back by the days already used, and adds the wait to `suspendedReviewDays`, the column behind `suspendedDays`. The queue's sorting and `DUE_SOON` filter use this start; a row from before US15, with a null column, counts from `submittedAt`.
- A project rejected with the deadline already passed returns to the queue overdue (negative `daysRemaining`).
- The `RESUBMITTED` event records the suspended and remaining days in the history: *"Versão 2 reenviada para análise. Prazo suspenso por 10 dias; restam 18 dias."* (Version 2 resubmitted for review. Deadline suspended for 10 days; 18 days remain.)
- **Approval validity:** 36 months from approval (DIS-NOR-053, item 6.27.6). `approvalValidUntil` is the last valid day; on the following day the daily scan moves the project to `EXPIRED` and records the `EXPIRED` event (*"Validade da aprovação encerrada em dd/mm/aaaa."* (Approval validity ended on dd/mm/yyyy.)), without an author.
- `EXPIRED` keeps everything that approval froze: versions, memorial, reservations and the designer's role change rule treat the project as approved.
- The `CHECK` of `project.status` and of `project_event.type` is rewritten on every startup by `EnumCheckConstraints`, so `ddl-auto=update` accepts `EXPIRED` in an already populated database.

---

### Memorial Versions and Verification

Each submission saves an immutable version (`ProjectVersion`): number (the review cycle), date, author, change summary (empty in the first version), the calculation, a copy of the documents and the PDF memorial issued at that moment.

| Route | Access | What it does |
| :--- | :--- | :--- |
| `GET /api/projects/{id}/memorial` | Owner, analyst, admin | Submitted project: returns the PDF saved in the last version, without regenerating it. Draft or project being fixed: preview with the "Prévia" (Preview) mark and without a verification code |
| `GET /api/projects/{id}/versions` | Owner, analyst, admin | Versions, from first to last, with demand, documents, SHA-256 and code. `approvalMemorial` returns the SHA-256, the code and the date of the memorial of approval with reservations, or `null` |
| `GET /api/projects/{id}/versions/{number}/memorial` | Owner, analyst, admin | PDF saved in the version |
| `GET /api/projects/{id}/versions/{number}/approval-memorial` | Owner, analyst, admin | PDF of the version's memorial of approval with reservations. A version without it responds 404 |
| `GET /api/projects/{id}/versions/{number}/documents/{type}/file` | Owner, analyst, admin | PDF of the document as it was submitted in the version |
| `GET /api/projects/{id}/versions/compare?from=&to=` | Owner, analyst, admin | `included`, `removed` and `changed` groups, building data in `building` and the demand of each version. `from` greater than `to` responds 400 |
| `GET /api/memorial-verifications/{code}` | Analyst, admin | Checks the code in the footer of the memorial or in the "Autenticidade" sheet of the spreadsheet. `project` (id as text, name, designer, municipality and status) comes only for those who can open the project |
| `POST /api/memorial-verifications` | Analyst, admin | Receives the PDF or the XLSX (`multipart`, field `file`) and checks whether it is identical to the issued one; for the PDF, also validates the signature |

- Approval with reservations issues a second memorial for the version (`ApprovalMemorial`), with the "Ressalvas" (Reservations) section (approval date, analyst and adjustments), with its own SHA-256 and code. It is the only rendering after submission: the PDF is rebuilt at approval with the current rendering code, from the version's calculation and the project's groups, frozen since submission, and is saved like the submission one. The submission memorial remains at `/versions/{number}/memorial`; `/memorial` of the approved project returns the approval one, and verification confirms both.
- `ProjectVersionGuard` installs, at startup, triggers that refuse `UPDATE` and `DELETE` on the version tables, on `approval_memorial` and on `issued_document`, including by direct SQL. Only the scenario reset and draft deletion (which takes its recorded spreadsheets with it) get through, with `ampere.version_cleanup` turned on in their own transaction. Anyone with owner access to the database can still remove the triggers.
- Regenerating would change the bytes (the PDF carries the creation date) and would break verification, so a version's PDF is only read, never rebuilt.
- The footer carries protocol, version, submission date, the verification code and a QR code with the verification link (`FRONT_URL`). The file metadata carries title, designer, protocol, version and applied standards.
- The issued memorial is signed in the PAdES standard with the AMPERE certificate, after the code is stamped. The certificate is self-signed: Adobe shows the document as signed by AMPERE, with unknown identity. Details, key and PKCS12 generation in [`assinatura-documentos.md`](../../docs/tecnico/assinatura-documentos.md).
- The SHA-256 of the signed PDF is kept in the version and in the record of issued documents (`IssuedDocument`). The code (`XXXX-XXXX-XXXX-XXXX`) comes from the SHA-256 of a first rendering without it, since the printed code cannot be part of its own hash.
- The calculation spreadsheet also goes into the record, on each download, with its own code in the "Autenticidade" sheet and in the print footer.
- Verification responds `200` with `verified` true, `documentType`, protocol, version, submission date, `issuedAt` and `approvedAt` on the memorial of approval with reservations (null on the others), or `verified` false and only `signature` filled in. For an uploaded PDF, `signature` says whether the signature is `VALID`, `INVALID`, `UNTRUSTED` (certificate outside the configuration) or `ABSENT` (memorial older than signing, which remains verifiable by the hash in `project_version` or `approval_memorial`). Trust comes from the current certificate and from `SIGNING_TRUSTED_FINGERPRINTS`, never from the database: a PDF with a row in `issued_document` always requires `VALID`. The signature is read from the file bytes, without opening the PDF or decompressing anything, and more than one `/ByteRange` responds `INVALID` without checking any signature: a hostile file costs one linear read and at most one CMS check. A file with any byte changed does not confirm, and this includes a PDF saved again by a reader or by "imprimir como PDF" (print to PDF).
- `GET /api/projects/{id}/calculation.xlsx` accepts 10 downloads per minute per authenticated user, because each download records a row in `issued_document`. Above that, it responds `429` with `Retry-After` and records nothing.
- The `POST` accepts 20 uploads per minute per authenticated user, counted after the token is read and before the file is read. Above that, it responds `429` with `Retry-After`. The counter is kept in memory, per instance.
- By code, `verified` confirms the document, not the file in hand: a changed file keeps the printed code. Only uploading the file attests integrity.
- Each change in the comparison returns `field`, with the path (`quantity`, `items[MOTORS:Elevador].power`, since each item is identified by category and description, and renaming an item counts as a replacement), `label` in Portuguese, the raw values in `from` and `to` and the display values in `fromLabel` and `toLabel`.
- At startup, a project under review or approved without a version receives one, with the date and number of the last submission, since its data has not changed since then. A project rejected before versions existed does not receive one: its data may already have changed, and the next resubmission saves the version of that cycle, without the earlier ones.
- After updating a database with the demo data, `SEED_RESET_SCENARIOS=true` recreates the scenarios with the full version history.

---

## Notifications

Center behind the bell in the header, for designer, analyst and manager. No email. Each notification stores recipient, type, protocol, text, screen link and read date. The endpoints apply to any authenticated user and only see the user's own notifications.

| Method and path | Main rule |
| :--- | :--- |
| `GET /api/notifications` | Returns `{ "unreadCount": 4, "items": [...] }`: the 50 most recent, from newest to oldest, and the count of all unread ones |
| `POST /api/notifications/{id}/read` | Marks one as read and returns the notification; repeating keeps the first read. Another user's or a nonexistent notification responds 404 |
| `POST /api/notifications/read-all` | Marks all as read; responds 204. They remain in the list |

| Event | Type | Recipient | Link |
| :--- | :--- | :--- | :--- |
| Approval decision | `PROJECT_APPROVED` | Project owner | `/projetos/{id}` |
| Rejection decision ("reprovado com N apontamentos", rejected with N findings) | `PROJECT_REJECTED` | Project owner | `/projetos/{id}/apontamentos` |
| Rejection decision with findings reopened in the cycle ("N apontamentos reabertos", N findings reopened) | `FINDING_REOPENED` | Project owner | `/projetos/{id}/apontamentos` |
| Resubmission of a rejected project | `PROJECT_RESUBMITTED` | Assigned analyst | `/projetos/{id}` |
| Submission or resubmission that leaves the project without an analyst ("aguardando analista", awaiting analyst) | `PROJECT_UNASSIGNED` | Active managers | `/projetos?status=UNDER_REVIEW&reviewer=none` |
| Review deadline due within 3 days (today included) | `REVIEW_DEADLINE_NEAR` | Assigned analyst | `/projetos/{id}` |
| Review deadline passed | `REVIEW_OVERDUE` | Assigned analyst | `/projetos/{id}` |
| Approval expires within 30 days (36 months after approval) | `APPROVAL_EXPIRING` | Project owner | `/projetos/{id}` |

- The first five are created in the transaction of the operation that causes them (decision or submission). Reopening only notifies on rejection: before that the designer cannot respond, and the analyst can still accept the finding. Without a recipient (project without an owner, or without an assigned analyst), nothing is generated.
- The last three have no user action: `NotificationScheduler` scans the projects every day at 06:00 (Recife time) and on every API startup, to recover a missed scan. The scan first expires the lapsed approvals (`ApprovalExpiryService`) and then generates the notices, so an `EXPIRED` project does not receive `APPROVAL_EXPIRING`. `NOTIFICATIONS_CRON` changes the time and `-` turns both off. Each notice goes out once per project, type and review cycle, so running the scan again repeats nothing. The deadline is that of `Project.reviewDeadline`, with the US15 suspension.
- `PROJECT_UNASSIGNED` goes out once per project, manager and review cycle. When the manager assigns the project, the notice becomes read for all managers: it stays in the history, but with nothing to do.
- The counter disappears when the notifications are read, but they remain in the list.

---

## Environment Variables

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `DATABASE_URL` | Yes | `jdbc:postgresql://localhost:5432/ampere` | JDBC URL, with the `jdbc:` prefix. User and password go in separate variables |
| `DATABASE_USER` | Yes | `ampere` | Database user |
| `DATABASE_PASSWORD` | Yes | `ampere` | Database password |
| `SERVER_PORT` | No | `8080` | API port |
| `JWT_SECRET` | In production | | Signs the token; minimum of 32 characters. Without it the `prod` profile does not start. Outside production, the API generates a key per run |
| `JWT_EXPIRATION` | No | `8h` | Token validity |
| `CORS_ALLOWED_ORIGINS` | No | empty | External origins that can call the API, comma-separated. Accepts a pattern: `https://ampere-virid.vercel.app,https://*-igrph.vercel.app`. Empty: same origin only |
| `CORS_PREVIEW_ORIGINS` | No | `https://ampere-*-igrph.vercel.app` | Front-end deploy previews on Vercel, added to `CORS_ALLOWED_ORIGINS`. The default covers `ampere-<hash>-igrph.vercel.app` and `ampere-git-<branch>-igrph.vercel.app` |
| `SIGNING_KEYSTORE` | In production | | PKCS12 of the AMPERE certificate in base64, which signs the memorials. Without it the `prod` profile does not start. Outside production, the API generates an ephemeral certificate per run and warns in the log |
| `SIGNING_KEYSTORE_PASSWORD` | With `SIGNING_KEYSTORE` | | PKCS12 password |
| `SIGNING_TRUSTED_FINGERPRINTS` | No | empty | SHA-256 of the retired certificates, comma-separated, accepted along with the current one in PDF verification. Accepts the `openssl` format (`AB:CD:...`). A value that is not a SHA-256 prevents startup |
| `FRONT_URL` | In production | `http://localhost:5173` | Front-end origin, base of the verification link and of the documents' QR code. In the `prod` profile, if absent, without `https` or pointing to `localhost`, the API does not start. In production: `https://ampere-virid.vercel.app` |
| `NOTIFICATIONS_CRON` | No | `0 0 6 * * *` | Time of the daily scan of deadlines and validity for notifications (Spring cron, Recife time zone). `-` turns it off, including the scan on startup |
| `DDL_AUTO` | No | `update` | Schema recovery lever. `create` drops and recreates the schema on every startup; use it once and **remove the variable** |

Generate a secret:

```bash
openssl rand -base64 48
```

---

## Layer Structure

```
src/main/java/br/com/ampere/
├── controller/   → HTTP: input validation, calls services
├── service/      → business rules and orchestration
├── domain/       → domain classes (persisted entities)
├── repository/   → database access (Spring Data)
├── dto/          → API input and output
├── error/        → domain exceptions and translation to HTTP
└── config/       → configuration and bootstrap
```

Each slice (projects, groups, calculation, submission, review and normative tables) covers the four layers: domain, persistence, service and controller.

There are **nine** persisted domain classes, above the course minimum of three: `Project`, `BuildingType` (abstract, with `ResidentialMultifamily`, `NonResidential` and `Mixed`), `ConsumerUnitGroup` (abstract, with `ResidentialGroup`, `LoadGroup` and `EvChargingGroup`), `Calculation`, `NormativeTable`, `ProjectDocument`, `Standard`, `Finding` and `User`. Each subclass of `BuildingType` overrides `demandRules()`, which defines the standard applicable to each project.

---

## Limitations

- No versioned migrations: Hibernate creates the schema from the entities. Outdated schema and recovery: [When You Get Stuck](../../docs/tecnico/convencoes-back.md#when-you-get-stuck)
- Routes that do not yet have an explicit rule accept any authenticated user

---

## Documentation

| Document | Content |
| :--- | :--- |
| [Conventions](../../docs/tecnico/convencoes-back.md) | naming, packages, what each layer can import, Lombok, diagnostics |

Technical documentation: [`docs/tecnico/README.md`](../../docs/tecnico/README.md)
Central README: [`README.md`](../../README.md)
