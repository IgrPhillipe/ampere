# Calculation Engine: Inputs and Outputs

Specification of the parameters received and the outputs produced by the system, derived from DIS-NOR-053 REV 06, DIS-NOR-030 REV 07 and the LO-FI prototype.

The complete methodology, the parametric tables, the divergences between the standards and the verification procedure are in [`fontes-normativas.md`](fontes-normativas.md).

**Primary sources:**

- **DIS-NOR-053 REV 06**: "Edificações com Múltiplas Unidades Consumidoras até 34,5 kV" (Buildings with Multiple Consumer Units up to 34.5 kV). Neoenergia, 2025-09-09. Structure of the calculation and usable floor area method in Annex I, p. 106.
- **DIS-NOR-030 REV 07**: "Tensão Secundária a Edificações Individuais" (Secondary Voltage to Individual Buildings). Neoenergia, 2026-04-17. Installed load method in item 6.27, p. 47.

Both indicated by Neoenergia.

---

## Structure of the Calculation

**All demands are expressed in kVA.** There is no final conversion from kW to kVA: each demand component already comes out in kVA, with the power factors that DIS-NOR-030 defines per component.

```
Ded = Drf + Ds + Dc + Dve   [kVA]
```

| Component  | Definition                                      | Method                                       |
| :--------- | :---------------------------------------------- | :------------------------------------------- |
| **Drf**    | Demand of the residential apartments            | Usable floor area, DIS-NOR-053, Annex I      |
| **Ds**     | Condominium demand (common areas and services)  | Installed load, DIS-NOR-030, item 6.27       |
| **Dc**     | Demand of the commercial loads                  | Installed load, DIS-NOR-030, item 6.27       |
| **Dve**    | Demand of the electric vehicle chargers         | Demand factor of item 6.26 of DIS-NOR-053    |

The standard uses three notations for the same quantity, and the engine recognizes all three when checking against the examples: `Ded` in the methodology (Annex I, p. 106), `Dte` in the grouping of towers or blocks (Annex I, item 9) and `Df = (Dr × Fr) + Ds` in the worked examples, which cover the case with no commercial loads or charging. The canonical name in the system is `Ded`.

> **Source:** DIS-NOR-053 REV 06, Annex I, p. 106; DIS-NOR-030 REV 07, item 6.27, p. 47

---

## Inputs

### 1. Normative Parameters: Administrative Area

**The values of the normative tables are not extracted from PDF or embedded in the code. They are entered manually in an administrative area of the system.**

Automatic text extraction from PDF is not reliable for transcribing values: it loses formula subscripts, scrambles table columns and fails silently, returning a plausible and wrong number. No standard revision enters the system this way.

Each table is registered with:

| Field                             | Description                                                    |
| :-------------------------------- | :------------------------------------------------------------- |
| Standard and revision             | E.g.: DIS-NOR-053, REV 06                                      |
| Revision approval date            | From the header of the standard itself                         |
| Table identification              | E.g.: Quadro 35, Tabela 14                                     |
| Source item and page              | Page **printed in the footer of the standard**, not the PDF reader's |
| Table rows                        | Range or key, and the corresponding value                      |
| Registrant and registration date  | Author and date of typing                                      |
| Verifier and verification date    | Independent second reading, mandatory                          |
| Status                            | "Aguardando Revisão" (Awaiting Review), "Vigente" (In Force) or "Substituída" (Superseded) |

Rules of the administrative area:

