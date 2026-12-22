# Plan for #137: Back End of the Review Indicators

AT01-US17. Delivers `GET /api/dashboard/review?period=` in the contract the front end already validates in `app/front/src/services/dashboard/schemas/review-dashboard.schema.ts`. `GET /api/review-queue/mine` left the scope: the decided projects come from `GET /api/review-queue` with `filter=APPROVED` or `REJECTED`.

## Overview

- **Route.** `DashboardController.review`, with `period` in `DashboardPeriod` (default `LAST_30_DAYS`) and the same `AuthenticatedUser.of(jwt...)` as the designer dashboard.
- **Security.** `/dashboard/review` in `hasAnyRole(REVIEWING_ROLES)` in `SecurityConfig`, next to `/review-queue`. The service repeats the check with `user.requireReviewer()`.
- **Scope.** `Long reviewerId = user.isReviewer() ? user.id() : null`, as `ReviewQueueService.analystScope`. The analyst sees the projects whose `Project.reviewer` is them today, decided or not. The admin sees all submitted projects, including those without an analyst.
- **Period.** `since = period.since(today).atStartOfDay(ZONE)`, with `ZONE = America/Recife`, with no upper limit.
- **Source.** The history (`ProjectEvent`), because `Project.submit()` overwrites `submittedAt` and `reviewClockStartedAt`. `ProjectEvent.version` is the project's `reviewCycle` at the time of the event and matches `ProjectVersion.number`: each cycle has one submission (`SUBMITTED` or `RESUBMITTED`) and at most one decision (`APPROVED` or `REJECTED`) with the same `version`.

### Query Strategy

One query brings the entire review history of the projects in scope that had some review event since `since`:

```sql
SELECT event.project.id, event.type, event.version, event.occurredAt
FROM ProjectEvent event
LEFT JOIN event.project.reviewer reviewer
WHERE event.type IN (SUBMITTED, RESUBMITTED, APPROVED, REJECTED)
  AND (:reviewerId IS NULL OR reviewer.id = :reviewerId)
  AND event.project.id IN (
    SELECT recent.project.id FROM ProjectEvent recent
    WHERE recent.type IN (...) AND recent.occurredAt >= :since)
ORDER BY event.project.id, event.occurredAt, event.id
```

A pure object, `ReviewHistory`, groups the rows by project and cycle and calculates totals, weeks, months, times, deadlines and repeated rejections in Java. It can be tested without a database, and the fields that look before the period (first submission, accumulated deadline, rejection count) come from the same list. The volume is small: dozens of projects per analyst.

The remaining queries are targeted: projects under review, workload per analyst, findings ranking and alerts of the submitted versions.

## 1. Schema Fields

| Field | Source | Calculation |
| :--- | :--- | :--- |
| `totals.received` | `ReviewHistory` | Distinct projects with `SUBMITTED` or `RESUBMITTED` at `occurredAt >= since` |
| `totals.approved` | `ReviewHistory` | Distinct projects with `APPROVED` in the period |
| `totals.rejected` | `ReviewHistory` | Distinct projects with `REJECTED` in the period. A project rejected and approved in the same period counts in both |
| `totals.underReview` | `ProjectRepository` | `status = UNDER_REVIEW` and `submittedAt` filled in, today, without a period. Analyst: `countByReviewerIdAndStatusIn(id, {UNDER_REVIEW})`. Admin: `countByStatusAndSubmittedAtIsNotNull(UNDER_REVIEW)`, which already exists |
| `averageReviewDays` | `ReviewHistory` | For each decision in the period, `Timestamps.daysBetween(submission of the same cycle, decision)`. Average with 1 decimal place (`HALF_UP`), like the designer's `averageDaysToApproval`; `null` without decisions. A decision without a submission in the cycle is left out |
| `averageCycleDays` | `ReviewHistory` | For each `APPROVED` in the period, `daysBetween(project's first SUBMITTED, approval)`. Average with 1 decimal place; `null` without an approval with a recorded submission |
| `weekly[]` | `ReviewHistory` | From the Monday of the week of `since` to the Monday of today's week, including empty ones. `received` counts submission events and `decided` decision events with `localDate(occurredAt)` in the week and `>= since` |
| `monthlyRejection[]` | `ReviewHistory` | From the month of `since` to today's month. `REJECTED / (APPROVED + REJECTED)` of the month's events in the period, × 100, with 1 decimal place; `null` in a month without decisions |
| `deadlines.met`, `deadlines.overdue` | `ReviewHistory` | For each decision in the period, the review days used up to it: the sum of `daysBetween(submission, decision)` of the cycles up to its own. `<= Project.REVIEW_PERIOD_DAYS` (30) meets the deadline; above, overdue. It is the same number `Project.elapsedReviewDays` gives in the current cycle, since resubmission moves the start of the deadline back by the days used |
| `findingsRanking[]` | `FindingRepository` | `rankByOwner` with the analyst's scope in place of the owner: `status <> DRAFT`, `createdAt >= since`, grouped by `stage` and `standardItem`, `COUNT` descending, then `stage` and `standardItem`, the first 10 |
| `findingsRanking[].projects[]` | `FindingRepository` | Second query: `DISTINCT stage, standardItem, project.id, name, protocol` of the findings with the stages and items of the top 10. In Java, only the exact pairs of the top 10 (with a null `standardItem` as its own key), in protocol order |
| `municipalities[]` | `ReviewHistory` + `ProjectRepository` | Projects of `totals.received`, loaded by id, grouped by `municipality` and `state`. The 5 largest; ties by municipality, in Portuguese alphabetical order (`Collator` pt-BR), and then state |
| `repeatedRejections[]` | `ReviewHistory` + `ProjectRepository` | Projects with 2 or more `REJECTED` in the history and the last of them in the period. `rejections` is the count; from largest to smallest, ties by protocol. No limit |
| `alertsByCategory[]` | `ReviewHistory` + `ProjectVersionRepository` | Projects of `totals.received` by `buildingType.category()`. `alerts` adds up the `CalculationCheck`s with `WARNING` of the calculation of the submitted version, that of the project's last submission in the period (`ProjectVersion.number = event.version`). Only categories with a project, in enum order |

