# Open Questions

Single record of the decisions still missing to turn the project objectives into buildable requirements. No other document records question state: the others only refer to them by number.

The numbers are stable identifiers, not order. A new question gets the next free number. An answered question leaves here and the decision then lives in the document that governs it; the number is not reused.

Operational pending items, such as fixing a board or publishing a page, are in [`../pendencias.md`](../pendencias.md).

There are 13 open questions: ten depend on the client and three depend only on the team. Priority: **10**, **1** and **9**, in that order.

## Depend on the Client

| # | Question | Impact |
| :-- | :------ | :------ |
| **1** | Who uses the MVP and how they work today. See the breakdown below | Defines the product. Input, output, authentication and flow change according to the answer |
| **3** | MVP scope range: does it cover only above 50 kVA? | Defines the scope. Below 50 kVA the problem has already been mitigated by simplification of criteria |
| **9** | Does a submission and review system already exist, and what does it do. See the breakdown below | Defines whether the product is new or an extension of the existing one |
| **10** | Are the errors in applying the rule or in the input data? Is there a record or classification of the rejections? | Decides whether the product works. Automating the calculation eliminates rule errors and does not eliminate input errors |
| **13** | How does the process start and does the designer need to be accredited? Is whoever hires the one who prepares it? | Defines who enters the system and whether there is a prior registration to model |
| **14** | In what format is the project submitted, and is there a mandatory format? | Defines whether the system receives structured data or has to extract it from a document |
| **15** | How does the response come back and how does resubmission work: does it restart the process or have its own queue? | Defines whether the tool shortens the rework cycle or only the first-submission one |
| **16** | What happens after the 36 months of validity, if the construction has not finished? | May be an unmapped use case and a source of rework |
| **17** | Is there an archive of previous projects? Would a new system need to import it? | Changes the effort and opens the possibility of learning from the rejection history |
| **18** | How do the team and designers follow the revisions of the standard? By which revision is a project in transit assessed? | Defines how the system versions rules and handles a project submitted under a previous revision |

### Breakdown of Question 1

| Sub | Question |
| :-- | :------ |
| **1a** | Who uses it: external designer, internal review team, or both with distinct profiles? Is the designer an individual or an engineering company? |
| **1b** | How does each one work today? What does the designer calculate in and with what material? What does the review receive, check and return? |
| **1c** | Can a person from outside Neoenergia access an internal system? |

The features of each profile are not a question for the client: they derive from the user stories, in class 4.

### Breakdown of Question 9

| Sub | Question |
| :-- | :------ |
| **9a** | Is there a system today through which the project is submitted and tracked? Which one? |
| **9b** | Does the analyst only view the project, or do they have data, history, indicators and a checking methodology? |
| **9c** | Does the review happen inside the system or outside it? |
| **9d** | Are rejection and resubmission already a system flow, or are they manual? |
| **9e** | How does the email channel cope with the volume: is there a protocol, triage, a queue? |

## Depend Only on the Team

| # | Question | When |
| :-- | :------ | :----- |
| ~~**4**~~ | ~~Concrete inputs and outputs of the system: which parameters go in and what comes out~~ | **Closed on 29 Aug.** Inputs: building data (type, floors, voltage, connection, service entrance standard), groups of UCs (consumer units) with usable floor area and installed load, submission documents. Outputs: Ded in kVA, step-by-step calculation record, memorial PDF, normative traceability, rejection findings. See [`engine-calculo.md`](../tecnico/engine-calculo.md) |
| **5** | Success metric | Class 4, 29 Aug |
| **7** | Format, facilitator and duration of the brainstorming | Before class 3 |
| **8** | Does the OOP constraint come in before or after the divergent round | Before class 3 |

## Solution Hypothesis to Validate

A system with an internal review area, where the analyst records the check and builds the response in a structured way, and an external return area, where whoever submitted sees the finding and resubmits through the same place. Presented at the meeting as a team hypothesis, not as a closed proposal.

## Questions to Send to the Client

The formatted agenda for running the meeting is in [`../ciclo-projeto-eletrico.html`](../ciclo-projeto-eletrico.html), in cycle order:

| Cycle step | Questions |
| :----------------------- | :---------------- |
| 01 and 02, before the project | 13, 1a |
| 03, the calculation             | 3 |
| 04, the submission           | 14, 1c, 9, 17 |
| 05, the review             | 1b |
| 06, the decision             | 10 |
| 07, the return             | 15, 16 |
| on the standard            | 18, 4 |
