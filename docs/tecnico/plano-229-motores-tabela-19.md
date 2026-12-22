# Plan for #229: Motor Load from Tabela 19

AT07-US03. The installed load of motors now comes from the absorbed power (kW) of Tabela 19 of DIS-NOR-030 (Tabela 18 for single-phase), and not from the physical conversion of `PowerUnit` (1 CV = 0.7355 kW). Group validation, the 75 kW limit, `loadPerUnitKw`, the step total and the calculation now use the same number.

## Overview

- **Where it is today.** `LoadItem.declaredLoadKw()` converts the nameplate through `PowerUnit.toKilowatts`. It feeds `LoadGroup.loadPerUnitKw`, `ResidentialGroup.getUnitLoadKw` (sum of the three-phase loads), the 75 kW limit in `ResidentialGroup.validate`, `ConsumerUnitGroup.declaredLoadKw`, `GroupValidation.totalDeclaredLoadKw`, `IndividualDemand.installedKw` and the `LOW_VOLTAGE_LIMIT` check. The demand (kVA) of component `g` already reads Tabela 18/19 in `LoadCategory.motorKva`.
- **Tabela 19 already seeded.** `NormativeTableCode.T19_THREE_PHASE_MOTORS` and `T18_SINGLE_PHASE_MOTORS` exist, and `NormativeTableSeed.tabela18/19` save both columns: absorbed power in kW (`value()`) and in kVA (`secondValue()`). This issue does not change the seed.
- **Same row for kW and kVA.** The installed load reads the same row `motorKva` already picks: nameplate in CV or HP directly, nameplate in kW converted to CV, and power outside the table by the next row (criterion 6 of `engine-calculo.md`). The kW comes from `value()` and the kVA stays in `secondValue()`.
- **Connection.** `LOAD` group: the building's connection, as in demand (`DemandContext.connectionType().motorTable()`). Three-phase apartment: always Tabela 19, through the unit context that `ResidentialGroup.individualDemand` already builds.

### How the Tables Reach the Installed Load

The rule lives in the domain, through `LoadCategory` polymorphism, and the tables come in through the `DemandContext` the calculation already uses (tables, voltage and connection of the building). No service calculates load. The contract is the same as in the #230 plan: #229 goes in first and owns this plumbing (Slices 1 and 2); #230 only reads `context.tables()` in its rule.

| Class | Change |
| :--- | :--- |
| `LoadCategory` | New `installedKw(LoadItem, DemandContext)`: the default is the nameplate conversion; `MOTORS` reads the kW column of the motor table; `PUMPS_AND_HOT_TUBS` reads the table when the nameplate comes in CV or HP and keeps the declared kW (decision 3). `motorKva` becomes `motorRating`, which returns the whole row and serves both uses |
| `LoadItem` | `declaredLoadKw()` goes away. `installedKw(DemandContext)`, which delegates to the category, and `plateKw()`, the physical conversion, package-private, come in. `validate(path, usage, context)` passes the context on to `LoadCategory.issues` |
| `ConsumerUnitGroup` and subclasses | `validate(DemandContext)`, `status(DemandContext)`, `loadPerUnitKw(DemandContext)` and `declaredLoadKw(DemandContext)`. `EvChargingGroup` and the single-phase apartment ignore the context |
| `ResidentialGroup` | `getUnitLoadKw(DemandContext)` adds up the loads through the unit context (three-phase). The 75 kW limit and `individualDemand` use this value. `spec()` no longer calls the sum: three-phase does not save `unitLoadKw` |
| `NormativeTables` | New `contains(NormativeTableCode)`, implemented in `NormativeTableSet`, so validation does not throw when the table is not published. Same name as in the #230 plan |
| `ProjectDemandContexts` (new, `@Service`) | `contextFor(Project)`: tables, voltage and connection of the building. Receives `tablesFor` and `fixedRevisions`, which move out of `DemandCalculationService` (revisions pinned after the first submission) |
| `DemandCalculationService` | `compute` now asks `ProjectDemandContexts` for the context. `revisionsFixedAt` delegates to `ProjectDemandContexts.fixedRevisions` |
| `GroupValidation` | `of(groups, context)` |
| `ValidatedGroup` (new, record) | `ValidatedGroup(ConsumerUnitGroup group, DemandContext context, List<ValidationIssue> issues)`: the boundary between service and controller. The service validates once and delivers the issues ready |
| `ConsumerUnitGroupService` | `list`, `create` and `update` return `ValidatedGroup`; `validation` builds `GroupValidation.of(groups, context)`. Asks `ProjectDemandContexts` for the context, without depending on `DemandCalculationService`. The table rows come through `@EntityGraph` with `rows` `EAGER`, so mapping after the transaction works |
| `ConsumerUnitGroupResponse` | `from(ValidatedGroup)`: reads the context for `loadPerUnitKw`, `declaredLoadKw` and `unitLoadKw`, and the issues and status from `issues`, without calling `validate` |

