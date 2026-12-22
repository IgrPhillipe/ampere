# Case 0010: Citation of a Standard Item That Does Not Exist in the Cited Standard

Date: 2026-09-09. Phase: Specification. Type: hallucination.

## Activity

Writing the specification of the calculation engine's inputs and outputs, derived from DIS-NOR-053 and DIS-NOR-030.

## What the AI Did

It attributed to **DIS-NOR-053** a whole block of items that belong to **DIS-NOR-030**:

| Rule | Cited as | Where it actually is |
| :--- | :--- | :--- |
| Charging station nameplate power and the 3.3 kW note | 053, 6.26.4.1 | **030**, 6.26.4.1 |
| Special equipment | 053, 6.26.3.2 | **030**, 6.26.3.2 |
| REN nº 1.000/2021, arts. 554 and 555 | 053, 6.26.4.3 and 6.26.4.4 | **030**, 6.26.4.3 and 6.26.4.4 |
| Simultaneity factor by number of chargers | 053, 6.26.4.2 | 053, 6.26.1, Quadro 33 |
| Fixed 90% coincidence factor for Smart/Studio | 053, 6.22.1 | 053, 6.25.1 |

In DIS-NOR-053 REV 06 **there is no item 6.26.4.1**: section 6.26 ends at 6.26.4, which deals with an additional QDM in the garage. A search for "3,3 kW" in the whole 053 PDF returns nothing.

In a second version of the same document, the 3.3 kW rule appeared with a bigger error: as a default value for any station without a declared power. The standard restricts the note to a station "incorporada ao veículo" (built into the vehicle) whose power is not informed.

## Result

Limitation. The two standards have almost parallel item numbering: 6.26.3.2, 6.26.4.1 and 6.27 exist in both, with different subjects. The error is invisible to whoever reads the document: the citation has the right form, the content of the rule is right, and only the standard is swapped. It survived two human reviews.

Two factors helped the error get through. The first: text extraction from the PDF loses the subscripts of the formulas (`Ded = Drf + Ds + Dc + Dve` comes out as `𝐷 =𝐷 +𝐷 +𝐷 + 𝐷`), and part of the content was reconstructed by inference from the surrounding text, not read directly. The second: nobody had opened the PDFs to check, and the citations were passed from document to document.

The practical effect would be concrete: a descriptive memorial with a wrong normative reference is the kind of inconsistency that causes rejection, the problem the product exists to eliminate.

## Evidence

Item-by-item verification done on 2026-09-09 against the PDFs of DIS-NOR-053 REV 06 and DIS-NOR-030 REV 07, with hashes recorded in [`../tecnico/fontes-normativas.md`](../tecnico/fontes-normativas.md). The correct correspondence is in the table of vehicle charging items of the same document.

## Lesson

A normative citation is not copied between documents, it is checked at the source. The normative sources document came to require, for every value that enters the engine: item, table and page printed in the footer of the standard; a check of which of the two standards the item belongs to; a double reading of every number; and, as the final gate, the five worked examples of Annex I must keep adding up.

General rule: when the AI produces something with the exact form of a verifiable reference, the reference is verifiable and must be checked. The check costs minutes; without it, the error stays invisible.