The `id`s go out as strings. The analyst and the admin use the same rules; only `reviewerId` changes.

## 2. Slices

Each slice goes in with its test. The integration file is `src/test/java/br/com/ampere/service/ReviewDashboardIntegrationTest.java`, in the style of `ReviewQueueIntegrationTest` and `DesignerDashboardIntegrationTest`: `@SpringBootTest`, `@AutoConfigureMockMvc`, `@Transactional`, users created in `@BeforeEach` with `senha@123`, projects and events saved directly through the repositories (helper `event(project, type, version, occurredAt)`) and `jsonPath` assertions on the API response. The database is `ampere_test` on the local Postgres.

### Slice 1: Route, Security and Totals

- `SecurityConfig`: `/dashboard/review` in `hasAnyRole(REVIEWING_ROLES)`.
- `DashboardController.review` and `ReviewDashboardService.dashboard(period, user)`.
- `dto/ReviewDashboardResponse.java`: the complete record, with the fields not yet calculated empty or null.
- `service/ReviewHistory.java`: grouping by project and cycle, and `totals`.
- `ProjectEventRepository.findReviewHistory(reviewerId, since, types)`, with the `ReviewEventRow` projection.
- `DashboardPeriod`: the javadoc no longer mentions only the designer.
- **Tests:** a designer gets 403; invalid period, 400; the analyst does not count a project without an analyst or of another analyst; the admin counts both; a project resubmitted in the period counts once in `received`; `underReview` ignores the period; each period counts only its own events.

### Slice 2: Weeks and Rejection Rate

- `ReviewHistory`: `weekly` and `monthlyRejection`.
- **Tests:** `service/ReviewHistoryTest.java` (unit, with a fixed `today`): empty weeks in the middle, a week that starts before `since`, year turnover in `CURRENT_YEAR`, a month without decisions with `null`, 1 rejection in 3 decisions = 33.3. In integration, one case with the number of entries of `LAST_30_DAYS` (5 or 6 weeks, 2 months).

### Slice 3: Times and Deadlines

- `ReviewHistory`: `averageReviewDays`, `averageCycleDays` and `deadlines`.
- **Tests:** in the unit test, rejection on day 10, resubmission, approval 25 days after the resubmission: 35 days used, deadline missed; a decision on the 30th day meets it; a decision without a submission in the cycle is left out; an approval without `SUBMITTED` does not enter the cycle. In integration, one project decided within the deadline and another overdue, and `null` averages without decisions.

### Slice 4: Workload per Analyst

Removed in the review of PR 259: the front end did not read `workload`, and the manager already sees the workload in "Carga por Analista" (workload per analyst) (`GET /api/dashboard/admin`).

### Slice 5: Findings Ranking

- `FindingRepository.rankInScope(reviewerId, since, pageable)` and `findRankedProjects(reviewerId, since)`, with `LEFT JOIN finding.project.reviewer`.
- **Tests:** a draft does not count; a finding before the period does not count; the analyst does not see a finding from another analyst's project; a null `standardItem` forms its own row; `projects[]` brings each project once, in protocol order; limit of 10.

### Slice 6: Municipalities, Repeated Rejections and Alerts

- `ReviewHistory`: received ids and rejections per project.
- `ProjectRepository`: search by ids with `buildingType` (`@EntityGraph`).
- `ProjectVersionRepository.countWarnings(projectIds)`: `project.id`, `number` and `COUNT` of the `WARNING` checks of the `calculation`.
- **Tests:** top 5 with a tie broken by name; a project with 2 rejections, the last one outside the period, does not appear; with 1 rejection, does not appear; alerts add up only the version of the last submission in the period; a category without a project does not appear.