A motor without a row in the table (above 200 cv in Tabela 19 or 15 cv in 18) or an unpublished motor table becomes a **"Revisar"** (needs review) issue on the item, in `MOTORS.issues`, and blocks the calculation. In that case the item's load falls back to the nameplate conversion for display only. Validation and calculation never diverge: the calculation does not run with the issue open. Today this case only shows up as a 422 when calculating.

### Values That Change

| Case | Today (nameplate) | With the table |
| :--- | ---: | ---: |
| 1 cv three-phase | 0.7355 kW | 1.05 kW |
| 10 cv three-phase | 7.355 kW | 8.89 kW |
| 15 cv three-phase | 11.03 kW | 12.82 kW |
| 1 cv single-phase | 0.7355 kW | 1.14 kW |
| `exemplo3()` penthouse (2 motors of 1 cv, air conditioners in BTU/h) | 35.871 kW | 36.10 kW |

The demand in kVA does not change in any case: component `g` and the pumps in CV already use Tabela 18/19.

## 1. Example 3: 36.10 or 36.50 kW

The issue expects 36.10 kW for the `DemandFixtures.exemplo3()` penthouse. The fixture loads add up to 34.40 kW outside the motors; with 2 × 1.05 kW from Tabela 19, the total is **36.50 kW**, and not 36.10. The 0.40 kW difference is outside the motors.

The most likely hypothesis is the air conditioner: the fixture states 2 × 2.1 "kW" so that component `f` closes at 4.20 kVA, a value in VA from the standard (fixture comment: "air conditioners in VA"). If the standard lists the appliance's installed load in W (2 × 1.9 kW, per Tabela 11), the sum closes at 34.00 + 2.10 = 36.10 kW. The engine has no field for separate W and VA on the air conditioner, and Tabela 11 is not seeded.

The check is Slice 0, in the PDF, before the code. The fixture and the test cite DIS-NOR-030, Example 3, p. 52 to 55; the issue cites Annex I of DIS-NOR-053, item 1.4. Slice 0 confirms which example gives the 36.10 kW.

**Resolved in Slice 0.** The example is the one in DIS-NOR-030 (p. 52 to 55), with the air conditioners at 2 × 1,900 W in the load and 2 × 2,100 VA in component `f`.

**Revised decision: fixed in this issue (Slice 6).** The air conditioner now accepts capacity in BTU/h (`PowerUnit.BTU_H`) and reads Tabela 11, seeded here: the W goes into the installed load through `LoadCategory.AIR_CONDITIONING.installedKw` and the VA into component `f`, following the same pattern as the motors. The fixture declares 2 × 14,000 BTU/h, and Example 3 reaches the standard's 36.10 kW with `f` at 4.20 kVA. There is no known divergence.

## 2. Slices

Each slice goes in with its tests. The unit tests are in `src/test/java/br/com/ampere/domain/` with `DemandFixtures` (tables from `NormativeTableSeed.all`); the integration tests follow `DemandCalculationIntegrationTest` and `ConsumerUnitGroupControllerTest`.

### Slice 0: Check of Example 3

- Read the example's pages in the PDF (procedure in `fontes-normativas.md`, without `pdftotext` for values) and transcribe the list of loads with the installed load of each one.
- Record in `fontes-normativas.md`, next to Examples 1 and 2, the example's table and where the difference between 36.50 and 36.10 kW comes from.
- **Done when:** the test's expected value is decided (decision 1) and the origin of the 0.40 kW is written down.

### Slice 1: Installed Load from the Table in the Domain

