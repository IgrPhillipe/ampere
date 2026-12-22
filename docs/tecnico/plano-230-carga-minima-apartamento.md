# Plan for #230: Minimum Lighting and Outlet Load of the Apartment

AT08-US03. Item 6.27.1.1 of DIS-NOR-030 requires considering, in a three-phase apartment, the minimum lighting and outlet load of item 6.26.1.1: outlets by built area (Tabela 5) and 100 W per light point in each room. Today `ResidentialGroup` accepts the declared component `a` without checking this minimum, does not have the number of rooms, and Tabela 5 is not seeded.

## Overview

- **Where it goes in.** In group validation, not in the calculation. The demand of the apartment's component `a` stays the same (Tabela 6 on the total, power factor 1.00). A load below the minimum becomes a "Revisar" (needs review) issue and blocks the calculation, like the 75 kW limit.
- **Three-phase only.** Single-phase declares the total load (item 6.28.1) and has no per-component loads to check.
- **Lighting.** `cômodos × 100 W`, one light point per room or corridor. The value comes from the item's text, not from a table, and is a domain constant, in the same pattern as `LOW_VOLTAGE_LIMIT_KW` (item 6.2.1).
- **Outlets.** Minimum of Tabela 5 by area. A table value, so persisted and versioned like the others.
- **Separation between lighting and outlets.** It already exists in the load item: `LampTechnology` says whether the component `a` item is lighting (with the lamp) or general-use outlets. The front end already shows the field "Iluminação ou tomadas" (lighting or outlets) on the apartment loads, but the back end only requires it outside residential.

### Domain Model

Validation with the normative tables belongs to #229, which goes in first and defines the common contract. #230 only adds the minimum rule on top of it.

**From #229, merged prerequisite:**

| Piece | Role |
| :--- | :--- |
| `ConsumerUnitGroup.validate(DemandContext)` and `status(DemandContext)` | Replace `validate()` and `status()` in `ConsumerUnitGroup` and in the subclasses. Each subclass still owns its own validation (polymorphism). `DemandContext` is the record that already exists: `(NormativeTables tables, SupplyVoltage voltage, ConnectionType connectionType)` |
| `NormativeTables.contains(NormativeTableCode)` | Says whether the table is in the set without throwing `MissingNormativeValueException`. Validation runs on every `GET` of the list and cannot fail with 500 |
| `ProjectDemandContexts` (`@Service`) | `contextFor(Project)`, with `tablesFor` and `fixedRevisions` moved out of `DemandCalculationService`. A project without a submission reads the published tables; a submitted project, the pinned revisions |
| `ValidatedGroup(ConsumerUnitGroup group, DemandContext context, List<ValidationIssue> issues)` | The service validates once and delivers group, context and issues to the controller; `ConsumerUnitGroupResponse.from(ValidatedGroup)` stops calling `validate()` |
| `GroupValidation.of(groups, context)` | Total of issues with the project's context |

**From #230:**

| Piece | Role |
| :--- | :--- |
| `ApartmentMinimumLoad` (apartment minimum load) | New class, final and immutable, in `domain`. Receives rooms and usable floor area; `check(List<LoadItem>, NormativeTables)` adds up the component `a` items by `LampTechnology.lighting()`, compares lighting with `rooms × 0.1` kW and outlets with Tabela 5, and returns the issues. It encapsulates the rule of item 6.26.1.1 in one place |
| `ResidentialGroup` | `Integer rooms` field, stored only in three-phase, like `loads`. `validate(DemandContext)` passes `context.tables()` to `ApartmentMinimumLoad` |
| `LoadCategory.LIGHTING_AND_OUTLETS.issues` | Now requires `lampTechnology` in the apartment too, with its own message |
| `NormativeTableCode.T5_...` | New constant for Tabela 5 of DIS-NOR-030 |

The `domain` still does not import `repository`: the tables arrive through the `NormativeTables` interface, inside the `DemandContext`, as in the calculation.

## 1. New Field: Number of Rooms

Name in code: `rooms`. "Quartos" (bedrooms) (`bedrooms`) already exists and does not serve: a room includes living room, kitchen, bathroom and laundry area.

