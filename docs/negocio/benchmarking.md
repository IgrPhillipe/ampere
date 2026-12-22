# Benchmarking

Market analysis for the Neoenergia Pernambuco challenge: how demand calculation for multi-unit buildings is handled by other utilities and by the designer's tool.

Phase: **Immersion** ([`../processo.md`](../processo.md)). Owner: André Montenegro.
Sources: the team's own survey and [board on Figma](https://www.figma.com/design/eiw2Pt6gUGCxStE0wVqrKd/Benchmarking).

---

## 1. Context

Electrical projects for buildings with **multiple consumer units** have a high error rate in the demand calculation. The complexity of the criteria (many parameters, tables and normative rules) causes mistakes both on the client's side and in the utility's internal review.

| Indicator | Value |
|---|---|
| Projects of this type received per year | ~1,400 |
| Rejection rate | ~50% |
| Duration of the occurrence | Recurring problem, for years |

**Consequences:** rework for clients and technical teams, longer approval times and lack of standardization. The same case gets different solutions depending on who interprets the standard.

**Relevant precedent:** simplifying the criteria for projects below 50 kVA has already significantly reduced rejections in that range. It is evidence that the cause is the complexity of the method, not carelessness by the designer.

The Neoenergia standard that governs this calculation is **DIS-NOR-053**, located after this survey. Methodology, tables and submission process: [`../tecnico/fontes-normativas.md`](../tecnico/fontes-normativas.md).

---

## 2. Method

Each criterion answers an explicit point of the challenge.

| # | Criterion | Origin in the challenge |
|---|---|---|
| 1 | Covers buildings with multiple UCs (consumer units) | Problem scope |
| 2 | Has an automatic demand calculator | Solution idea |
| 3 | Calculates according to the standard (NBR 5410/14039) | Normative complexity |
| 4 | Standardizes the calculation result | "Falta de padronização... interpretações distintas" (lack of standardization... different interpretations) |
| 5 | Validates errors before submission | Direct cause of rejection |
| 6 | Points out where the error is and how to fix it | Rework |
| 7 | Shows the calculation record | Needed for checking |
| 8 | Integrated with the official submission system | Approval time |
| 9 | Supports the utility's internal review | "Erros... internamente durante a análise" (errors... internally during the review) |

**Discarded criteria:** requiring registration/CREA (the ART is mandatory in this type of project; it is a legal requirement, not a gap) and an interface for the "end customer" (the real user is the designer who submits and the analyst who reviews).

The survey produced evidence for **question 13** of [`open questions`](../produto/questoes-em-aberto.md): CEMIG's APR Web portal is restricted to a responsible technical professional registered with CREA. At least one utility makes access conditional on accreditation.

---

## 3. References Analyzed

No other distributor is a direct competitor, since they all operate in different regions. They are included as **process references**.

### Utilities