### Slice 7: Documentation and Check

- `app/back/README.md`, section "Analyst Dashboard": replaces `Project.deadline` with the days-used rule, records the tie-breaks and the cut of the first month and the first week, and removes the notice that the front end shows an error until the back end arrives.
- `docs/produto/user-stories.md`: checks off "Calculate the team indicators" and "Show the ranking".
- `./mvnw spotless:apply` and `./mvnw clean verify`.
- Check in the app (section 4).

## 3. Risks and Open Decisions

1. **There is no `Project.deadline`.** The README cites the field, but the deadline is calculated (`reviewClockStartedAt + 30`) and changes on resubmission. The plan reconstructs the days used from the history. A decision without a submission in the same cycle (incomplete history) is left out of times and deadlines, but counts in the totals.
2. **Scope by the current assignment, not by the author of the decision.** It is the rule of the queue and of US17, but a reassigned project takes its history with it: one analyst's decisions start counting for another. The alternative, `event.author`, diverges from the "Projetos" (projects) listing and from the ranking. I recommend keeping the current assignment and recording it in the README.
3. **Implicit join.** `event.project.reviewer.id` in JPQL can become an `INNER JOIN` and drop the admin's projects without an analyst. All queries use an explicit `LEFT JOIN`, and there is an admin test with a project without an analyst.
4. **Totals and series do not add up the same.** `totals.received` counts distinct projects and `weekly[].received` counts events: a project submitted and resubmitted in the period appears once in the total and twice in the weeks. Likewise `approved + rejected` against `decided`. The front end cannot require equality.
5. **First week and first month.** They count only the events from `since` on: in `LAST_30_DAYS`, the first month comes out partial. The alternative is to count the whole month, which mixes in events outside the period. I recommend the cut and recording it in the README.
6. **"Dias corridos com decimais"** (calendar days with decimals). Each decision counts whole calendar days, in the Recife time zone, and only the average has a decimal, as in the designer dashboard.
7. **Alerts of the submitted calculation.** They come from the `ProjectVersion` of the last submission in the period. A project without a version (an old database without the `ProjectVersionBackfill`) goes in with 0 alerts. The category is the project's current one, which may have changed between cycles.
8. **Municipality as text.** Grouping is by the exact text; "Recife" and "RECIFE" become different rows. The address comes from the CEP (Brazilian postal code), so the risk is low; there is no normalization in the plan.
9. **No limit in `repeatedRejections`.** The README does not define one; with the current volume the list is short. If it grows, limit it to 10 like the ranking.
10. **Ranking order by stage.** The `stage` tie-break in JPQL follows the enum name, not the order of the tabs. Same behavior as the designer's.
11. **Performance.** The calculation in Java loads the review history of the projects active in the period. In the admin's `CURRENT_YEAR` that is the whole year's database, still small. The `idx_project_event_timeline` index serves the sorting; if it gets heavy, an index on `(type, occurred_at)`.

## 4. Verification in the App

Start Postgres, the back end (`./mvnw spring-boot:run` in `app/back`) and the front end (`pnpm dev` in `app/front`). The seeds create the users with the password `senha@123` and the scenarios with dates relative to the moment of the seed; `SEED_RESET_SCENARIOS=true` recreates the dates.

Since the dashboard redesign (#258), the indicators sit at the end of the tracking column of the analyst's and the manager's "Painel" (dashboard), starting from the section "Projetos no Período" (projects in the period), which carries the period in the caption. The period selector is at the top; the green band and "Exige Ação" (requires action) always show today.

- **`analista@ampere.com` (Ana Analista).** The section "Projetos no Período" and the following ones count only the projects assigned to her. The ranking's projects open. There is no repeated rejection in her scope; "Mais de Uma Reprovação" (more than one rejection) shows the empty message.
- **`revisor@ampere.com`.** Has the two scenarios with two rejections; "Mais de Uma Reprovação" lists both in "Últimos 90 dias" (last 90 days).
- **`admin@ampere.com`.** The team's indicators sit below "Carga por Analista" and "Usuários" (users), and the received ones include the project awaiting assignment.
- **Designer.** The direct call responds 403:

```bash
TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/login -H 'Content-Type: application/json' -d '{"email":"user@ampere.com","password":"senha@123"}' | jq -r '.data.token')
```

```bash
curl -s -o /dev/null -w '%{http_code}\n' -H "Authorization: Bearer $TOKEN" 'http://localhost:8080/api/dashboard/review?period=LAST_90_DAYS'
```

Changing the period on the "Painel" changes only the indicators; the green band and "Exige Ação" do not change.
