# Demonstration Data

> Users and projects that the seed creates to demonstrate the whole system, with no manual registration.

The seed runs on every startup outside the `prod` and `test` profiles, or with the `demo` profile. It creates only what is missing: users by email, projects by protocol. Code in [`app/back/src/main/java/br/com/ampere/config`](../../app/back/src/main/java/br/com/ampere/config).

---

## Logins

All with the password `senha@123`.

| Email | Profile | Name | Note |
| :--- | :--- | :--- | :--- |
| `user@ampere.com` | Designer | Usuário Teste | CREA (regional engineering council) 123456/PE. Owns most of the projects. A 1,200-day-old account, older than the expired project |
| `projetista@ampere.com` | Designer | Carla Projetista | CREA 654321/PE. Projects in Pernambuco and one in Pedras de Fogo |
| `joao@ampere.com` | Designer | João Batista | CREA 223344/PB. Projects in Pedras de Fogo, the only municipality of Paraíba in the concession area |
| `novo@ampere.com` | Designer | Diego Novato | Temporary password: the first login leads to a password change. No projects |
| `inativo@ampere.com` | Designer | Bruno Inativo | Deactivated account: login is refused. Has one old approved project |
| `admin@ampere.com` | Manager | Admin Teste | Registers and approves revisions of the normative tables, manages users, has projects of their own and also reviews |
| `conferente@ampere.com` | Manager | Conferente Teste | Second reading of the normative tables: approves what the admin registers |
| `revisor@ampere.com` | Analyst | Revisor Teste | Main analyst of the queue. Also registers and approves revisions of the normative tables |
| `analista@ampere.com` | Analyst | Ana Analista | Second analyst, with projects under review, one rejection and two approvals |

---

## Projects