Links for each reference are in the [Sources](#sources) section.

| Reference | Description |
|---|---|
| **COPEL PEW** | Official system for project submission and history. It receives finished documentation, but the demand calculation is done by hand before submission. |
| **CEMIG** | Portal for requesting Load Analysis and Electrical Project (APR Web), restricted to a responsible technical professional registered with CREA. It eliminates in-person service, but the calculation remains the designer's responsibility. |
| **Enel** | Online simulator that calculates residential demand according to LIG BT 2014 and NBR 5410. Immediate result, but isolated from the official process and restricted to a single unit. |
| **CPFL** | Portal for private projects with published technical standards defining the calculation model. Clear rules, but entirely manual application. |

### Designer's Tool

| Reference | Description |
|---|---|
| **AltoQi Builder** | BIM software for building electrical design, used before submission. It sizes according to NBR 5410 and the utilities' standards, generates the load schedule and demand, detects errors and issues an automatic memorial. It does not communicate with the utility. |

---

## 4. Comparison

Legend: `✓` meets; `✕` does not meet; `◐` partially meets (see notes).

The **Neoenergia** column is the client's current state, gathered from public sources ([`../tecnico/fontes-normativas.md`](../tecnico/fontes-normativas.md)). It is not a competitor: it is in the table to locate the gap in the process the project intends to improve.

| Criterion | **Neoenergia** | COPEL | CEMIG | Enel | CPFL | AltoQi |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| Covers buildings with multiple UCs | ✓ | ✓ | ✓ | ✕ | ✓ | ✓ |
| Automatic demand calculator | ✕ | ✕ | ✕ | ✓ | ✕ | ✓ |
| Calculates according to the standard | ✕ | ✕ | ✕ | ✓ | ◐ <sup>1</sup> | ✓ |
| Standardizes the result | ✕ | ✕ | ✕ | ✓ | ◐ <sup>2</sup> | ✓ |
| **Validates errors before submission** | ✕ | ✕ | ✕ | ✕ | ✕ | ✓ |
| **Points out the error and how to fix it** | ◐ <sup>4</sup> | ✕ | ✕ | ✕ | ✕ | ✓ |
| Shows the calculation record | ✕ | ✕ | ✕ | ◐ <sup>3</sup> | ✕ | ✓ |
| Integrated with official submission | ✓ | ✓ | ✓ | ✕ | ✓ | ✕ |
| Supports internal review | ✓ | ✓ | ✓ | ✕ | ✓ | ✕ |

### Notes on the Partial Items

**1. CPFL, calculates according to the standard `◐`**
GED 4621 **defines** the calculation model for grouped metering with all the normative detail, but CPFL offers no tool that **performs** that calculation. The standard is clear, but application is 100% manual by the designer. It meets the normative criterion, not the automation one.

**2. CPFL, standardizes the result `◐`**
A consequence of note 1: being the most explicit standard of the group, GED 4621 reduces the room for interpretation and tends to produce more consistent results among designers. Without automated execution, two professionals can still reach different numbers for the same case, which is the challenge's problem.

**3. Enel, shows the calculation record `◐`**
The simulator delivers the demand result immediately, but presents the final value without detailing the demand components and factors applied. It serves to check the order of magnitude. It does not replace the memorial that the utility requires to be attached to the project.

**4. Neoenergia, points out the error and how to fix it `◐`**
By published rule, the review result is reported with the reservations, the reasons for rejection and the necessary corrective measures ([`processo-submissao.md`](processo-submissao.md)). That is more than the other utilities compared offer. The gap is not the lack of feedback, but its timing: it arrives **after** submission and up to 30 days of review, when rework is already inevitable.

---

## 5. Results

**No reference combines calculation and approval.** The capabilities are complementary and never overlap:

- **Those that calculate well operate outside the process.** Enel's simulator is isolated and only covers a single unit. AltoQi solves the complete calculation, but it is a designer's tool and does not communicate with the utility.
- **Those inside the process do not calculate.** COPEL, CEMIG and CPFL receive the finished project; the calculation remains manual and open to interpretation.
- **Prior validation is the most revealing row.** No utility verifies the calculation before submission. Neoenergia reports the reasons for rejection and the corrective measures, but only after the review, which takes up to 30 days. The error originates in the manual calculation and is only discovered at the end of the cycle.

### Implication for the Solution

The differentiator is not one more calculator; good ones already exist. It is occupying the empty quadrant: automated, standardized calculation, with **validation before submission**, inside the official submission flow, serving the designer and the analyst.

The gain lies in bringing forward to the preparation stage what today only arrives at the end of a cycle of up to 30 days.

### The Gap: No One Combines Calculation and Process

The nine criteria fall into two blocks. Each group of tools fails in the block the other covers.

| Block | Criteria | Who covers it | Who fails |
| :--- | :--- | :--- | :--- |
| **Calculate** | Automatic calculator, calculates according to the standard, standardizes the result, validates before submission, points out the error, calculation record | AltoQi covers all six; Enel covers three | **COPEL, CEMIG, CPFL and Neoenergia itself fail all six** |
| **Be in the process** | Integrated with the official submission system, supports internal review | COPEL, CEMIG, CPFL and Neoenergia | AltoQi and Enel |

No column in the table covers both blocks. **The gap is not a row: it is the intersection that does not exist.**

The six calculation capabilities are missing in **all** the distributors that serve buildings with multiple UCs, Neoenergia included: whoever receives the project does not calculate. The error originates in the manual calculation and is only discovered in the review, up to 30 days later.

Enel marks the boundary: it calculates and standardizes, and still does not serve the case. It is outside the official process and is `✕` on the first criterion, buildings with multiple UCs.

[`objetivos-projeto.md`](../produto/objetivos-projeto.md) defines these two blocks as the MVP objective, and the proposals are evaluated against them in [`ideacao.md`](../produto/ideacao.md#comparison-of-the-proposals).

---

## 6. Glossary

| Term | Definition |
|---|---|
| **NBR** | Norma Brasileira (Brazilian Standard, ABNT). NBR 5410 governs low-voltage electrical installations; NBR 14039, medium-voltage ones. |
| **UC** | Unidade Consumidora (consumer unit): each point of consumption served by the utility. The challenge deals with buildings with several UCs (apartment buildings and condominiums). |
| **LIG BT** | Livro de Instruções Gerais (General Instructions Book) for Low Voltage supply; a utility standard with the connection rules up to 1 kV (e.g. LIG BT 2014, from Enel). |
| **GED** | Code of CPFL's technical standards. GED 4621 deals with grouped metering in low voltage. |
| **ART / CREA** | Anotação de Responsabilidade Técnica (technical responsibility record), registered with the Conselho Regional de Engenharia e Agronomia (Regional Council of Engineering and Agronomy). Mandatory in this type of project. |

---

## 7. Limitations

- Each distributor's technical standards are public and are referenced in the sources. The **portal features** (what the interface does or does not do) come from the team's own survey, since the distributors do not publish functional documentation of the systems.
- Cells marked with `◐` indicate a feature that is partial or not verifiable in a public source.
- CPFL's GED 4621 limits grouped metering to 3 to 12 UCs and 75 kVA; above that, other standards apply. Equivalent boundaries exist in the other distributors, which reinforces the absence of a single method.
- References assessed in August 2026; portals and standards are revised periodically (GED 4621 is at version 18, from Sep 2024).

---

## Sources

### Regulatory Framework

- [ANEEL: Resolução Normativa nº 1.000/2021](https://www2.aneel.gov.br/cedoc/ren20211000.pdf) (Normative Resolution No. 1.000/2021): rules for providing the distribution service (connection, project approval, deadlines and responsibilities). All the distributors below must observe it.
- [ANEEL: institutional page of REN 1.000](https://www.gov.br/aneel/pt-br/assuntos/campanhas/resolucao-1000-da-aneel-seus-direitos-sobre-energia-eletrica-agora-num-so-lugar-2022)

### References Analyzed

**COPEL**

- [PEW: Projeto Elétrico Web](https://www.copel.com/pewweb/paginas/inicio.jsf) (Web Electrical Project): submission portal
- [PEW System Support Manual (PDF)](https://www.copel.com/pewweb/ajuda/ManualApoioPEW.pdf): confirms the flow. The registered designer submits the finished project; the system keeps a history but does not calculate

**CEMIG**

- [New connection or load change for specific demands](https://www.cemig.com.br/como-solicitar-os-principais-servicos/ligacao-nova-e-aumento-de-carga/ligacao-nova-ou-alteracao-de-carga-para-demandas-especificas/): request flow
- [APR Web System User Manual (PDF)](https://www.cemig.com.br/wp-content/uploads/2025/10/Sistema-APR-Web-Manual-do-Usuario.pdf): confirms access is restricted to a responsible technical professional registered with CREA
- [Technical Connection Standards](https://www.cemig.com.br/normas-tecnicas/normas-tecnicas-de-conexao/)
- [ND 5.5: Fornecimento de Energia Elétrica em Tensão Secundária (Electric Power Supply at Secondary Voltage) (PDF)](https://www.cemig.com.br/wp-content/uploads/2025/10/nd5_5_000001p.pdf)
- [ND 5.30: Requisitos para Conexão de Acessantes em BT (Requirements for Connecting LV Network Users) (PDF)](https://www.cemig.com.br/wp-content/uploads/2024/04/ND_5.30_Conexao-em-BT.pdf)

**Enel**

- [New low-voltage connection](https://www.enel.com.br/pt-saopaulo/Para_Voce/ligacao-nova/baixa-tensao.html): demand simulator
- [LIG BT 2014: Fornecimento em tensão secundária (Supply at secondary voltage)](https://www.eneldistribuicaosp.com.br/normas-tecnicas/lig-bt-2014): calculation method used by the simulator

**CPFL**

- [CPFL Technical Standards](https://www.cpfl.com.br/normas-tecnicas)
- [GED 4621: Medição agrupada para fornecimento em tensão secundária (Grouped metering for supply at secondary voltage) (PDF)](https://sites.cpfl.com.br/documentos-tecnicos/GED-4621.pdf): defines the calculation model for 3 to 12 UCs on the same lot, total demand up to 75 kVA. It is the reference closest to the challenge's scope.

**AltoQi**

- [AltoQi Builder: Software for electrical projects in BIM](https://www.altoqi.com.br/builder/software-para-projetos-eletricos-em-bim)
- [Parameters used in sizing by AltoQi Builder](https://suporte.altoqi.com.br/hc/pt-br/articles/115002210193)

### Technical Standards Cited

- ABNT NBR 5410: Instalações elétricas de baixa tensão (Low-voltage electrical installations)
- ABNT NBR 14039: Instalações elétricas de média tensão (Medium-voltage electrical installations) (1.0 kV to 36.2 kV)
