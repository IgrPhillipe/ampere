# Normative Sources

Sources that define the demand calculation for buildings with multiple consumer units at Neoenergia PE. The standard is public and brings the complete methodology, with worked numerical examples.

---

## Two Families of Standards

| Family | Issuer | Access | Scope |
| :------------- | :--------------------- | :------------------------------------------ | :------------------------------------------------------------ |
| **DIS-NOR-xxx** | Neoenergia | **Public and free**, on the utility's website | Connection to the utility's network. **Contains the demand calculation.** |
| **ABNT NBR**    | ABNT, national body | **Sold**, without a public API             | Electrical installation in general: conductor, conduit, grounding, substation |

Neoenergia publishes its own standards in full. The paid standards belong to another body, which the utility cannot redistribute. **There is no hidden standard and no mandatory purchase to learn the calculation rule.**

The 12 NBR standards cited by DIS-NOR-053 are installation references and do not enter the demand calculation. Verification in [The NBR Standards Do Not Enter the Demand Calculation](#the-nbr-standards-do-not-enter-the-demand-calculation).

---

## The Main Standard

**DIS-NOR-053: "Fornecimento de Energia Elétrica à Edificações com Múltiplas Unidades Consumidoras até 34,5 kV"** (Electric Power Supply to Buildings with Multiple Consumer Units up to 34.5 kV)

| Field | Value |
| :---------------- | :------------------------------------------------------------------------ |
| Revision in force | **REV 06** |
| Approval date     | **2025-09-09** |
| Approver          | Ricardo Prado Pina |
| Length            | 353 pages |
| Coverage          | **Unified** document across the Neoenergia group utilities: Coelba, **Pernambuco**, Cosern and Elektro |
| Download          | [Direct PDF](https://www.neoenergia.com/documents/d/rn/dis-nor-053-rev06); [Neoenergia PE standards index](https://www.neoenergia.com/web/pernambuco/normas-tecnicas) |

Complementary standard, referenced by 053 for the installed load method:

**DIS-NOR-030: "Fornecimento de Energia Elétrica em Tensão Secundária de Distribuição à Edificações Individuais"** (Electric Power Supply at Secondary Distribution Voltage to Individual Buildings)

| Field | Value |
| :---------------- | :------------------------------------------------------------------------ |
| Revision in force | **REV 07** |
| Approval date     | **2026-04-17** |
| Approver          | Ricardo Prado Pina (the same as for 053) |
| Length            | 142 pages |
| Download          | [Direct PDF](https://www.neoenergia.com/documents/d/pernambuco/dis-nor-030-rev07?download=true) |

The calculation is in item 6.27, page 47.

The 053 PDF is under the path `/d/rn/` because it is the same document for the four utilities. The revision history declares the unification.

### Provenance

**Neoenergia** indicated the two standards and where the calculation is: Annex I, page 106, in 053; item 6.27, page 47, in 030. The indication came from the utility's technical team on 2026-08-18 and reached the team through the course professor on 2026-08-20.

The choice of the document that governs the demand calculation is not the team's interpretation.

---

## The Calculation Methodology

It is in **Annex I** of DIS-NOR-053, pages 106 to 111, with five numerical examples worked end to end. It is the engine specification.

### General Structure

Item 6.21.1 defines the building demand as the sum of the demands of the residential, commercial and service areas, **calculated according to the methodology of Annex I**. The formula is in Annex I, p. 106:

```
Ded = Drf + Ds + Dc + Dve   [kVA]
```

| Term | Definition | Method |
| :--- | :--- | :--- |
| `Ded` | Total building demand | Sum of the terms |
| `Drf` | Demand of the residential apartments | Usable floor area, Annex I of 053 |
| `Ds` | Condominium service demand | Installed load, DIS-NOR-030 |
| `Dc` | Demand of the commercial loads | Installed load, DIS-NOR-030 |
| `Dve` | Demand of the electric vehicle chargers | Demand factor of item 6.26 of 053 |

For developments with **more than one tower or block**, Annex I, item 9, defines a second formula, with the loads grouped before the factors:

```
Dte = ADrf + ADs + ADc
```

The coincidence factor comes from the **sum of the apartments fed by the same transformer or main panel** (item 9.3), not block by block.

The five worked examples of Annex I use a third, shorter notation, for the case with no commercial loads or vehicle charging:

```
Df = (Dr × Fr) + Ds
```

The arithmetic is the same: `Dr × Fr` is `Drf`, and `Dc` and `Dve` are zero. The three notations (`Ded`, `Dte` and `Df`) coexist in the standard and describe the same quantity from different scopes. The engine uses `Ded` as the canonical name and records the scope applied.

### Residential Area: Usable Floor Area Method

Seven steps, in the order of Annex I:

1. Group apartments with the same usable floor area
2. Get the demand of each type from **Quadro 35**, usable floor area range → kVA (up to 40 m² = 1.00 kVA; 901 to 1000 m² = 16.93 kVA)
3. Multiply by the quantity of each type and add:
   `D = Demanda(1) × NºAptos(1) + … + Demanda(n) × NºAptos(n)`
4. Get the coincidence factor `Fc` from **Quadro 36**, as a function of the **total number of residential apartments in the building** (1 apartment = 100%; 15 = 90.27%; 30 = 78.27%; 60 or more = 68.23%)
5. `Dtr = D × Fc`
6. Get the safety factor `Fr` from **Quadro 37**, by `Dr` range: ≤ 25 kVA → 1.5; 25 to 50 kVA → 1.3; 50 to 100 kVA → 1.2; > 100 kVA → 1.1
7. `Drf = Dr × Fr`

Points that affect the implementation:

- **`Fc` belongs to the whole building, not to the group.** Grouping by usable floor area only serves to obtain the unit demand of each type. The factor comes from the total number of units in the building.
- **`Fr` is recommended, not fixed.** Quadro 37 gives the recommended value, and the standard admits a higher factor "desde que apresentada uma justificativa" (provided that a justification is presented). It is a derived output by default and an optional input accompanied by a justification.

Smart, studio and home studio condominiums **above 15 units** use a fixed `Fc` of 90%, regardless of the quantity (Annex I, note to item 4, and **item 6.25.1**). Item 6.22.1 deals with another subject: it declares the usable floor area method preferable to the installed load one, because it avoids oversizing the service drop and the transformer.

Besides the building demand, **item 6.22.3** requires a second calculation: the individual demand of each apartment, by the installed load method of DIS-NOR-030, used to define the unit's supply category. These are two distinct calculations on the same building.

### Service Area and Commercial Loads: Installed Load Method

DIS-NOR-030, item 6.27, p. 47. There are **nine demand components**:

```
D = a + b + c + d + e + f + g + h + i   [kVA]
```

| Component | Load | Demand factor | Power factor |
| :-- | :--- | :--- | :--- |
| `a` | Lighting and outlets | Tabela 6 (residential); Tabela 22 (other occupancies) | Outlets 1.00; fluorescent, neon or sodium vapor 0.95; compact fluorescent and LED 0.80 |
| `b` | Showers, faucets, instantaneous water heaters, irons | Tabela 7; 1.00 in locker rooms | 1.00 |
| `c` | Central or storage water heater | Tabela 8 | 1.00 |
| `d` | Clothes dryer, washing machine, dishwasher, microwave | Tabela 9 | **0.92** or per manufacturer |
| `e` | Electric ovens and stoves | Tabela 9 | 1.00 |
| `f` | Air conditioners | Tabela 12; power per appliance in Tabela 11 | central unit: demand factor 1.00 |
| `g` | Motors and motor-driven welding machines | Tabela 14 | nameplate power in CV/HP converted by **Tabela 19** (three-phase) or **Tabela 18** (single-phase); the kW column gives the installed load |
| `h` | Special equipment | Tabela 15: largest 1.00, others **0.60** | per equipment nameplate |
| `i` | Pumps and hydromassage | Tabela 16: 1 → 1.00; 2 → 0.56; 3 → 0.47; above 3 → 0.39 | 1.00 |

**The power factor is neither global nor a designer input.** The standard defines it per demand component, and for lighting it depends on the lamp technology. Each component already comes out in kVA, with no final conversion from kW to kVA. Annex I of 053, item 7.2, determines that the power in kVA be calculated with the specific power factors of household appliances according to DIS-NOR-030.

> **Unresolved divergence: power factor of outlets.** DIS-NOR-030, item 6.27.1.2, sets a power factor of **1.00 for outlets**. Example 1 of Annex I of 053 calculates component `a` of a condominium with **0.80 for lighting and outlets**: `a = 3/0,8 × 1 + 1,5/0,8 × 0,5 = 4,69 kVA`. With the 1.00 of 030, the same calculation gives 4.50 kVA.
>
> **030 applies**, because Annex I of 053 says to use its power factors (item 7.2) and 030 holds the installed load method. Consequence: the engine does not reproduce component `a` of Example 1 to the cent. The final result of that example does not change, because the minimum by voltage prevails.

**Motors (component `g`), Tabela 14:** largest motor with factor 1.00, the others with 0.50. If the largest ones have equal power, only one counts as the largest. Motors with mandatory simultaneous start have their powers added and count as a single motor.

> **Divergence within the standard itself.** Item 6.27 presents the formula with nine demand components, from `a` to `i`, but item 6.27.10 defines a tenth component `j`, electric vehicle charging station, absent from the sum. In 053 charging is a term of its own (`Dve`). **Component `j` stays outside the sum of the nine**; adding both counts charging twice.

### Minimum Apartment Load: Tabela 5

DIS-NOR-030, item 6.26.1.1, p. 45/142, applied to three-phase residential by item 6.27.1.1 (p. 48/142):

- **Outlets:** at least those of Tabela 5, by built area. Above 250 m², the applicant declares the number of outlets, at 100 W per outlet.
- **Lighting:** at least one light point per room or corridor, at 100 W per point. For other types of lighting, the nominal power applies.

**Tabela 5, "Número Mínimo de Tomadas em Função da Área Construída"** (Minimum Number of Outlets as a Function of Built Area) (Annex II, p. 65/142). The ranges are closed at the top. The outlet minimum is Total I + II.

| Total area (m²) | 100 W outlets | Subtotal I (W) | Kitchen outlets (600 W) | Subtotal II (W) | Total I + II (W) |
| :--- | ---: | ---: | ---: | ---: | ---: |
| S ≤ 8 | 1 | 100 | 1 | 600 | 700 |
| 8 < S ≤ 15 | 3 | 300 | 1 | 600 | 900 |
| 15 < S ≤ 20 | 4 | 400 | 2 | 1,200 | 1,600 |
| 20 < S ≤ 30 | 5 | 500 | 2 | 1,200 | 1,700 |
| 30 < S ≤ 50 | 6 | 600 | 3 | 1,800 | 2,400 |
| 50 < S ≤ 70 | 7 | 700 | 3 | 1,800 | 2,500 |
| 70 < S ≤ 90 | 8 | 800 | 3 | 1,800 | 2,600 |
| 90 < S ≤ 110 | 9 | 900 | 3 | 1,800 | 2,700 |
| 110 < S ≤ 140 | 10 | 1,000 | 3 | 1,800 | 2,800 |
| 140 < S ≤ 170 | 11 | 1,100 | 3 | 1,800 | 2,900 |
| 170 < S ≤ 200 | 12 | 1,200 | 3 | 1,800 | 3,000 |
| 200 < S ≤ 220 | 13 | 1,300 | 3 | 1,800 | 3,100 |
| 220 < S ≤ 250 | 14 | 1,400 | 3 | 1,800 | 3,200 |

Table notes: outlets declared above the table prevail; above 250 m², the applicant declares the number of outlets in the project.

**Readings.** First reading from the image of page 65/142, checked against the `pdftotext -layout` extraction, which loses the underline of "≤" and shows "<"; the image prevails. Second independent reading from the image of the same page, in the review of #230: the 13 ranges and the six columns match the table above and `NormativeTableSeed`, and the Total I + II of each row adds up with 100 W per outlet and 600 W per kitchen outlet. File with the SHA-256 recorded under "Procedure".

**Example 3** (p. 52 and 53): a 180 m² house with 12 rooms. Outlets by Tabela 5: 12 × 100 W + 3 × 600 W = 3,000 W. Lighting: 12 × 100 W = 1,200 W.

> **Wrong reference in 6.27.1.1.** The item asks for the "carga instalada mínima, conforme item 6.25.7" (minimum installed load, according to item 6.25.7). Item 6.25.7 deals with the protections of the charging station; the minimum lighting and outlet load is that of 6.26.1.1, the residential installed load item. **6.26.1.1 applies.**

> **Wrong reference in 6.26.1.1.** Item 6.26.1.1 says to consider the minimum kitchen outlet load "conforme indicado na Tabela 6" (as indicated in Tabela 6). Tabela 6 brings demand factors; the 600 W kitchen outlets are in the columns of Tabela 5, and that is the one Example 3 uses. **Tabela 5 applies.**

### Conflict between the Two Standards: Which Vehicle Charging Table Applies

Both standards bring a demand factor by number of charging stations, **with different values**:

| Number of stations | 053, Quadro 33 (item 6.26.1) | 030, Tabela 13 (item 6.27.10) |
| :--- | :--- | :--- |
| 1 to 10 | 1.00 | 1.00 |
| 11 to 20 | 0.86 | 0.90 |
| 21 to 30 | 0.80 | 0.82 |
| 31 to 40 | 0.78 | 0.80 |
| 41 to 50 | 0.75 | 0.77 |
| 51 to 75 | 0.70 | 0.75 (above 50) |
| 76 to 100 | 0.65 | Not applicable |
| Above 100 | 0.60 | Not applicable |

053 settles the choice. **Annex I, item 13**, determines that, regardless of the charging station's power and of whether or not it is on individual metering, the calculation of `Dve` for the main panel and the transformer uses the demand factor of **item 6.26** (Quadro 33 of 053). Item 6.22.2 gives the same direction for a unit with its own charger.

Rule applied by the engine:

| Object of the calculation | Table |
| :--- | :--- |
| `Dve` of the grouping: main panel, transformer, building demand | **Quadro 33, DIS-NOR-053** |
| Individual demand of a consumer unit by the installed load method (component `j`) | **Tabela 13, DIS-NOR-030** |

The quantities are distinct: one is the condominium grouping, the other is the load of one unit.

**Associated restrictions, validated by the engine:**

- Stations on the building's service meter or on an exclusive additional meter: `Ds + Dve` cannot exceed **50% of the transformer's power rating** (053, item 6.26.2)
- Station power added to the unit's other loads above **20 kW**: requires a study of the distribution network (030, item 6.26.4.2)

Location of the charging rules in each standard, whose item numbering is similar:

| Rule | Standard and item |
| :--- | :--- |
| Demand factor of the grouping (Quadro 33) | 053, 6.26.1 |
| 50% transformer limit | 053, 6.26.2 |
| Load limiting systems | 053, 6.26.3 |
| Additional QDM (metering and distribution panel) in the garage and second consumer unit | 053, 6.26.4 |
| Installed load from the nameplate and the 3.3 kW note | **030**, 6.26.4.1 |
| 20 kW limit with network study | **030**, 6.26.4.2 |
| REN nº 1.000/2021, arts. 554 and 555 | **030**, 6.26.4.3 and 6.26.4.4 |
| Special equipment | **030**, 6.26.3.2 |

> **Default value of 3.3 kW.** Item 6.26.4.1 of **DIS-NOR-030** says to use the power on the station manufacturer's nameplate. The 3.3 kW note applies **only to a charging station built into the vehicle whose power is not stated**. It is not a default value for a fixed station with no declared power.

### Rules by Building Type

The scope covers residential and commercial buildings, shopping malls and industries. The application of the standard is determined by **individual metering per consumer unit**, not by the type of use.

| Type | Method | 053 item |
| :--- | :--- | :--- |
| Residential multi-occupancy | Usable floor area for the residential part; installed load for the condominium services | 6.22.1 and 6.22.4 |
| Non-residential multi-occupancy | Installed load (DIS-NOR-030), in total and per unit (offices or stores) | 6.23.1 |
| Mixed residential and commercial | Parts treated separately and added: commercial by installed load, residential by usable floor area | 6.24.1 |
| Smart, Studio, Home Studio, above 15 units | Usable floor area with a fixed coincidence factor of **90%**, regardless of the number of units. Installed load is optional | 6.25.1 |
| Unit with vehicle charger | Usable floor area demand added to that of the charging station, multiplied by the coincidence factor according to the number of chargers in the condominium | 6.22.2 |

**State in the code.** The first three rows are modeled as `demandRules()` in the subclasses of `BuildingType`: `ResidentialMultifamily` (6.22.1 and 6.22.4), `NonResidential` (6.23.1) and `Mixed` (6.24.1). The last two (**6.25.1** and **6.22.2**) do not have a subclass yet; each one enters as a new subclass, without changing the existing ones.

Points that the table does not settle and that the code therefore does not decide:

- **The service entrance standard does not change the method.** The standard ties its application to individual metering per consumer unit, but the table defines the method by type of use. No document defines the effect of individual metering in a residential building. The parameter is persisted (item 6.17 of 053 makes it normative) and takes no part in choosing the method.
- **`Mixed` has no condominium services component.** Item 6.24.1 deals with commercial and residential added together, and nothing links it to 6.22.4. A mixed building probably has condominium services, but creating that link without a normative basis would repeat the case of a citation of a nonexistent item already recorded.

### Minimum Demand by Supply Voltage

A normative minimum overrides the calculation (Annex I, item 8):

| Voltage | Table | Service drop | Circuit breaker |
| :--- | :--- | :--- | :--- |
| 220/127 V | Tabela 1 | 35 mm² | 100 A |
| 380/220 V | Tabela 2 | 16 mm² | 70 A |

In Example 1 of the standard, a building with a calculated demand of 32.37 kVA at 380/220 V receives the minimum of 46 kVA.

Tabelas 1 and 2 are in **Annex II, p. 123/353**, and go beyond the minimum: each demand range up to 300 kVA defines the number of circuits, the cross-section of the underground service drop and the main breaker. The examples treat the top of the range as "o valor mínimo a ser considerado" (the minimum value to be considered) (196.73 kVA at 220/127 V becomes 229 kVA, 3 × 185 mm² and 600 A). The engine sizes it the same way.

> **Tabela 18 or 19.** Item 6.27.7 of 030 cites only Tabela 18, for **single-phase** motors. The values in the 053 examples (1 cv = 1.52 kVA, 3 cv = 4.04 kVA, 15 cv = 16.65 kVA) are those of **Tabela 19, three-phase motors**, p. 70. The engine uses 19 for a three-phase connection and 18 for single-phase.

**Item 6.27.1 of 053** also defines the size cut-off cited in the challenge: buildings with total demand **up to 50 kVA**, overhead service drop and a single metering center may present a simplified project. Above 50 kVA, a full project reviewed by the utility is required (item 6.27.3).

### Parametric Tables to Persist

All versioned by standard revision, never as a constant in the code:

| Table | Standard | Content |
| :--- | :--- | :--- |
| Quadro 35 | 053 | Apartment demand by usable floor area range |
| Quadro 36 | 053 | Coincidence factor by number of apartments |
| Quadro 37 | 053 | Safety factor by residential demand range |
| Quadro 33 | 053 | Demand factor of the grouping of charging stations |
| Tabelas 1 and 2 | 053 | Minimum by voltage and sizing of service drop and protection |
| Tabela 5 | 030 | Minimum number of outlets by built area range |
| Tabelas 6 and 22 | 030 | Demand factor for lighting and outlets |
| Tabelas 7, 8, 9 | 030 | Demand factor for heating, washing and cooking |
| Tabelas 11 and 12 | 030 | Power and demand factor of air conditioners |
| Tabela 13 | 030 | Demand factor of individual charging stations |
| Tabela 14 | 030 | Demand factor of motors |
| Tabela 15 | 030 | Demand factor of special equipment |
| Tabela 16 | 030 | Demand factor of pumps and hydromassage |
| Tabela 18 | 030 | Conversion of single-phase motor power in CV/HP to kW and kVA |
| Tabela 19 | 030 | Conversion of three-phase motor power in CV/HP to kW and kVA |

---

## Examples from the Standard as a Regression Suite

Annex I brings **five examples worked end to end**, with the intermediate values of each step. They are the only reliable validation of the engine: a wrongly transcribed value in a factor table makes the corresponding example stop adding up. No normative parameter enters the database unless the five examples keep passing.

| # | Page | Case | Covers |
| :-- | :--- | :--- | :--- |
| 1 | 113 to 115 | Residential, 4 floors, 20 apartments of 40 m², 380/220 V | Quadro 35, Quadro 36, Quadro 37, components `a` and `g`, minimum by voltage |
| 2 | 116 to 118 | Residential, 19 floors, 76 apartments of 128 m², 2 elevators of 15 cv and 2 pumps of 3 cv, 220/127 V | `Fc` at the floor of 68.23%, `Fr` of 1.1, rule for motors of equal power, Tabela 19 |
| 3 | 119 to 125 | Complex of three blocks, standard apartment and penthouse | Grouping across blocks (`Dte`), distinct usable floor areas in the same development |
| 4 | 126 to 130 | Commercial, 4 floors with 8 offices each | `Dc`, air conditioning component `f`, demand factor of commercial outlets |
| 5 | 131 to 133 | Small residential, 19 apartments of 30 m², 380/220 V | Smallest size range and the normative floor |

**Example 1, expected values.** The simplest case, indicated as the first test of the engine:

| Step | Value in the standard |
| :--- | :--- |
| Unit demand, up to 40 m² (Quadro 35) | 1.00 kVA |
| `Fc` for 20 apartments (Quadro 36) | 87.20% |
| `Dr = 1,00 × 0,8720 × 20` | 17.44 kVA |
| `Fr` for `Dr ≤ 25 kVA` (Quadro 37) | 1.5 |
| `Dr × Fr` | 26.16 kVA |
| Component `a`, lighting 3000 W and outlets 1500 W | 4.69 kVA (4.50 by 030; see the power factor divergence above) |
| Component `g`, 1 motor of 1 cv = 1.52 kVA, factor 1.00 | 1.52 kVA |
| `Ds = a + g` | 6.21 kVA |
| `Df = (Dr × Fr) + Ds` | 32.37 kVA |
| Minimum for 380/220 V | **46 kVA applied** |

**Example 2, expected values.** Covers the rule for motors of the same power:

| Step | Value in the standard |
| :--- | :--- |
| Unit demand, 121 to 130 m² | 2.73 kVA |
| `Fc` for 76 apartments | 68.23% |
| `Dr = 2,73 × 0,6823 × 76` | 141.56 kVA |
| Component `g`, 4 motors: 2 of 15 cv and 2 of 3 cv | `16,65 × 1 + (16,65 + 4,04 + 4,04) × 0,5 = 29,01 kVA` |
| `Ds = a + g` | 41.01 kVA |
| `Df` with `Fr = 1,1` | 196.73 kVA |
| Minimum for 220/127 V | **229 kVA applied** |

The second 15 cv elevator goes into the "others" group, with 0.50, according to the note of Tabela 14 for equal largest powers.

The values of Examples 3 to 5 must be transcribed from the PDF pages, not from the text extraction.

**DIS-NOR-030, Example 3, installed load.** A 180 m² house with 12 rooms, printed p. 52 to 55, REV 07, with the SHA-256 recorded under "Procedure". It is the penthouse example of `DemandFixtures.exemplo3()` and of `ScenarioGroups.penthouseLoads`, and not Example 3 of Annex I of 053.

| Load | Value in the standard |
| :--- | ---: |
| Outlets, by Tabela 5 | 3,000 W |
| Lighting, 12 rooms × 100 W | 1,200 W |
| Household appliances, with the air conditioners at 2 × 1,900 W | 29,800 W |
| Motors, 2 × 1,050 W (1 cv, Tabela 19) | 2,100 W |
| **Installed load** | **36,100 W** |

The example declares "2 condicionadores de ar 14.000 BTU: 1.900 W cada um" (2 air conditioners of 14,000 BTU: 1,900 W each) and, in component `f`, "pela Tabela 11 temos a carga instalada em VA: 2 x 2.100 VA" (by Tabela 11 we have the installed load in VA: 2 x 2,100 VA): the 14,000 BTU appliance uses the 15,000 row, the next one up, the same next-row criterion as for motors. The fixture declares the air conditioners in BTU/h, and the engine arrives at the 36.10 kW and the 4.20 kVA of `f`.

**DIS-NOR-030, Tabela 11, air conditioners.** Annex II, printed p. 67, REV 07, read from the page image. The system stores W and VA as kW and kVA, like Tabelas 18 and 19.

| Capacity (BTU/h) | Power (VA) | Power (W) | Voltage and current |
| ---: | ---: | ---: | :--- |
| 7,500 | 1,100 | 900 | 110 V, 10.0 A; 220 V, 5.0 A |
| 9,000 | 1,550 | 1,300 | 110 V, 14.0 A; 220 V, 7.0 A |
| 10,000 | 1,650 | 1,400 | 110 V, 15.0 A; 220 V, 7.5 A |
| 12,000 | 1,900 | 1,600 | 110 V, 17.0 A; 220 V, 8.5 A |
| 15,000 | 2,100 | 1,900 | 220 V, 9.5 A |
| 18,000 | 2,860 | 2,600 | 220 V, 13.0 A |
| 21,000 | 3,080 | 2,800 | 220 V, 14.0 A |
| 30,000 | 4,000 | 3,800 | 220 V, 18.0 A |
| 41,000 | 5,500 | 5,000 | 220 V, 14.5 A |
| 60,000 | 9,000 | 7,500 | 220 V, 24.0 A |

Table notes: the values are indicative, and the manufacturer's nameplate or catalog data applies when available; the currents for 41,000 and 60,000 BTU are for a three-phase 220 V connection. Item 6.26.2.2 says to use the table when the manufacturer does not state the power, and item 6.27.6 takes from it the power per appliance of component `f`. Voltage and current do not enter the calculation and are not registered.

**Second reading (procedure, step 4).** On 2026-11-21, on the PDF with the recorded SHA-256, Tabela 11 (p. 67), the W and VA columns of Tabelas 18 and 19 (p. 69 and 70) and Example 3 (p. 52 to 55) were checked value by value from the page image against `NormativeTableSeed` and this transcription. No divergence.

---

## Consulting and Verifying the Standards

Both standards are public PDFs at a direct URL, with no dependency on registration, email or a reply from the client.

### Limits of Text Extraction

`pdftotext` locates item and page. **It is not fit for transcribing values.** In these two PDFs the extraction loses information at three known points:

- **Formula subscripts.** `Ded = Drf + Ds + Dc + Dve` comes out as `𝐷 =𝐷 +𝐷 +𝐷 + 𝐷`; the term names only exist in the "Onde:" (Where:) legend below the formula. The same happens with `Drf = Dr × Fr` and with the conditions of the safety factor.
- **Tables with sub-calculations.** In Example 3, the columns get mixed and the intermediate values come out of order.
- **New layout.** Each revision may change this behavior without notice.

The failure is silent: the extraction does not break and returns a plausible and wrong number.

### Procedure

**1. Download from the direct URL and record the hash.** The hash proves that two team members read the same file and exposes a silent republication at the same URL.

```bash
curl -sL -o dis-nor-053.pdf "https://www.neoenergia.com/documents/d/rn/dis-nor-053-rev06"
curl -sL -o dis-nor-030.pdf "https://www.neoenergia.com/documents/d/pernambuco/dis-nor-030-rev07?download=true"
shasum -a 256 dis-nor-053.pdf dis-nor-030.pdf
```

| File | SHA-256 |
| :--- | :--- |
| DIS-NOR-053 REV 06 | `8b2158a4761927a5029d27c0fcbeadc44151c4660c2f9edcea6fe28bc416819f` |
| DIS-NOR-030 REV 07 | `45eaeea05addc18024c53088fc41c7a6b1f3580f96af9ae7f671d753c5e0cc3e` |

**2. Check revision and date in the page header.** Every page carries the code, revision, page number and approval date. A divergence from this document indicates a changed standard and an outdated document.

**3. Use the extraction only to locate.** `pdftotext -layout` locates the item's page; the value is read on the PDF page.

**4. Double reading for every value that enters the database.** Each number of a parametric table goes through two independent readings: the PDF page and a second check, by another person or at another time. A divergent value does not enter until the divergence is resolved.

**5. Always cite item, table and page.** Use the pagination **printed in the footer of the standard** (`107/353`), not the PDF reader's, since the two do not match. A citation without an item number is not verifiable and does not go into the documentation.

**6. Check which standard the item belongs to.** Both standards have items 6.26.3.2, 6.26.4.1 and 6.27 with different content. Swapping the standard in a citation is the easiest error to make and the hardest to detect.

**7. Register the values through the administrative area, by typing.** There is no automatic PDF extraction feeding the engine and no normative table as a constant in the code. Each table is registered with standard, revision, item, page and responsible person, and goes through double reading before leaving draft. Specification of the area in [`engine-calculo.md`](engine-calculo.md).

**8. Use the standard's examples as the final gate.** A transcription is considered correct when the five examples of Annex I keep adding up, not because it was read carefully. The system does not allow publishing a revision unless all five add up.

**9. Detect a new revision.** Compare the change history at the start of each PDF with the revision table below, through the [Neoenergia PE technical standards index](https://www.neoenergia.com/web/pernambuco/normas-tecnicas). A new revision is recorded in the calculation, not applied as a silent update of a constant. See question 18 in [`../produto/questoes-em-aberto.md`](../produto/questoes-em-aberto.md).

---

## Revision Frequency

Change history of DIS-NOR-053:

| Revision | Date |
| :------ | :--------- |
| 00 | 2021-10-29 |
| 01 | 2021-12-21 |
| 02 | 2022-02-22 |
| 03 | 2022-05-16 |
| 04 | 2025-07-22 |
| 05 | 2025-08-26 |
| 06 | 2025-09-09 |

Seven revisions in less than four years, **three of them in less than two months**, between July and September 2025.

DIS-NOR-030 follows a similar pace: REV 06 on 2025-11-05 and REV 07 on 2026-04-17, five months apart. The two standards are revised independently, and each calculation records both revisions applied.

**Architectural consequence:** the normative parameters cannot be constants in the code. They are versioned and persisted data, and the calculation result records the revision applied. This meets three requirements already documented: the traceability foreseen in [`../produto/objetivos-projeto.md`](../produto/objetivos-projeto.md), the persisted domain classes required in [`../../app/back/README.md`](../../app/back/README.md), and the inheritance and polymorphism by building type that the [Rules by Building Type](#rules-by-building-type) table already outlines.

---

## The Submission Process

Channels, required documents, review deadline and approval validity are in [`../negocio/processo-submissao.md`](../negocio/processo-submissao.md). This document covers only the standard and the calculation method.

---

## ANEEL Regulatory Sources

The utility's standard alone governs the demand calculation. ANEEL defines only the regulatory deadlines of the process.

- **PRODIST Módulo 3: "Conexão ao Sistema de Distribuição"** (Connection to the Distribution System), approved as Annex III of REN nº 956/2021. Regulatory floor respected by every utility standard. Download from the [official PRODIST page](https://www.gov.br/aneel/pt-br/centrais-de-conteudos/procedimentos-regulatorios/prodist), which lists the version in force and the history. The direct PDF at `www2.aneel.gov.br/cedoc/` responds 403 outside a browser and is therefore not linked.
- **ANEEL Open Data Portal**, on CKAN, with CSV and JSON downloads and an **API for automated queries**. It contains no calculation rule; it serves for context and possibly for the success metric. [dadosabertos.aneel.gov.br](https://dadosabertos.aneel.gov.br/)

---

## What Remains Out of Reach

| Item | Status |
| :---------------------------- | :--------------------------------------------------------------------------------------------- |
| **Most common errors**        | No public source lists them. Depends on the client.                                              |
| **Internal review method**    | The checking procedure of the Neoenergia team is not public. Depends on the client.              |

### The NBR Standards Do Not Enter the Demand Calculation

DIS-NOR-053 references 12 ABNT standards, sold and without a public API. Checking each citation in the PDF shows that all of them appear in an installation context: conduit conditions, installation method for conductor sizing, grounding and substation compliance. Annex I, which contains the methodology and the parametric tables, has a single mention of NBR in about 20 pages.

The demand method is self-contained between DIS-NOR-053 and DIS-NOR-030, both free. Building the calculation engine does not require purchasing any ABNT standard.