- **Mandatory double reading.** A revision only leaves draft after verification by a person other than the one who registered it.
- **Only the registrant changes the draft.** The verifier reads what was typed and approves the version they read; anything changed afterwards goes back to verification. Deleting the draft is up to the registrant or the manager, so that an abandoned draft does not block the table.
- **One pending revision per table.** Another revision of the same table only enters after the pending one is approved or deleted. The database also guarantees the rule for two registrations at the same instant.
- **The five examples of Annex I are the publication gate.** Before publishing a revision, the system runs the five worked examples of the standard with the newly registered parameters. If any stops adding up, the revision is not published, which blocks typing errors in the parameters.
- **A published revision is not edited.** A new standard creates a new revision, and the previous one becomes superseded. An old calculation keeps pointing to the revision under which it was made.
- **One row per table in the listing.** The row shows the revision in force or, if the table was never published, the one awaiting review. When the revision in force has a draft awaiting approval, the row gets the "Revisão Pendente" (Pending Revision) badge. Clicking the row or the card opens the revision the row shows; only the "Revisar" (Review) or "Editar" (Edit) action and the attention bar lead to the draft. Superseded revisions leave the listing and stay in the history.
- **Filter and search by table.** A table is included when a single revision of it has the filtered status and the searched term. The row shows the first of those revisions in this order: in force, awaiting review, most recent superseded. In the "Substituída" filter, the row shows the old revision as it was, without the pending badge.
- **Revision history.** The table lists the revisions of the same code, those awaiting review first and the published ones from newest to oldest, with who registered, who approved and the validity period: "10/07/2026 a 15/11/2026" (from the first date to the second) on the superseded one, from its approval to that of the next revision, and "Desde 15/11/2026" (Since that date) on the one in force. Any revision opens on the same screen through the "Abrir" (Open) button, read-only; only the draft opens as editable for whoever registered it. The comparison shows the rows of two of them: added, removed and changed.

Tables to register:

| Table            | Standard | Content                                             |
| :--------------- | :---- | :----------------------------------------------------- |
| Quadro 35        | 053   | Apartment demand by usable floor area range            |
| Quadro 36        | 053   | Coincidence factor by number of apartments             |
| Quadro 37        | 053   | Safety factor by residential demand range              |
| Quadro 33        | 053   | Demand factor of the grouping of charging stations     |
| Tabelas 1 and 2  | 053   | Minimum by voltage, service drop and protection        |
| Tabelas 6 and 22 | 030   | Demand factor for lighting and outlets                 |
| Tabelas 7, 8 and 9 | 030 | Demand factor for heating, washing and cooking         |
| Tabelas 11 and 12 | 030  | Power and demand factor of air conditioners            |
| Tabela 13        | 030   | Demand factor of individual charging stations          |
| Tabela 14        | 030   | Demand factor of motors                                |
| Tabela 15        | 030   | Demand factor of special equipment                     |
| Tabela 16        | 030   | Demand factor of pumps and hydromassage                |
| Tabela 18        | 030   | Conversion of single-phase motor power in CV/HP to kW and kVA |
| Tabela 19        | 030   | Conversion of three-phase motor power in CV/HP to kW and kVA  |

> DIS-NOR-053 had seven revisions in less than four years, and DIS-NOR-030 went from REV 06 to REV 07 in five months. The two are revised independently, and **each calculation records both revisions applied**.

---

### 2. Building Identification and Classification

**Administrative data**

| Parameter            | Note                                 |
| :------------------- | :----------------------------------- |
| Project name         | Free text                            |
| Address and municipality | Defines the utility's jurisdiction |
| Protocol number      | Generated by the system              |

**Technical parameters.** They determine the applicable method and tables. The system derives the rule; the designer does not choose the table.

| Parameter                  | Reason                                                           | Source                         |
| :------------------------- | :--------------------------------------------------------------- | :----------------------------- |
| **Building type**          | Defines the applicable calculation method                        | DIS-NOR-053, items 6.22 to 6.25 |
| **Supply voltage**         | Determines the normative minimum value that may override the result | DIS-NOR-053, Annex I, item 8 |
| **Connection type**        | Single-phase or three-phase                                      | DIS-NOR-030, items 6.27 and 6.28 |
| **Service entrance standard** | Grouped collective metering or individual per unit            | DIS-NOR-053, item 6.17         |
| **Number of floors**       | Characterization of size, used in the validations                |                                |

**Building types and corresponding methods:**

| Type                                              | Method applied                                                                                                      | 053 item        |
| :------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------ | :-------------- |
| Multi-family residential                          | Usable floor area for the units; installed load for the condominium services                                        | 6.22.1 and 6.22.4 |
| Non-residential (commercial, industrial)          | Installed load, in total and per unit                                                                               | 6.23.1          |
| Mixed (residential + commercial)                  | Each part by its own method, added together                                                                         | 6.24.1          |
| Smart / Studio / Home Studio above 15 units       | Usable floor area with a fixed coincidence factor of **90%**, regardless of the number of units. Installed load is optional | **6.25.1** |
| With vehicle charger                              | Usable floor area demand added to that of the charging station, with the coincidence factor of item 6.26            | 6.22.2          |