| Layer | File | Change |
| :--- | :--- | :--- |
| Domain | `domain/GroupSpec.java` | `Integer rooms` component at the end, with a 13-argument constructor that leaves it null: only whoever builds a three-phase apartment passes the field, and the other calls (and #229's fixtures) do not change |
| Entity | `domain/ResidentialGroup.java` | `private Integer rooms`, nullable `rooms` column (single table of `SINGLE_TABLE`). `applySpec` stores it in three-phase and clears it in single-phase; `spec()` returns it; `getRooms()`; `summary()` includes "8 cômodos" (8 rooms) when provided |
| Input | `dto/ConsumerUnitGroupRequest.java` | `@Min(value = 1, message = "O número de cômodos deve ser no mínimo {value}.") @Max(value = 50, message = "O número de cômodos deve ser no máximo {value}.") Integer rooms` |
| Output | `dto/ConsumerUnitGroupResponse.java` | `Integer rooms`, omitted when null (`NON_NULL`) |
| Controller | `controller/ConsumerUnitGroupController.java` | `parametersOf` passes on `request.rooms()`. The mapping by `ValidatedGroup` already comes from #229 |
| OpenAPI | request and response | `@Schema(description = "Cômodos do apartamento trifásico; define a carga mínima de iluminação (DIS-NOR-030, item 6.26.1.1)")`. Check in `/api/docs` that `POST` and `PUT /api/projects/{projectId}/consumer-unit-groups` show the field and the limits |
| History | `service/VersionFieldLabels.java` | `Map.entry("rooms", "Cômodos")` |
| API schema (front end) | `app/front/src/services/consumer-units/schemas/consumer-unit-group.schema.ts` | `rooms: z.number().int().positive().nullish()` in `residentialGroupSchema` |
| Payload type | `app/front/src/services/consumer-units/types.ts` | `rooms?: number \| null` |
| Form schema | `app/front/src/features/projects/schemas/consumer-unit-group.schema.ts` | `rooms: optionalNumber(...)`, integer, from 1 to 50, messages equal to the back end's |
| Form | `app/front/src/features/projects/components/GroupSheet/ResidentialGroupForm.tsx` | Field "Cômodos e corredores" (rooms and corridors) only in three-phase, with the description "Define a carga mínima de iluminação, 100 W por cômodo ou corredor (DIS-NOR-030, item 6.26.1.1)." (defines the minimum lighting load, 100 W per room or corridor); `submit` sends `rooms` only in three-phase; switching to single-phase clears the value, like `items`. Review the `sm:col-span-2` of `compactUnit`, which today closes the row in three-phase |

## 2. Issues and Messages

All for the three-phase apartment. `field` is the path the front end uses to focus the field (`toFormField` swaps `loads` for `items`).

| Situation | Severity | `field` | Message |
| :--- | :--- | :--- | :--- |
| No rooms | "Falta Dado" (missing data) | `rooms` | “Informe o número de cômodos e corredores. Ele define a carga mínima de iluminação do apartamento (DIS-NOR-030, item 6.26.1.1).” (Enter the number of rooms and corridors. It defines the apartment's minimum lighting load.) |
| Component `a` item without classification | "Falta Dado" | `loads[i].lampTechnology` | “Informe se "Tomadas" é iluminação, e com que lâmpadas, ou tomadas de uso geral. A carga mínima de cada uma é conferida em separado (DIS-NOR-030, item 6.26.1.1).” (State whether "Tomadas" is lighting, and with which lamps, or general-use outlets. The minimum load of each is checked separately.) |
| Lighting below the minimum | "Revisar" | `loads[i].power` of the first lighting item, or `rooms` without any | “Iluminação de 0,6 kW abaixo do mínimo de 0,8 kW para 8 cômodos e corredores, 100 W por ponto de luz em cada um (DIS-NOR-030, item 6.26.1.1).” (Lighting of 0.6 kW below the minimum of 0.8 kW for 8 rooms and corridors, 100 W per light point in each.) |
| Outlets below the minimum | "Revisar" | `loads[i].power` of the first outlet item, or `loads` without any | “Tomadas de 2,0 kW abaixo do mínimo de X kW para 180 m² de área útil (DIS-NOR-030, item 6.26.1.1, Tabela 5).” (Outlets of 2.0 kW below the minimum of X kW for 180 m² of usable floor area.) |

The numbers come from `DeclaredValues.decimal`. The checks only run with the data they depend on: without rooms there is no lighting check; without usable floor area, only the area issue that already exists; with an item without classification, neither of the two, so as not to flag a minimum on an incomplete sum.

## 3. Tabela 5

"Número Mínimo de Tomadas em Função da Área Construída" (minimum number of outlets by built area), Annex II, p. 65/142, transcribed in `fontes-normativas.md` with both readings. Outlets only: 100 W per general outlet and 600 W per kitchen outlet, in 13 area bands closed at the top, up to 250 m².

In the seed, `T5_MINIMUM_OUTLETS` is a banded table (`ranged`) over "Área total (m²)" (total area (m²)), with Total I + II in W as the value and the quantities of 100 W and 600 W outlets as second and third values. `ApartmentMinimumLoad` converts the total to kW. Above 250 m² the table has no row: the outlet minimum is not checked and generates no issue.

## 4. Files to Change

| File | Change |
| :--- | :--- |
| `domain/NormativeTableCode.java` | Tabela 5 constant |
| `domain/ApartmentMinimumLoad.java` | New |
| `domain/ResidentialGroup.java` | `rooms`, minimum in `validate(DemandContext)` |
| `domain/LoadGroup.java`, `domain/EvChargingGroup.java` | null `rooms` in `spec()` |
| `domain/LoadCategory.java` | Classification required in the apartment |
| `domain/GroupSpec.java` | `rooms` |
| `config/NormativeTableSeed.java` | Tabela 5 rows |
| `config/DataSeeder.java` | Seeds the tables whose code is missing, not only the empty database (section 6) |
| `config/EnumCheckConstraints.java` | `normative_table.code`, so the new code passes the `CHECK` |
| `config/ScenarioGroups.java`, `config/DemoScenarios.java` | Rooms and classification of the 2026-2047 penthouse |
| `service/DemandCalculationService.java` | `sameInput` ignores null fields (risk 3) |
| `service/VersionFieldLabels.java` | `rooms` label |
| `dto/ConsumerUnitGroupRequest.java`, `dto/ConsumerUnitGroupResponse.java`, `controller/ConsumerUnitGroupController.java` | New field |
| Front end: the files of section 1 and `ResidentialGroupForm.test.tsx` | Field, schemas and tests |
| `docs/tecnico/engine-calculo.md` | "Number of rooms" parameter in section 3 and a new row in "Normative Validations" |
| `docs/tecnico/fontes-normativas.md` | Tabela 5 transcribed and listed in "Parametric Tables to Persist" |
| `docs/produto/dados-de-demonstracao.md` | 2026-2047 row |

The back-end paths are relative to `app/back/src/main/java/br/com/ampere/`. These are not on the list because they come from #229: `ConsumerUnitGroup`, `NormativeTables`, `NormativeTableSet`, `ProjectDemandContexts`, `ValidatedGroup`, `GroupValidation` and the callers (`ConsumerUnitGroupService`, `DesignerDashboardService`, `SpreadsheetExportService`, `CalculationWorkbook`).

## 5. Slices

Each slice goes in with its test and ends with `./mvnw spotless:apply` and `./mvnw clean verify` green (or `pnpm validate && pnpm test && pnpm build` for the front-end one).

**Prerequisite: slice 2 of #229 merged.** It brings `validate(DemandContext)`, `status(DemandContext)`, `NormativeTables.contains`, `ProjectDemandContexts`, `ValidatedGroup` and `GroupValidation.of(groups, context)`. Slice 1 below does not depend on it; slices 2 to 4 do.

### Slice 1: Tabela 5 Seeded (Done)

- Constant in `NormativeTableCode`, rows in `NormativeTableSeed`, `normative_table.code` in `EnumCheckConstraints`, `DataSeeder` seeding the missing code.
- **Done when:** on a new database and on an already seeded one, "Tabelas Normativas" (normative tables) shows Tabela 5 published, with item and page; the five Annex I examples keep passing; a seed integration test covers the database that already had the other tables and duplicates none.
- The seeding into an existing database and the `CHECK` belong to #230; #229 does not touch them.

### Slice 2: Number of Rooms in the Contract (Done)

- `rooms` from `GroupSpec` to the response, OpenAPI, `VersionFieldLabels`, `summary()`.
- "Falta Dado" issue without rooms in three-phase.
- `sameInput` ignores null fields.
- **Done when:** `POST` and `PUT` accept and return `rooms`; `rooms: 0` and `rooms: 51` come back 400 with the message; three-phase without rooms comes back `MISSING_DATA` with `field: "rooms"`; single-phase with `rooms` comes back without the field; a calculation saved before the field stays current.

### Slice 3: Classification of Component `a` in the Apartment (Done)

- `LoadCategory.LIGHTING_AND_OUTLETS.issues` requires `lampTechnology` in the apartment.
- The 2026-2047 penthouse with "Tomadas" (outlets) in `GENERAL_OUTLETS` and "Iluminação" (lighting) with the lamp of Example 3, if it says which, or `COMPACT_FLUORESCENT_LED`. Start from the penthouse as #229 left it.
- **Done when:** an item without classification generates the issue of section 2; the individual demand of 2026-2047 does not change from #229's value, because the residential component `a` does not read the lamp.

### Slice 4: Lighting and Outlet Minimum (Done)

- `ApartmentMinimumLoad` and the call in `ResidentialGroup.validate(DemandContext)`, with `context.tables()`.
- "Revisar" issues of section 2.
- Rooms of the 2026-2047 penthouse (decision 5) and expected numbers of `DemoScenarioSeederIntegrationTest` and `IndividualDemandTest` updated on top of #229's, if the penthouse changes.
- **Done when:** the tests of section 7 pass; `GET /validation` returns `canCalculate: false` with a load below the minimum and `POST /calculations` returns 422; 2026-2047 stays without an issue and with the calculation current.

### Slice 5: Front End (Done)

- Schemas, type and field "Cômodos e corredores". Like the usable floor area and the power, the field saves empty and the gap becomes a "Falta Dado" issue; without the required mark, which the form reserves for what it requires itself.
- **Tests** in `ResidentialGroupForm.test.tsx`: the field appears only in three-phase; it disappears and is cleared when switching to single-phase; the payload sends `rooms` in three-phase and `null` in single-phase; 0 and 51 show the error; the issue with `field: "rooms"` focuses the field.
- **Done when:** `pnpm validate`, `pnpm test` and `pnpm build` pass; in the browser, the issue appears on the group and disappears once fixed.
- It can run in parallel with slices 3 and 4 after 2, which pins the contract. #230 is labeled Backend: if the front end needs its own issue, open it before starting.

### Slice 6: Documentation and Check (Done)

- `engine-calculo.md`, `fontes-normativas.md` and `dados-de-demonstracao.md` (section 4).
- Check in the app (section 9).

## 6. Demo Scenarios and Already Seeded Databases

**Scenarios.** Only 2026-2047 (Residencial Torres do Pina) has a three-phase apartment: "Cobertura" (penthouse), 2 units, 180 m², 3 bedrooms, with the loads of Example 3 of DIS-NOR-030 (outlets 3.0 kW, lighting 1.2 kW). #229 changes the penthouse's installed load first; #230 then adds the rooms and the classification of the two items and updates the expected numbers. Example 3 has 180 m² and 12 rooms, and the penthouse uses the same 12: it sits exactly at the minimum, 1.2 kW of lighting (12 × 100 W) and 3.0 kW of outlets (Tabela 5, 170 < S ≤ 200), with no issue. `DemoScenarioSeederIntegrationTest` already requires every seeded group to validate without issues and the 2026-2047 calculation to be current; those assertions hold the slice.

**New column.** `rooms` is nullable, because `consumer_unit_group` is the single table of the three subclasses. `ddl-auto=update` adds the column without `docker compose down -v`, as happened with `bedrooms` and `connection_type`.

**Existing groups.** They keep `rooms` null and move to "Falta Dado" when three-phase; component `a` items without classification too. This is the correct behavior: the minimum was never checked. There is no backfill of user data, because the number of rooms cannot be inferred.

**2026-2047 on an already seeded database.** `DemoScenarioSeeder` only creates a missing protocol, so the old project stays without rooms and moves to "Falta Dado". In development and on the demo deploy, starting once with `ampere.seed.reset-scenarios=true` (`SEED_RESET_SCENARIOS=true`) recreates the seed scenarios with the new data and does not touch user projects.

**Tabela 5 on an already seeded database.** `DataSeeder.seedNormativeTables` today exits when there is any table. It now inserts each `NormativeTableSeed` code missing from the database, with `registeredAt` and `verifiedAt` equal to those of the Tabela 6 published by the seed, so that the pinned revisions of an old protocol find it (`FixedRevisions.selects` uses the validity on the date of the first submission). Without the `CHECK` rewritten in `EnumCheckConstraints`, the `INSERT` of the new code is rejected.

## 7. Minimum Tests

`domain/ApartmentMinimumLoadTest.java` (unit, with `DemandFixtures.tables()`; the group cases build the `DemandContext` with those tables), cases in `domain/ConsumerUnitGroupTest.java` and, in integration, `controller/ConsumerUnitGroupApiIntegrationTest.java` and `service/ConsumerUnitGroupServiceIntegrationTest.java`.

**By room.**

- 8 rooms and 0.8 kW of lighting: no issue; equal to the minimum passes.
- 8 rooms and 0.79 kW: "Revisar", with 0.8 kW, 8 rooms and item 6.26.1.1 in the message.
- Lighting in two items, one with quantity 4: add up `quantidade × potência` before comparing.
- Rooms provided and no lighting item: "Revisar", with `field: "rooms"`.
- No rooms: "Falta Dado" on `rooms` and no lighting issue.
- Single-phase with rooms in the request: the field is discarded and no new issue appears.

**By area.**

- Area at the upper limit of a Tabela 5 band: uses the band below, as in Quadro 35.
- Outlets equal to the minimum: no issue. One hundredth below: "Revisar", with the area, the minimum and Tabela 5 in the message.
- Area above 250 m²: Tabela 5 has no row; no outlet issue, and the lighting one remains.
- No usable floor area: only the area issue that already exists.
- Tabela 5 absent from the set: no exception, no outlet issue, and the lighting one remains (decision 4).
- Rejected project with revisions pinned before Tabela 5: same rule as the previous case.

**Classification.** Component `a` item without `lampTechnology`: "Falta Dado" on the item's path, and neither of the two checks.

**Through the API.** Three-phase below the minimum: `POST` returns 200 with `status: "REVIEW"`; `GET /validation`, `canCalculate: false`; `POST /calculations`, 422. Fixed by `PUT`: `status: "VALIDATED"`.

## 8. Point of Contact with #229

#229 (motors per Tabela 19) goes in first and owns the common plumbing. #230 starts from it merged.

- **Validation with context: from #229.** `validate(DemandContext)` and `status(DemandContext)`, `NormativeTables.contains(NormativeTableCode)`, `ProjectDemandContexts.contextFor(Project)`, `ValidatedGroup(group, context, issues)`, `ConsumerUnitGroupResponse.from(ValidatedGroup)` and `GroupValidation.of(groups, context)`. #230 creates none of these pieces: it only uses `context.tables()` in `ResidentialGroup.validate`.
- **Seed: from #230.** Tabela 5 in `NormativeTableCode` and `NormativeTableSeed`, `DataSeeder` seeding the missing code and `normative_table.code` in `EnumCheckConstraints`. #229 does not touch this. The merge conflict in `NormativeTableSeed` and `NormativeTableCode`, if any, is mechanical.
- **`sameInput`.** #229 saves the `motorInstalledLoad` key in the snapshot when there is a motor; ignoring null fields (risk 3) is compatible with it.
- **`ScenarioGroups.penthouseLoads` and 2026-2047.** #229 changes first the penthouse's installed load and the expected numbers of Example 3. #230 adds rooms and classification on top of its version and updates `DemoScenarioSeederIntegrationTest`, `IndividualDemandTest` and the note in `engine-calculo.md` afterwards.
- **`ResidentialGroup` and `LoadCategory`.** #229 reads motors in component `g`; this one changes the validation of component `a`. Same files, different sections.

## 9. Verification in the App

Start Postgres, the back end (`./mvnw spring-boot:run` in `app/back`) and the front end (`pnpm dev` in `app/front`), with `SEED_RESET_SCENARIOS=true` on the first start.

- **"Tabelas Normativas"** (`admin@ampere.com`): Tabela 5 published, with item and page.
- **2026-2047** (`user@ampere.com`): the "Cobertura" opens with "Cômodos e corredores" at 12, without an issue, and the calculation stays current. Lowering the rooms changes nothing; raising to 13 leaves the 1.2 kW of lighting below 1.3 kW, the group goes to "Revisar" and the calculate button locks. Switching the connection to single-phase hides the field.
- **New project:** a three-phase group without rooms shows "Falta Dado", and the issue focuses the field.
- **`/api/docs`:** `rooms` in `POST` and `PUT /api/projects/{projectId}/consumer-unit-groups`, with the limits.

## 10. Risks and Open Decisions

1. **Tabela 5 values. Resolved.** Transcribed from DIS-NOR-030 REV 07, p. 65/142, with two readings, in `fontes-normativas.md`.
2. **Built area or usable floor area. Resolved: usable floor area.** Tabela 5 uses built area; the group only has usable floor area, which is smaller and loosens the minimum. The message says "área útil" (usable floor area), and the criterion goes into "Criteria Adopted in the Implementation" of `engine-calculo.md`, together with that for above 250 m²: no outlet check and no issue, because the standard requires declaring the outlets and the table has no row.
3. **Current calculations become outdated.** `sameInput` compares the saved `GroupSpec` with the current one; the new field appears as `rooms: null` and does not exist in the old JSON, so every residential calculation already saved would become outdated. Slice 2 removes the null fields from both trees before comparing. It is compatible with the `motorInstalledLoad` key, which #229 saves only when there is a motor. Version comparison does not change: `ProjectVersionService` already discards null leaves when flattening the JSON, and an absent field and `null` fall into the same case.
4. **Tabela 5 absent.** A draft project on a database without Tabela 5, or a rejected one with revisions pinned before it, would have no way to resolve a table issue: the pinned revision never includes it. I recommend not checking the outlets in that case, without an issue, and keeping the lighting check, which does not depend on a table. The alternative, "Revisar" with "publique a Tabela 5" (publish Tabela 5), locks the resubmission of those protocols forever.
5. **Rooms of 2026-2047. Resolved: 12.** Example 3 (p. 52 and 53) has 180 m² and 12 rooms; 3,000 W outlets and 1,200 W lighting sit exactly at the minimum.
6. **One point per room. Resolved.** Item 6.26.1.1 asks for at least one light point per room or corridor, with 100 W per point. A corridor also counts: the field is called "Cômodos e corredores".
7. **Mandatory classification.** Requiring "Iluminação ou tomadas" in the apartment adds one field per component `a` item and puts "Falta Dado" on every registered three-phase one. The alternative, comparing the component total with the sum of the two minimums, dispenses with the field, but does not detect outlets below the minimum offset by lighting above it. I recommend requiring it, as the issue asks for the check to be separate.
8. **Groups of already submitted projects.** Validation also runs when reading projects under review and approved: a three-phase group submitted before the change appears as "Falta Dado" to the analyst. It blocks nothing, because those projects do not recalculate. If it is a bother in the demo, `SEED_RESET_SCENARIOS` fixes the seed ones.
9. **Cost of validation.** With #229's `ProjectDemandContexts`, the group list and the designer dashboard load the project's tables. `pendingStage` already receives the published ones once for all drafts; rejected ones read the pinned revisions, one query per project. The volume is small.
10. **Front end in a back-end issue.** #230 is Backend, but the field has no use without the form. If the team wants to track the front end separately, open the issue before slice 5.