- `LoadCategory.installedKw` and `motorRating`; `LoadItem.installedKw(context)` and `plateKw()`; `NormativeTables.contains` and the implementation in `NormativeTableSet`.
- `ConsumerUnitGroup`, `LoadGroup`, `ResidentialGroup` and `EvChargingGroup` with `DemandContext` in `validate`, `status`, `loadPerUnitKw` and `declaredLoadKw`.
- `MOTORS.issues`: "Revisar" issue for a motor without a row in the table or an unpublished table, with the field `items[i].power` or `loads[i].power`.
- `DemandEngine`: `LOW_VOLTAGE_LIMIT` and `Dind` read `installedKw` already calculated through the context.
- **Tests:**
  - `IndividualDemandTest`: the penthouse goes from 35.871 kW to the value of Slice 0, in the `Dind` row and in the `LOW_VOLTAGE_LIMIT` message. The demand stays at 26.58 kVA.
  - `ConsumerUnitGroupTest`: the 10 cv elevator adds 8.89 kW (9.355 becomes 10.89 with lighting); a motor in a `LOAD` group of a single-phase building reads Tabela 18 (1 cv = 1.14 kW); a 250 cv motor stays in "Revisar"; an unpublished motor table stays in "Revisar" without throwing; a motor declared in kW reads the row of the power converted to CV.
  - New case at the limit: a three-phase apartment with 74 kW by nameplate and above 75 kW by the table stays in "Revisar".
  - `LoadCategoryDemandTest`: a pump in CV enters the load through the table; a pump in kW, through the declared value.
  - `DemandEngineAnexoITest`: Examples 1 and 2 pass with no change in the kVA; add the installed load of the common area of Example 2 (2 × 12.82 + 2 × 2.95 kW of motors).
- **Done when:** `./mvnw test -Dtest='*Demand*,ConsumerUnitGroupTest'` passes and no call to `LoadItem`'s `declaredLoadKw()` is left.

### Slice 2: Context in the Services and the API

- `ProjectDemandContexts.contextFor(project)`, with `tablesFor` and `fixedRevisions` coming from `DemandCalculationService`. `compute` and `revisionsFixedAt` start using it.
- `GroupValidation.of(groups, context)` in `DemandCalculationService.calculate`, `ConsumerUnitGroupService.validation` and `DesignerDashboardService.pendingStage`. In the dashboard, a draft without `submittedAt` uses `new NormativeTableSet(published)`, already loaded once; a rejected one uses `contextFor`.
- `ValidatedGroup`: `ConsumerUnitGroupService` validates each group once and returns the record; `ConsumerUnitGroupController` builds `ConsumerUnitGroupResponse.from(validatedGroup)`.
- `SpreadsheetExportService` and `CalculationWorkbook.addGroups`, `MemorialPdfService.addConsumerUnits` and `DesignerDashboardService` ask `ProjectDemandContexts` for the context for `loadPerUnitKw` and `status`.
- `NormativeTableSeed`, `DataSeeder` and `EnumCheckConstraints` are left for Slice 6.
- **Tests:** `ConsumerUnitGroupControllerTest`: `loadPerUnitKw`, `declaredLoadKw` and `unitLoadKw` of a group with a motor come from the table in `GET`, `POST` and `PUT`; `GET .../validation` adds up the same total. `DemandCalculationIntegrationTest`: a group in "Revisar" because of the table gets 422 when calculating, with the same message as the listing. Integration without `publishTables()` with a motor: the listing responds 200 with the unpublished table issue.
- **Done when:** `./mvnw clean verify` passes, no service adds up load on its own, `ConsumerUnitGroupService` does not depend on `DemandCalculationService` and `ConsumerUnitGroupResponse` does not call `validate`. This is the slice #230 depends on.

### Slice 3: Memorial Cites Tabela 19

- `ResidentialGroup.individualDemand`: the row for three-phase with motors states the origin, for example "Cobertura (trifásico, carga instalada de 36,10 kW, motores pela Tabela 19)" (penthouse (three-phase, installed load of 36.10 kW, motors per Tabela 19)).
- `LoadCategory.MOTORS.demand`: a note per item with the absorbed power, "Motor trifásico: 2 × 1,05 kW de carga instalada (Tabela 19)" (three-phase motor: 2 × 1.05 kW of installed load (Tabela 19)), next to the next-row note that `motorKva` already writes.
- `MemorialPdfService.addConsumerUnits`: a note below the "Unidades Consumidoras" (consumer units) table when some group has a motor, citing Tabela 19 or 18 of DIS-NOR-030, item 6.27.7, as the origin of the motor load.
- **Tests:** `IndividualDemandTest` with the new `Dind` row; `SubmissionIntegrationTest`, which already generates the memorial, with the note's text read from the PDF; a project without a motor does not get the note.
- **Done when:** the PDF of a project with a motor cites the table in both sections and that of one without a motor stays the same as today.