> Besides the building demand, **item 6.22.3** requires a second calculation: the individual demand of each apartment by the installed load method, used to define the unit's supply category. These are two distinct calculations on the same building.

---

### 3. Residential Groups: Usable Floor Area Method (to Calculate Drf)

Data entered per **group of units**, which gathers units of the same area. Import through an `.xlsx` spreadsheet is an alternative to manual entry.

| Parameter                           | Reason                                                     | Source                                  |
| :---------------------------------- | :--------------------------------------------------------- | :-------------------------------------- |
| **Group name**                      | E.g.: "Apartamento tipo A"                                 |                                         |
| **Usable floor area (m²)**          | Determines the unit demand through Quadro 35               | DIS-NOR-053, Annex I, Quadro 35, p. 107 |
| **Number of units in the group**    | Multiplies the unit demand                                 | DIS-NOR-053, Annex I, items 1.3 and 2   |
| **Unit type** (Smart/Studio?)       | Above 15 units, forces the coincidence factor of 90%       | DIS-NOR-053, item 6.25.1                |
| **Unit connection**                 | Single-phase or three-phase, for each apartment            | DIS-NOR-030, items 6.27 and 6.28.1      |
| **Installed load per unit**         | Single-phase: total declared load                          | DIS-NOR-030, item 6.28.1                |
| **Unit loads**                      | Three-phase: loads by demand component (a to i); the installed load is the sum | DIS-NOR-030, item 6.27 |
| **Rooms and corridors**             | Three-phase: one 100 W light point in each, lighting minimum | DIS-NOR-030, items 6.26.1.1 and 6.27.1.1 |

Sequence applied, in the order of Annex I:

```
D   = Demanda(1) × NºAptos(1) + … + Demanda(n) × NºAptos(n)
Dtr = D × Fc
Drf = Dr × Fr
```

Points that affect the implementation:

- **`Fc` belongs to the whole building, not to the group** (Annex I, item 3). Grouping by usable floor area only serves to obtain the unit demand of each type. The coincidence factor comes from the total number of residential apartments in the building.
- **The unit connection is not the building connection.** A building may have single-phase and three-phase apartments. The building connection (section 2) still defines the service entrance: projected current and Tabelas 1 and 2.
- **`Fr` is recommended, not fixed** (Annex I, item 5). Quadro 37 gives the recommended value by `Dr` range, and the standard admits a higher factor "desde que apresentada uma justificativa" (provided that a justification is presented). It is a derived output by default and an **optional input accompanied by a justification**, recorded in the memorial.

For developments with **more than one tower or block**, Annex I, item 9 applies: the loads are grouped before the factors, and the coincidence factor comes from the sum of the apartments fed by the same transformer or main panel, not block by block.

#### Individual Apartment Demand (Dind)

Item 6.22.3 of DIS-NOR-053 asks for the demand of each apartment by the installed load method, to define the unit's supply category. The engine calculates it in the `Dind` step, after `Ded` and outside the building sum.

| Connection  | Individual demand                                                         | Source                   |
| :---------- | :------------------------------------------------------------------------ | :----------------------- |
| Single-phase | The installed load itself (kW): the category comes from the installed load | DIS-NOR-030, item 6.28.1 |
| Three-phase | `D = a + b + … + i` over the loads of one unit, motors by Tabela 19       | DIS-NOR-030, item 6.27   |

