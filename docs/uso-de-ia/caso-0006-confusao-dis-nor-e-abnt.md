# Case 0006: Wording Mixed Neoenergia's Free Standard with ABNT's Paid Standard

Date: 2026-08-17. Phase: Ideation. Type: ambiguous wording.

## Activity

Writing the normative sources document and the meeting support document.

## What the AI Did

It wrote, in sequence, that DIS-NOR-053 references 12 ABNT standards and that these standards are sold and have no public API, without visually separating the two families of documents.

## Result

Ambiguity. The text was literally correct, but it allowed the reading that the Neoenergia standards were the paid ones, and that the distributor required a document it does not make available. They are distinct things:

- **DIS-NOR-xxx** belong to Neoenergia, are public and free on its website
- **ABNT NBR** belong to another entity, are sold, and therefore Neoenergia cannot redistribute them

The confusion only surfaced through a reader's question. A correct document that leads to a wrong reading is a document defect.

## Evidence

The reader pointed out the contradiction between "as 12 normas são vendidas" (the 12 standards are sold) and "o método é autocontido entre duas normas gratuitas" (the method is self-contained between two free standards). Commit `5ad7cad` separated the families into an explicit table.

## Lesson

Literal correctness is not enough. When two different entities appear in the same paragraph with opposite properties, separate them structurally (table, section) instead of relying on the order of the sentences.