### Slice 4: Drafts with Motors Become Outdated

- `DemandCalculationService.input`: key `motorInstalledLoad` with the value `NORMATIVE_TABLE`, saved only when some group has a `MOTORS` item or a pump in CV or HP (detail in section 4).
- **Tests:** integration with a calculation saved before the rule (snapshot without the key, inserted directly through the repository): with a motor, `GET .../calculation/latest` responds `outdated: true` and an empty `changedTables`; without a motor, `outdated: false`. Recalculating clears the warning. A project under review with a motor stays `outdated: false`. Submitting a project awaiting submission with a motor recalculates, as `SubmissionService` already does.
- **Done when:** only the calculations of draft, rejected or awaiting submission projects with motors appear outdated.

### Slice 5: Documentation and Check

- `docs/tecnico/engine-calculo.md`: in component `g` and in "Individual Apartment Demand (Dind)", the installed load of motors from the kW column of Tabela 18/19; a new criterion in the "Criteria Adopted in the Implementation" table for a motor in kW and a pump in CV; replace "35,87" if cited.
- `docs/tecnico/fontes-normativas.md`: Example 3 transcribed in Slice 0.
- `PowerUnit`: the javadoc now says the physical conversion applies to everything except motors.
- `./mvnw spotless:apply` and `./mvnw clean verify`.
- Check in the app (section 6).
- **Done when:** the documentation no longer cites the 0.7355 conversion for motors and the back-end checklist of `CONTRIBUTING.md` passes.

### Slice 6: Air Conditioners from Tabela 11

- Seeding the missing code into an existing database and the `CHECK` of `normative_table.code`: #230's commit (`feat(back): seed the table codes missing from an existing database`), brought in by cherry-pick.
- `NormativeTableCode.T11_AIR_CONDITIONERS` and `NormativeTableSeed.tabela11`, with W and VA stored in kW and kVA.
- `PowerUnit.BTU_H`, with a `CHECK` of `power_unit` in `load_group_item` and `residential_group_load`. BTU/h outside component `f` becomes a "Revisar" issue.
- `LoadCategory.AIR_CONDITIONING`: `installedKw` from the W of Tabela 11; component `f` from the VA, with a note of the row read; above 60,000 BTU/h or without the table, "Revisar". In kW, the manufacturer's data, as before.
- `DemandFixtures.exemplo3()` and `ScenarioGroups.penthouseLoads` with 2 × 14,000 BTU/h.
- Front end: BTU/h unit in the selector, only for air conditioners (`powerUnitItemsFor`); the load preview leaves a BTU/h air conditioner to the back end.
- **Tests:** Example 3 at 36.10 kW, `f` at 4.20 kVA and demand of 26.58 kVA; 14,000 BTU/h on the 15,000 row; 80,000 BTU/h in "Revisar"; BTU/h on a motor in "Revisar"; front-end tests for the selector and the preview.
- **Done when:** `./mvnw clean verify` and `pnpm validate && pnpm test && pnpm build` pass.

## 3. Files

**Back end, code:** `domain/LoadCategory.java`, `domain/LoadItem.java`, `domain/ConsumerUnitGroup.java`, `domain/LoadGroup.java`, `domain/ResidentialGroup.java`, `domain/EvChargingGroup.java`, `domain/DemandEngine.java`, `domain/NormativeTables.java`, `domain/NormativeTableSet.java`, `domain/PowerUnit.java` (javadoc), `service/DemandCalculationService.java`, `service/ProjectDemandContexts.java` (new), `service/ValidatedGroup.java` (new), `service/GroupValidation.java`, `service/ConsumerUnitGroupService.java`, `service/DesignerDashboardService.java`, `service/CalculationWorkbook.java`, `service/SpreadsheetExportService.java`, `service/MemorialPdfService.java`, `controller/ConsumerUnitGroupController.java`, `dto/ConsumerUnitGroupResponse.java`.