- The step value is the highest individual demand among the three-phase apartments, in kVA; the single-phase one appears only with the installed load, in kW. The details show each group and the demand components of the three-phase one.
- **Low-voltage limit:** a unit with installed load above **75 kW** is not served in secondary voltage (DIS-NOR-030, item 6.2.1). The group goes to "Revisar" (Review) and blocks the calculation; the `LOW_VOLTAGE_LIMIT` check records the highest load per unit.
- A three-phase apartment in a building with a single-phase connection raises the `UNIT_CONNECTION` alert: the building entrance does not feed the three-phase unit.
- **Minimum lighting and outlet load** (DIS-NOR-030, item 6.26.1.1, applied through 6.27.1.1, which mistakenly refers to 6.25.7): in a three-phase apartment, each item of component `a` states whether it is lighting or outlets. The declared lighting covers 100 W per room or corridor; the outlets cover Total I + II of Tabela 5 by usable floor area. Below either minimum, the group goes to "Revisar" and blocks the calculation. The demand of component `a` does not change: it is still Tabela 6 over the total.
- **DIS-NOR-030, Example 3** (p. 52 to 55) reaches 25.90 kVA. The engine gives 26.58 kVA for the same loads: the example puts the oven in component d, uses a power factor of 1.00 in d (item 6.27.4 asks for 0.92) and rounds a and g up.
- **Installed load of motors:** absorbed power in kW from Tabela 19 (three-phase) or 18 (single-phase), the same row that gives the kVA of component `g`, and not the nameplate conversion (1 CV = 0.7355 kW). The apartment load, the 75 kW limit, the group validation and the calculation use the same value.
- **Installed load of air conditioners:** declared in BTU/h, air conditioners enter the installed load with the W of Tabela 11 and component `f` with the VA. In kW, the manufacturer's figure applies (note 1 of Tabela 11), with a power factor of 1.00 in component `f`.
- The same Example 3 adds up to 36.10 kW of installed load, and so does the engine: 2 air conditioners of 14,000 BTU/h read on the 15,000 row (2 × 1,900 W in the load, 2 × 2,100 VA in component `f`) and 2 motors of 1 cv (2 × 1,050 W).

---

### 4. Service Areas and Commercial Loads: Installed Load Method (Ds and Dc)

DIS-NOR-053 refers to DIS-NOR-030 for this calculation. The formula of DIS-NOR-030 REV 07, item 6.27, p. 47, has **nine demand components**:

```
D = a + b + c + d + e + f + g + h + i   [kVA]
```

| Component | Load category                                       | Demand factor                                                  | Power factor                                                                                |
| :------ | :---------------------------------------------------- | :------------------------------------------------------------- | :------------------------------------------------------------------------------------------ |
| **a**   | Lighting and outlets                                  | Tabela 6 (residential, over the total); Tabela 22 (other occupancies) | Three-phase residential 1.00 (6.27.1.1); others: outlets 1.00; fluorescent, neon or sodium vapor 0.95; compact fluorescent and LED 0.80 |
| **b**   | Showers, faucets, instantaneous water heaters, irons  | Tabela 7; 1.00 in locker rooms                                 | 1.00                                                                                        |
| **c**   | Central or storage water heater                       | Tabela 8                                                       | 1.00                                                                                        |
| **d**   | Clothes dryer, washing machine, dishwasher, microwave | Tabela 9                                                       | **0.92** or per manufacturer                                                                |
| **e**   | Electric ovens and stoves                             | Tabela 9                                                       | 1.00                                                                                        |
| **f**   | Air conditioners                                      | Tabela 12; power per appliance in Tabela 11                    | capacity in BTU/h through Tabela 11: VA in the demand, W in the installed load; manufacturer's power in kW, power factor 1.00; central unit: demand factor 1.00 |
| **g**   | Motors and motor-driven welding machines              | Tabela 14                                                      | nameplate power in CV/HP converted by **Tabela 19** (three-phase) or **18** (single-phase), in kVA for the demand and in kW for the installed load |
| **h**   | Special equipment                                     | Tabela 15: largest 1.00, others **0.60**                       | per nameplate                                                                               |
| **i**   | Pumps and hydromassage                                | Tabela 16: 1 → 1.00; 2 → 0.56; 3 → 0.47; above 3 → 0.39        | 1.00                                                                                        |

> **Source:** DIS-NOR-030 REV 07, items 6.27.1 to 6.27.9, p. 47 to 50

The system accepts inputs for **all nine demand components** present in the building, not only lighting, general-purpose outlets, motors and special equipment.

**The lamp technology is a mandatory input** when the occupancy is not residential: it defines the power factor of component `a`, and the difference between 0.95 and 0.80 is material in the result.

**Motors above 5 CV and special equipment** (X-ray, transformer welding, induction furnaces, electrolysis) raise a real-time validation alert: the system asks for the additional data needed instead of exposing a field for each case in the main form.

#### Specific Rules for Motors (Component g): Tabela 14

| Rule                               | Description                                                                                                                        |
| :--------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------- |
| **Largest motor → factor 1.00**    | The motor with the highest power enters with a demand factor of 1.00                                                               |
| **Other motors → factor 0.50**     | All the others enter with 0.50                                                                                                     |
| **Motors of equal power**          | With two or more of the same power, only **one** counts as the largest; the others go to the 0.50 group                            |
| **Mandatory simultaneous start**   | Motors that must start simultaneously as required by the process have their powers **added** and count as a single motor           |
| **Power conversion**               | Nameplate CV or HP converted by **Tabela 19** (three-phase) or **18** (single-phase), not by a separate calculation: kVA in the demand, kW in the installed load |
| **Outside the table**              | A motor above the last row, or an unpublished motor table, leaves the group in "Revisar" and blocks the calculation                |