Deadlines and dates are relative to the moment of the seed: a project submitted 30 days ago is due today, and so on. For resubmitted ones, the deadline excludes the days the project stayed rejected (US15): it resumes with the days that remained at rejection. The history follows the real order: creation, documents and calculation, submission, findings, reply, resubmission. Over time the deadlines age; to renew them, see [How to Reset](#how-to-reset).

Each scenario also records the protocol timeline: creation, submission or resubmission, pre-validation, assignment, decision and replies to findings, always with the dates of its own story. The re-review projects, especially `2026-2009` (cycle 2) and `2026-2017` (cycle 3), exercise the metrics of submitted versions, decisions, findings and redone calculation steps.

Each submission or resubmission in the story records the project version, with the memorial as a PDF and a copy of the documents: `2026-2009` has two versions to compare, and `2026-2017`, three.

Designers: **U** = Usuário Teste, **C** = Carla, **J** = João, **A** = Admin, **B** = Bruno.

### Drafts

| Protocol | Project | Des. | State | What it demonstrates |
| :--- | :--- | :--- | :--- | :--- |
| 2026-2001 | Residencial Mar Azul | U | Draft | Empty project, no groups |
| 2026-1001 | Residencial Monte Verde | U | Draft | Groups in the three states: "Validado" (Validated), "Revisar" (Review; a motor above 5 CV without the starting method) and "Falta Dado" (Missing Data; EV charging without load management). Does not calculate. Idle for 20 days: appears under "Exige ação" (Requires action) on the designer's dashboard |
| 2026-2002 | Edifício Capibaribe | U | Draft | Group with "Falta Dado": penthouse without usable floor area |
| 2026-2025 | Galpão Industrial Caruaru | C | Draft | Group in "Revisar", non-residential |
| 2026-2016 | Residencial Petrolina Sol | U | Draft | Calculated, with no documents |
| 2026-2031 | Residencial Mata Norte | C | Draft | Calculated, with only the ART (technical responsibility record) attached |
| 2026-2003 | Condomínio Parque das Águas | U | Draft | Calculated and complete, ready to submit |
| 2026-2026 | Residencial Bosque de Camaragibe | U | Draft | Outdated calculation: a group changed after the calculation. The memorial responds 409 |
| 2026-2027 | Edifício Mirante de Ipojuca | C | Draft | Outdated calculation: the project voltage changed after the calculation |
| 2026-2028 | Mercado Pedras de Fogo | J | Draft | Non-residential, calculated, in Paraíba |
| 2026-2029 | Edifício Misto Conde da Boa Vista | A | Draft | Mixed-use at 220/127 V, with EV charging, a manager's project |
| 2026-2030 | Complexo Multiuso Marco Zero | U | Draft | Showcase of the rare inputs: individualized EV charging and charging built into the vehicle, with load management; compact unit; the six load categories (air conditioning, instantaneous and storage water heating, cooking, appliances, special equipment); power in HP; fluorescent/neon/sodium lamp |
| 2026-2032 | Complexo Reserva do Capibaribe | C | Draft | More than 300 kVA: alert for service entrance outside the ranges |
| 2026-2033 | Residencial Bela Vista | J | Draft | Four apartments: the minimum demand of the first range applies |
| 2026-2034 | Residencial Janga | C | Draft | Three-phase connection and individual service entrance |
| 2026-2035 | Padaria Central | J | Draft | Single-phase connection and individual service entrance, non-residential |
| 2026-2047 | Residencial Torres do Pina | U | Draft | Connection per apartment: single-phase types and three-phase penthouses with detailed loads. The penthouse is the dwelling of Example 3 of DIS-NOR-030: 180 m², 12 rooms and corridors, outlets and lighting exactly at the minimum of item 6.26.1.1. Calculated, with the individual demand (`Dind`) of each group |

### Legacy

| Protocol | Project | Des. | State | What it demonstrates |
| :--- | :--- | :--- | :--- | :--- |
| 2026-1002 | Edifício Torre Norte | U | Awaiting submission | Project from before the submission flow, complete and ready to be submitted |

### Under Review

| Protocol | Project | Des. | Analyst | State | What it demonstrates |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 2026-1003 | Edifício Residencial Aurora | U | No analyst | Overdue (40 days) | Unowned and overdue in the queue; demand above 50 kVA; EV charging of more than 20 kW requires a network study |
| 2026-2006 | Mix Casa Forte | U | Revisor | Overdue (36 days) | Overdue mixed-use, with an analyst |
| 2026-1007 | Edifício Comercial Boa Vista | U | No analyst | Due today | Deadline on the last day, unowned |
| 2026-2005 | Empresarial Pina Office | U | Revisor | Due today | Draft findings, still invisible to the designer: a calculation one linked to the Dc step |
| 2026-2038 | Residencial Paraíso | J | Admin | 1 day left | Manager reviewing a project that is not theirs; Paraíba in the queue |
| 2026-2036 | Condomínio Jardim Atlântico | C | No analyst | 2 days left | Nearly due, unowned |
| 2026-2037 | Edifício Comercial Santo Amaro | U | Ana | 3 days left | With the second analyst |
| 2026-2013 | Residencial Olinda Alta | C | No analyst | On time | Unowned in the queue, on time |
| 2026-2004 | Residencial Boa Viagem Prime | U | No analyst | On time | Demand above 50 kVA, on time |
| 2026-2015 | Sede Regional Administrativa | A | Revisor | On time | Manager's project reviewed by someone else |
| 2026-2040 | Condomínio Pedras Norte | J | No analyst | On time | Paraíba in the queue |
| 2026-2043 | Edifício Comercial Centro de Pedras | J | Ana | On time | Paraíba with the second analyst |
| 2026-2044 | Residencial Caruaru Prime | U | Ana | On time | Assigned to Ana by the manager |
| 2026-2045 | Empresarial Gravatá Plaza | C | No analyst | On time | Not yet assigned: shows as "Não Atribuído" (Unassigned) in the queue |
| 2026-1008 | Condomínio Jardim Recife | U | Revisor | Re-review 2 | Resubmitted with a summary of changes; findings replied to |
| 2026-2009 | Condomínio Graças Garden | U | Revisor | Re-review 2 | Long reply, one finding fixed and another contested; corrected group and new calculation |
| 2026-2010 | Residencial Espinheiro | U | Revisor | Re-review 2 | Analyst has already accepted one reply and reopened the other |
| 2026-2039 | Centro Médico Boa Viagem | C | No analyst | Re-review 2 | Re-review without an analyst. State reachable only through the seed |
| 2026-2017 | Edifício Recife Antigo | U | Revisor | Re-review 3 | Two previous rejections; the summary mentions the air conditioning that the store group now has |

### Rejected

| Protocol | Project | Des. | State | What it demonstrates |
| :--- | :--- | :--- | :--- | :--- |
| 2026-1004 | Condomínio Vila Nova | U | Rejected today | Open findings with no reply; three-phase connection, individual service entrance; units finding linked to the group |
| 2026-1005 | Centro Empresarial Recife | U | Rejected 35 days ago | Old open finding; individual service entrance |
| 2026-2007 | Residencial Torre das Graças | U | Rejected | Two open findings, one linked to the group |
| 2026-2008 | Edifício Madalena | U | Rejected | Half replied: the blocking one remains open and prevents resubmission |
| 2026-2014 | Condomínio Pedras de Fogo | C | Rejected | Rejected in Paraíba |
| 2026-2020 | Residencial Parque Boa Vista | U | Rejected | Fixed and contested, everything replied to: ready to resubmit |
| 2026-2021 | Residencial Serra Verde | C | Rejected | Everything contested, awaiting resubmission |
| 2026-2022 | Condomínio Mata Sul | J | Rejected | Adjustments only: nothing blocks resubmission |
| 2026-2023 | Edifício Empresarial Paulista Center | C | Rejected | One finding in each step: project data, units (linked to the group), calculation (linked to the Dc step) and documents (linked to the ART) |
| 2026-2019 | Edifício Parnamirim | U | Rejected twice | Finding reopened with the previous reply, and a new one; summary of changes of the second cycle |
| 2026-2024 | Condomínio Solar da Torre | U | Rejected | The designer corrected the area and did not recalculate: outdated calculation |

### Approved

| Protocol | Project | Des. | Analyst | What it demonstrates |
| :--- | :--- | :--- | :--- | :--- |
| 2026-1006 | Comercial Praça Sul | U | Revisor | Approved today on the first try, single-phase connection, individual service entrance |
| 2026-2011 | Edifício Derby Center | U | Revisor | Approved on the first try, with a written opinion |
| 2026-2012 | Residencial Jaqueira | U | Revisor | Approved after correction, residential, with EV charging and proven load management |
| 2026-2018 | Residencial Casa Amarela | U | Ana | Approved after an accepted contestation, residential |
| 2026-2041 | Centro Comercial Caruaru Plaza | C | Ana | Approved after correction, non-residential |
| 2026-2042 | Edifício Parque das Flores | B | Revisor | Old project of the inactive designer |
| 2026-2046 | Edifício Mirante da Torre | U | Revisor | Approved with two reservations: they appear in the written opinion, in "Visão Geral" (Overview) and in the approval memorial |

### Expired

| Protocol | Project | Des. | Analyst | What it demonstrates |
| :--- | :--- | :--- | :--- | :--- |
| 2026-2048 | Residencial Antigo Casarão | U | Revisor | Approved 1,100 days ago: past the 36 months of validity (DIS-NOR-053, item 6.27.6) and is `EXPIRED`, with the date on which validity ended and the expiration event in the history |

---

## Notifications

Each story generates the notifications of the real flow: decisions for the designer and resubmissions for the analyst. Only today's remain unread: "2026-1004 reprovado" (2026-1004 rejected) and "2026-1006 aprovado" (2026-1006 approved) for `user@ampere.com`. The deadline and validity warnings come from the scan that runs when the API starts. An already seeded database only receives the notifications with `SEED_RESET_SCENARIOS=true`.

---

## Normative Tables

The 20 tables come in published, typed in by the admin and checked by the "conferente" (verifier). The seed adds revisions, only from the tables it published itself, each with rows that actually differ:

| Table | State | Difference |
| :--- | :--- | :--- |
| Quadro 35 | Superseded, older than the one in force | Lower factors in the first three ranges above 40 m² |
| Tabela 22 | Superseded, older than the one in force | Store factor of 0.90 instead of 1.00 |
| Tabela 22 | Awaiting review, registered by the admin | Outlet factor for common-area administration of 0.60 instead of 0.50. Only the admin can change it; the verifier and the analysts can approve it |
| Quadro 37 | Awaiting review, registered by the admin | Safety factors of 1.4 and 1.25 in the first two ranges. Only the admin can change it; the verifier and the analysts can approve it |
| Tabela 2 | Awaiting review, registered by the verifier | 53 to 66 kVA range with a 50 mm² conductor and a 125 A circuit breaker. The admin and the analysts can approve it |

The listing shows one row per table, with the revision in force. The superseded revisions of Quadro 35 and Tabela 22 appear only in the "Histórico" (History) tab or under the "Substituída" (Superseded) filter. Quadro 37, Tabela 2 and Tabela 22 show the "Revisão Pendente" (Pending Revision) badge. The row action depends on who is looking: the admin sees "Editar" (Edit) on Quadro 37 and Tabela 22, which they registered, and "Revisar" (Review) on Tabela 2; the verifier sees "Editar" on Tabela 2 and "Revisar" on the other two; the "revisor" (the Revisor Teste analyst) sees "Revisar" on all three. The action opens the revision awaiting approval, and clicking the row opens the one in force. Under the "Substituída" filter, Tabela 22 appears with the old revision and without the badge.

Each one's "Histórico" tab shows this difference in the comparison, the validity period of each revision and the "Abrir" (Open) button to load any of them.

Each table has at most one pending revision: a new revision of Quadro 37, Tabela 2 or Tabela 22 only goes in after the pending one is approved or deleted. It can be deleted by whoever registered it or by the admin.

---

## How to Reset

- **Local database from scratch:** `docker compose down -v` deletes the volume, and the seed repopulates everything on the next startup. The volume also holds the test database; recreate `ampere_test` before `verify`.
- **Renew only the seed projects:** start the API with `ampere.seed.reset-scenarios=true`, or with the variable `SEED_RESET_SCENARIOS=true`. The seed deletes only the projects it created itself (protocol, name and owner match) with their groups, calculations, documents, findings and events, and recreates them with new dates. Users, tables and any other project stay as they are. The default is `false`.
- **Database that already had the old seed:** existing protocols are not redone. To get the fixes and new dates of the old projects, use the property above. The protocol history does not depend on it: on each startup, the seed records the events of its projects that have none yet, with the dates they already have, without deleting anything.
- **Production with the `demo` profile:** the seed only creates what is missing and never changes a project it did not create.

A project whose protocol (2026-2020, for example) already belongs to someone else is neither recreated nor deleted: the seed skips it.