**Back end, tests:** `IndividualDemandTest`, `ConsumerUnitGroupTest`, `LoadCategoryDemandTest`, `DemandEngineAnexoITest`, `DemandFixtures`, `ConsumerUnitGroupControllerTest`, `ConsumerUnitGroupServiceIntegrationTest`, `DemandCalculationIntegrationTest`, `SubmissionIntegrationTest`, `ResidentialConnectionMigrationIntegrationTest` and the scenario seed tests (calls to `validate` and `status`).

**Docs:** `docs/tecnico/engine-calculo.md`, `docs/tecnico/fontes-normativas.md`.

**Slice 6:** `domain/NormativeTableCode.java`, `domain/PowerUnit.java`, `config/NormativeTableSeed.java`, `config/EnumCheckConstraints.java`, `config/DataSeeder.java` (#230's commit), `config/ScenarioGroups.java`; in the front end, `constants/consumer-unit-group.ts`, `GroupSheet/load-item.ts`, `GroupSheet/LoadItemsSection.tsx` and the `powerUnit` schema.

**No change:** the API contract beyond the new `BTU_H` value in `powerUnit`, and the database beyond the `CHECK`s rewritten on startup.

## 4. Drafts with an Outdated Calculation

Today a calculation becomes outdated when the saved input (`inputSnapshot`) differs from the current one or when a table used was superseded (`changedTables`). The rule change alters neither: the items are the same, and Tabela 19 was already listed in `normativeTableIds` for whoever has a motor.

Slice 4 saves the rule in the input: `motorInstalledLoad: NORMATIVE_TABLE`, only when the project has a motor or a pump in CV or HP. `sameInput` compares the current input with the saved one:

- an old calculation of a project with a motor does not have the key: `outdated: true`, and the designer recalculates;
- a project without a motor gets the key on neither side: nothing changes;
- a new calculation saves the key: it stays current.

#230 changes `sameInput` to ignore null fields in the comparison (the new number of rooms is null in old groups). The two changes are compatible: `motorInstalledLoad` is never null, so it keeps flagging the old calculations with motors.

The rest already exists: `latest` only marks as outdated a project that can still be submitted (draft, rejected, awaiting submission); submission recalculates an outdated project awaiting submission; the memorial and the spreadsheet refuse with 409 until recalculated; the dashboard's "Exige Ação" (requires action) points to the "Cálculo" (calculation) step. A project under review or approved keeps the calculation and the memorial issued in the version (`ProjectVersion`).

The alternative is to save each group's installed load in the input. Every old draft would become outdated, with or without a motor, and the input would no longer be only what the designer provided.

## 5. Effect on the API and the Front End

- **API.** No field added or removed. The values change for `loadPerUnitKw`, `declaredLoadKw` and `unitLoadKw` (three-phase) in `GET`, `POST` and `PUT /api/projects/{projectId}/consumer-unit-groups`, for `totalDeclaredLoadKw` in `GET .../consumer-unit-groups/validation`, the `Dind` row and the `LOW_VOLTAGE_LIMIT` message in the calculation, and `outdated` for drafts with motors. A new item may appear in `issues` (motor outside the table). The OpenAPI does not change.
- **Front end, no code.** The groups table and cards, the project summary and the units step read the numbers from the API and show the new values on their own. The outdated calculation warning already exists.
- **Front end, form preview.** `GroupSheet/unit-load.ts` (`sumLoadsKw`) adds up the nameplate with `powerUnitKw` (0.7355) for the preview and the 75 kW warning of the three-phase apartment. With motors, the preview stays below the back-end value until saved; after saving, the back-end issue appears on the group. The comment "as the back adds" stops being true. Decision 5.

## 6. Verification in the App

Start Postgres, the back end (`./mvnw spring-boot:run` in `app/back`) and the front end (`pnpm dev` in `app/front`), with `user@ampere.com` and the password `senha@123`.

- A draft with the scenarios' common area (12 cv elevator): the load per unit goes up per Tabela 19 in the group list, and the calculation made before the change appears as outdated. Recalculating clears the warning and keeps the demand in kVA.
- The `ScenarioGroups.penthouseLoads` penthouse (Example 3 loads): installed load at the value of Slice 0 in `Dind` and in the 75 kW check.
- A 250 cv motor in a `LOAD` group: the group stays in "Revisar" with the table message, and the calculate button is blocked.
- The memorial of a project with a motor carries the Tabela 19 note in "Unidades Consumidoras" and in the calculation record.

## 7. Point of Contact with #230

#230 (minimum lighting and outlet load) creates an issue in `ResidentialGroup.validate` that reads Tabela 5. It is the same problem as this issue, a normative table inside validation, and the two plans use a single contract:

- **Domain:** `validate(DemandContext)` and `status(DemandContext)` in `ConsumerUnitGroup` and subclasses; #230 reads `context.tables()`. `NormativeTables.contains(NormativeTableCode)` in both plans.
- **Service:** `ProjectDemandContexts.contextFor(Project)`, `GroupValidation.of(groups, context)` and `ValidatedGroup` at the boundary with the controller. #230's proposal (`validate(NormativeTables)`, `ProjectTables`) is dropped.
- **Order:** #229 goes in first and owns the plumbing. **#230 depends on Slice 2 of #229 merged into `main`** and only adds the Tabela 5 rule.
- **Seed:** seeding the missing code and the `CHECK` of `normative_table.code` belong to #230 (commit brought in by cherry-pick); #229 seeds only Tabela 11 on top of them, and #230 Tabela 5.
- **`sameInput`:** this issue's `motorInstalledLoad` key and #230's discarding of null fields coexist (section 4).
- **Expected values:** #229 sets the new installed load of `DemandFixtures.exemplo3()`, of `ScenarioGroups.penthouseLoads` and of the `2026-2047` scenario of `DemoScenarios`. #230, which goes in later, only adds rooms and updates the numbers if they change.
- **File conflict** that remains: `ResidentialGroup.validate`, `ConsumerUnitGroupTest` and the three-phase apartment fixtures, resolved by the order above.

## 8. Risks and Open Decisions

1. **Value of Example 3 (decided: 36.10 kW, per Tabela 11 in Slice 6).** With the current fixture, Tabela 19 gives 36.50 kW, not 36.10 kW (section 1). I recommend Slice 0 decide between fixing the fixture to the standard's list, if the difference is a wrongly transcribed data point, or pinning the test at 36.50 kW and recording the 0.40 kW as a divergence in `engine-calculo.md`, if the difference is W against VA of the air conditioner (Tabela 11, out of scope).
2. **Motor declared in kW.** The table row is picked by the power converted to CV, as in demand, and the installed load becomes the absorbed power of the table (10 kW on the nameplate go in as about 12 kW). The alternative is to keep the declared kW. I recommend following the table: kW and kVA from the same row.
3. **Pumps in CV or HP.** Criterion 7 already sends a pump in CV to the motor table for kVA. I recommend the installed load follow the same row; the issue cites only motors.
4. **Motor outside the table or unpublished table.** It becomes a "Revisar" issue on the group, and the displayed load falls back to the nameplate. The alternative, a null `loadPerUnitKw`, hides the step total. I recommend the issue with the nameplate on display.
5. **Front-end preview.** I recommend keeping the preview by nameplate, fixing the comment in `unit-load.ts` and leaving the final number and the 75 kW warning to the back end after saving. Copying Tabela 19 to the front end breaks the rule of not embedding normative values in the code, and there is no table read route for the designer. If the difference near 75 kW is a bother, a separate front-end issue.
6. **Cascading signatures.** `validate` and `status` with context change dozens of calls in the tests. `DemandFixtures` gains `validate(group)` and `status(group)` with the default context to contain the change.
7. **Extra queries.** The listing, the validation and the dashboard now load the project's tables. There are 18 small tables through `@EntityGraph`; in the dashboard, the published ones are already read once for all drafts. A rejected project in the dashboard does one extra query per project (`fixedRevisions`).
8. **Pinned revisions.** A project rejected after the first submission reads Tabela 19 from version 1 (`ProjectDemandContexts.contextFor` uses `tablesFor`), in validation and in calculation. Without this, the listing and the calculation could read different revisions.
9. **Already submitted projects.** Under review or approved with a motor, they keep the nameplate load in the calculation and the issued memorial. The group listing of these projects shows the new number, different from the version's memorial. It only goes away on a resubmission. The seed scenarios with `SEED_RESET_SCENARIOS=true` recalculate with the new rule.
10. **Name of the example.** The issue cites Example 3 of Annex I of DIS-NOR-053; the code cites Example 3 of DIS-NOR-030. Example 3 of Annex I in `DemandEngineAnexoITest` is the block grouping, disabled. Slice 0 corrects the citation in the comments and the documentation.