---

### 5. Electric Vehicle Charging (to Calculate Dve)

| Parameter                              | Reason                                                         | Source                               |
| :------------------------------------- | :------------------------------------------------------------- | :----------------------------------- |
| **Number of charging points**          | Determines the demand factor of the grouping                   | DIS-NOR-053, item 6.26.1, Quadro 33  |
| **Power per point (kW)**               | Must be the power on the station manufacturer's nameplate      | DIS-NOR-030, item 6.26.4.1           |
| **Station arrangement**                | Individual per unit or collective                              | DIS-NOR-030, item 6.27.10            |
| **Station built into the vehicle?**    | The only case in which the default value applies               | DIS-NOR-030, item 6.26.4.1, note     |
| **Load management system?**            | Changes the cut-off demand used in sizing the protection       | DIS-NOR-053, items 6.26.3 and 6.26.3.1 |

> **Default value of 3.3 kW:** **DIS-NOR-030, item 6.26.4.1.** It applies **exclusively** to a charging station built into the vehicle whose power is not stated. It is not a default value for a fixed station with no declared power.

**Applicable demand factor table.** The two standards bring different tables, and 053 settles the choice in Annex I, item 13: regardless of the station's power and of whether or not it is on individual metering, the `Dve` of the main panel and the transformer uses the factor of item 6.26 of 053.

| Object of the calculation                                                 | Table                      |
| :------------------------------------------------------------------------ | :------------------------- |
| `Dve` of the grouping: main panel, transformer, building demand           | **Quadro 33, DIS-NOR-053** |
| Individual demand of a consumer unit by the installed load method (component `j`) | **Tabela 13, DIS-NOR-030** |

> **Component `j`.** DIS-NOR-030 defines the formula with nine demand components (`a` to `i`) and, in item 6.27.10, a tenth component `j` for a charging station, which is not part of the sum. In 053 charging is a term of its own (`Dve`), and the engine treats `j` outside the sum of the nine. Adding both counts charging twice.

---

### 6. Documents to Submit

Mandatory checklist that blocks submission while incomplete, per item 6.27.7.1 of DIS-NOR-053.

| Document                                                            | Format               |
| :------------------------------------------------------------------ | :------------------- |
| Technical responsibility document (ART/TRT/RRT)                     | Upload, PDF          |
| Single-line diagram                                                 | Upload, PDF          |
| Site location plan                                                  | Upload               |
| Service entrance plan                                               | Upload               |
| Statement of responsibility for grounding (demand above 1 MVA)      | Upload, conditional  |

---

## Outputs

### Calculation Results

The calculation is shown step by step, with the formula applied and the normative reference of each line. **All demands in kVA.**

| Output                       | Definition                                                          | Source                                       |
| :--------------------------- | :------------------------------------------------------------------ | :------------------------------------------- |
| **Drf**                      | Residential demand after the coincidence factor and safety factor   | DIS-NOR-053, Annex I                         |
| **Ds**                       | Demand of the condominium's common areas and services               | DIS-NOR-030, item 6.27                       |
| **Dc**                       | Demand of the commercial loads, when applicable                     | DIS-NOR-030, item 6.27                       |
| **Dve**                      | Demand of the electric vehicle chargers, when applicable            | DIS-NOR-053, item 6.26.1                     |
| **Calculated Ded**           | Direct sum of the components                                        | DIS-NOR-053, Annex I, p. 106                 |
| **Minimum Ded**              | Normative minimum value by supply voltage                           | DIS-NOR-053, Annex I, item 8                 |
| **Final Ded**                | The higher of calculated and minimum; the value that prevails       | DIS-NOR-053, Annex I, item 8                 |
| **Grouping category**        | Service entrance standard, main breaker and service drop cross-section | Tabela 1 (220/127 V) or Tabela 2 (380/220 V) |

### Normative Validations

Checks run by the engine and reported with the result:

