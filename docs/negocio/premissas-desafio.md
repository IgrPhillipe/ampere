# Challenge Premises

Challenge as presented by Neoenergia Pernambuco: company, problem, impact, affected stakeholders and the expected proposed solution.

Phase: **Immersion** ([`../processo.md`](../processo.md)).

## Company

**Neoenergia Pernambuco** is the utility responsible for distributing electric power throughout the state of Pernambuco and the municipality of Pedras de Fogo (PB). It serves about **4.1 million customers** in **184 municipalities**, plus the Fernando de Noronha archipelago. The concession area is more than **98 thousand km²**. It is part of the **Neoenergia** group, controlled by the Spanish company **Iberdrola**, one of the largest energy groups in the world.

The group has been in Brazil since 1997 and operates in **generation, transmission, distribution and sale of energy**, with operations in 18 states and the Federal District. Through its distributors, it serves about **17 million customers**, reaching a population of approximately 40 million people. It also invests in renewable energy, sustainable development and social and environmental initiatives.

---

## Problem

The demand calculations presented in electrical projects for buildings with **multiple consumer units** have a high number of errors. The complexity of the technical criteria, added to the number of parameters, tables and normative rules, increases the likelihood of mistakes. The errors occur both among clients and in the internal review of the projects.

The problem is **recurring** and has been present for many years in the review and approval process.

---

## Impact

- **~50%** of the approximately **1,400 projects** of this type received each year are rejected.
- High rate of rework for clients and review teams.
- Lack of standardization: different interpretations produce different solutions for the same case.
- Longer approval times and lower operational efficiency.

---

## Affected Stakeholders

| Stakeholder      | Impact                                                       |
| :--------------- | :----------------------------------------------------------- |
| Clients          | Delays and rework in the approval of electrical projects     |
| Technical teams  | More time spent reviewing and correcting inconsistencies     |

---

## Previous Attempts

The calculation criteria were simplified for projects with **demand below 50 kVA**. The number of rejections in that range fell significantly. The problem persists for projects above that limit.

---

## Proposed Solution

A tool or system that performs the calculations **automatically**, applying the normative rules in force, tables and technical criteria in a **standardized** way.

The solution must:

- Receive the electrical project parameters as input (building type, number and type of consumer units, installed loads etc.)
- Automatically apply the Neoenergia PE normative tables and formulas
- Return the resulting demand calculation with traceability of the rules applied
- Reduce the rejection rate by eliminating errors of interpretation and manual calculation

---

## Academic Context

The project is developed in the courses:

- **Projetos 3** (Projects 3; a real challenge proposed by Neoenergia Pernambuco through CESAR School)
- **Object-Oriented Programming (OOP)** (2026.2, CESAR School)

### OOP Requirement

The calculation engine must be modeled with an **object-oriented** design, showing:

- **Encapsulation**: normative rules encapsulated in domain classes
- **Inheritance and polymorphism**: building types and consumer units as a class hierarchy
- **Separation of responsibilities**: calculation, validation and persistence in distinct layers