| Validation                          | Rule                                                                                                                                    | Source                     |
| :---------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------- | :------------------------- |
| Minimum by voltage                  | `Ded final` never below the minimum of the declared voltage                                                                             | 053, Annex I, item 8       |
| Transformer limit                   | With charging on the service meter or on an exclusive additional meter, `Ds + Dve` cannot exceed **50% of the transformer's power rating** | 053, item 6.26.2        |
| Network study                       | Station power added to the unit's other loads above **20 kW** requires a study of the distribution network                              | 030, item 6.26.4.2         |
| Safety factor justification         | `Fr` above the recommended value in Quadro 37 requires an attached justification                                                        | 053, Annex I, item 5       |
| Size range                          | Up to 50 kVA admits a simplified project; above that, a full project                                                                    | 053, items 6.27.1 and 6.27.3 |

### Generated Documents

| Document                      | Description                                                                                                                                                                          |
| :---------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Descriptive memorial (PDF)** | Generated in the format required by item 6.27.7.1: project identification, consumer units, calculation record, expected demand, total installed power and responsible technical professional              |
| **Consumer unit spreadsheet (.xlsx)** | Export of the groups with the factors applied by the system                                                                                                                  |

### Traceability: Record per Calculation

DIS-NOR-053 had seven revisions in less than four years, and DIS-NOR-030 is revised at its own pace. Two identical calculations made under different revisions may produce different results. Each engine run generates a persisted record.

Names in English, per the project's code convention ([`../../app/back/README.md`](../../app/back/README.md)); the screen text stays in Portuguese.

| Field                                             | Description                                                                            |
| :------------------------------------------------ | :------------------------------------------------------------------------------------- |
| `calculationId`                                   | Unique identifier of the calculation                                                   |
| `calculatedAt`                                    | Timestamp of the run                                                                   |
| `mainStandard` / `mainStandardRevision`           | E.g.: DIS-NOR-053, REV 06                                                              |
| `secondaryStandard` / `secondaryStandardRevision` | E.g.: DIS-NOR-030, REV 07                                                              |
| `buildingType`                                    | Type declared by the designer                                                          |
| `supplyVoltage`                                   | Supply voltage entered                                                                 |
| `inputSnapshot`                                   | Copy of the values entered at the time of the calculation                              |
| `appliedRules`                                    | Items of the standard used in each step                                                |
| `appliedTables`                                   | Tables used, with the revision of each                                                 |
| `residentialDemand`                               | `Dr`, before the safety factor                                                         |
| `coincidenceFactor`                               | `Fc` applied and the number of units that determined it                                |
| `safetyFactor`                                    | `Fr` applied, the range that determined it and the justification, when above the recommended value |
| `residentialDemandFinal`                          | `Drf`                                                                                  |
| `serviceDemand`                                   | `Ds`                                                                                   |
| `commercialDemand`                                | `Dc`                                                                                   |
| `evChargingDemand`                                | `Dve`                                                                                  |
| `calculatedTotalDemand`                           | Calculated `Ded`                                                                       |
| `minimumTotalDemand`                              | Normative minimum by voltage                                                           |
| `finalTotalDemand`                                | Final `Ded`                                                                            |
| `minimumApplied`                                  | Boolean: indicates whether the normative minimum overrode the calculation              |
| `validationWarnings`                              | Normative validations triggered                                                        |

### Outputs of the Tracking Flow

| Output                         | Visible to            | Description                                                                                       |
| :----------------------------- | :-------------------- | :------------------------------------------------------------------------------------------------ |
| Project status                 | Designer              | "Rascunho" (Draft), "Aguardando Envio" (Awaiting Submission), "Em Análise" (Under Review), "Reprovado" (Rejected), "Aprovado" (Approved) |
| Number of consumer units       | Designer and analyst  | Project size in the listing                                                                       |
| Demand in the listing (kVA)    | Designer and analyst  | Final result visible without opening the project                                                  |
| Pre-validation alerts          | Analyst               | Inconsistencies detected before manual review                                                     |
| **Rejection findings**         | Designer              | Linked to the exact calculation step; the designer fixes the point raised without redoing the project |

---

## Criteria Adopted in the Implementation

Points on which the standards are silent and for which the US04 engine adopted a criterion. Each one appears in the calculation record, so that whoever verifies it can contest it.

| # | Criterion | Justification |
| :-- | :--- | :--- |
| 1 | The demand considered is the top of the range of Tabelas 1 and 2 (Annex II, p. 123) in which the calculated one falls; it is the "minimum by voltage". Above the last range (300 kVA), the calculation comes out with no service entrance and with an alert | Same procedure as Examples 1 and 2: 32.37 kVA becomes 46 kVA, 196.73 kVA becomes 229 kVA |
| 2 | Projected current over the calculated demand: `kVA × 1000 / (√3 × V linha)` for three-phase and `/ V fase` for single-phase. Tabelas 1 and 2 are for three-phase entrance: a single-phase connection gets an alert to check the entrance against DIS-NOR-030, item 6.28 | The standards give no formula; over the top of the range, the current would exceed the circuit breaker of the range itself |
| 3 | The factors of each demand component apply to the whole group: items × group quantity | A group of 8 identical stores has 8 times the appliances of one |
| 4 | In component `a`, every item states whether it is lighting (and with which lamps) or general-purpose outlets; without that the group stays at "Falta Dado" (Missing Data) | Tabela 22 separates the two loads and the power factor comes from the lamp: assuming outlets would undersize the lighting |
| 5 | A common area uses the row "Administração de edifícios de uso coletivo" (administration of multi-occupancy buildings) of Tabela 22 (1.00 lighting, 0.50 outlets); commercial load uses "Bancos, lojas e semelhantes" (banks, stores and similar) (1.00) | Example 1 uses the former; Example 2 uses "Auditórios" (auditoriums) (1.00) for the same common area. The final result of Example 2 does not change |
| 6 | A motor whose power is absent from Tabela 18/19 enters through the next row, and the calculation record states which | Never undersizes |
| 7 | Pumps declared in CV or HP get the kVA and the installed load from the motor table; in kW, power factor 1.00 and the declared load | Item 6.27.9 gives a power factor of 1.00; the nameplate power usually comes in CV |
| 8 | Charging: kW = kVA (power factor 1.00) | Quadro 33 applies to the power of the stations |
| 9 | The 50% transformer limit (053, 6.26.2) is not checked | The project does not state the transformer's power rating |
| 10 | The network study (030, 6.26.4.2) is checked against the total charging power | Without the load per unit, it is the conservative reading |
| 11 | Each demand component is rounded to two decimal places before the sum | The displayed sum matches the numbers shown |
| 12 | A motor declared in kW is read on the row of the power converted to CV, and the installed load is the absorbed power of that row | kW and kVA come from the same row of Tabela 18/19 |
| 13 | An air conditioner in BTU/h not in Tabela 11 enters through the next row, and the calculation record states which; above 60,000 BTU/h, the group goes to "Revisar". BTU/h only applies to component `f` | Example 3 reads 14,000 BTU/h on the 15,000 row |
| 14 | The outlet minimum of Tabela 5 (030, 6.26.1.1) is read by the group's usable floor area, not the built area | The group only states the usable floor area, which is that of Quadro 35; the message says "área útil" (usable floor area) |
| 15 | Above 250 m², or without Tabela 5 in the project's revisions, the outlet minimum is not checked and raises no pending issue; the lighting one still applies | Above 250 m² the standard requires the outlets to be declared and the table has no row. A protocol fixed before Tabela 5 came into force does not get it and would have no way to resolve the pending issue. In the already seeded database, the seed puts it in force as of the first verification, and the existing protocols get it |

## Divergences between the Standards and Criterion Adopted

| Divergence                                                                | Rule applied                                                                         | Effect                                                                                                                                                                    |
| :------------------------------------------------------------------------ | :----------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Charging demand factor: Quadro 33 of 053 against Tabela 13 of 030         | Quadro 33 for the grouping, Tabela 13 for the individual unit (Annex I, item 13)     | None: the tables measure different things                                                                                                                                 |
| Power factor of outlets: 1.00 in 030 against 0.80 in Example 1 of 053     | 030 applies, which Annex I, item 7.2, says to use                                    | The engine does not reproduce component `a` of Example 1 to the cent: 4.50 against 4.69 kVA. The final result of that example does not change, because the minimum by voltage prevails |
| Component `j` defined outside the sum of the nine, in 030                 | Treated as `Dve`, outside the sum                                                    | None, as long as it is not added twice                                                                                                                                    |

Details and evidence in [`fontes-normativas.md`](fontes-normativas.md).

---

## Validity of Revisions in the Protocol

Before the first submission, the calculation uses the published tables. The snapshot stores in `normativeTableIds` the ID of each table consulted. If one of them is superseded, the calculation becomes outdated and `changedTables` lists the tables that changed. Publishing a table the calculation did not use changes nothing. This applies to draft, rejected and awaiting submission; submission recalculates a project awaiting submission whose calculation became outdated.

After the first submission, the revisions are fixed by version 1 of the protocol (`ProjectVersion`), and not by `Project.submittedAt`, which changes on each resubmission:

- a table that the version 1 calculation used: the same revision, by the stored ID, including `SUPERSEDED`;
- a table used for the first time in a resubmission: the revision in force on the date of version 1, with `verifiedAt <= data < supersededAt`. The current revision has no end of validity.

A project submitted before versions existed has no version 1. For it, the fixing date is `submittedAt`, which follows the last resubmission, in the calculation (`revisionsFixedAt`), in the memorial and in the detail (`standardsFixedAt`). The rule is permanent for this legacy and applies to all three together, so that the date shown is the one that fixed the revisions.

Fixing by ID covers a publication that falls between the calculation and the submission. `revisionsFixedAt`, in the calculation response, carries the date of version 1. The PDF memorial shows this date, and on screen it appears in "Ver Detalhes" (View Details) in the project header ("Revisões fixadas no primeiro envio, em dd/mm/aaaa", revisions fixed at first submission, on dd/mm/yyyy) and on the standard, as "fixada em dd/mm/aaaa" (fixed on dd/mm/yyyy). A change to the project data still requires recalculation.

In the project detail (`GET /projects/{id}`), `standards` carries the applicable standards in force before the first submission. After it, it carries the pair of standards and revisions stored in the version 1 calculation, and `standardsFixedAt`, the date of that version. `standardsFixedAt` is null before the first submission. While version 1 is not stored, `standards` keeps the standards in force and `standardsFixedAt` uses `submittedAt`; for legacy projects without version 1, this always applies. The query reads only the date and the pair of standards, without loading the calculation or the snapshot.

The PDF memorial uses the same pair (`ProjectDemandContexts.fixedStandards`) in the title, in the "Norma aplicada" (Standard applied) stamp, in the metadata and in "Normas Aplicadas" (Applied Standards). The calculation of a resubmission still stores the revision in force in `mainStandardRevision`, but the memorial from version 2 onwards prints the revision fixed in version 1. Before version 1 is stored, the PDF uses the pair stored in the calculation. The "Tabelas normativas consultadas" (Normative tables consulted) table shows the revision that the calculation stored for each table, read from the standard at the time of the calculation.

On startup, `NormativeTableValidityMigration` fills in the `supersededAt` of old revisions with the next publication of the same code. The operation is idempotent. With no known later publication, the end is left blank and the superseded revision is not chosen. An old calculation without `normativeTableIds` is compared by the stored references and by the publication date of the current tables.

The revision of the whole standard (open item 34) remains out of this scope.

## Bibliographic Table

| #   | Document                                                                  | Issuer                                           | Revision / Date     | Relevant passage                                                                                                                             |
| :-- | :------------------------------------------------------------------------ | :----------------------------------------------- | :------------------ | :------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | DIS-NOR-053: "Edificações com Múltiplas Unidades Consumidoras até 34,5 kV" | Neoenergia (Coelba, Pernambuco, Cosern, Elektro) | REV 06, 2025-09-09 | Methodology and examples: Annex I, p. 106 to 133. Building types: 6.22 to 6.25. Vehicle charging: 6.26. Electrical project and documentation: 6.27 |
| 2   | DIS-NOR-030: "Tensão Secundária a Edificações Individuais"                | Neoenergia Pernambuco                            | REV 07, 2026-04-17  | Installed load: item 6.27, p. 47 to 50. Vehicle charging: 6.26.4. Demand factor tables: 6, 7, 8, 9, 11 to 16, 18 and 22                      |
| 3   | Project submission process                                                | Neoenergia Pernambuco                            | In force            | Required documents, review deadline and approval validity; see [`../negocio/processo-submissao.md`](../negocio/processo-submissao.md)         |
| 4   | REN nº 1.000/2021, arts. 554 and 555                                      | ANEEL                                            | 2021                | Charging of third-party vehicles and prohibition of injection into the grid. Referenced in **DIS-NOR-030**, items 6.26.4.3 and 6.26.4.4       |
