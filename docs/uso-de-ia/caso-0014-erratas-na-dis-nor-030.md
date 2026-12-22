# Case 0014: Swapped References in DIS-NOR-030 Itself

Date: 2026-11-21. Phase: Development. Type: benefit.

## Activity

Second reading of Tabela 5 and of item 6.26.1.1 of DIS-NOR-030 REV 07, while implementing the apartment's minimum lighting and outlet load (#230).

## What the AI Did

It checked Tabela 5 value by value against the image of page 65/142, and not only against the text extraction, which loses the underline of "≤" and shows "<". While reading the items that refer to the table, it pointed out two swapped references in the standard:

- Item 6.27.1.1 asks for the minimum load "conforme item 6.25.7" (according to item 6.25.7). Item 6.25.7 deals with the protections of the charging station. The minimum lighting and outlet load is the one in 6.26.1.1.
- Item 6.26.1.1 says to consider the kitchen outlets "conforme indicado na Tabela 6" (as indicated in Tabela 6). Tabela 6 brings demand factors. The 600 W kitchen outlets are in Tabela 5, which is the one used in Example 3 of the standard itself.

## Result

Benefit. The engine applies the rule the standard intends, not the one the literal text indicates. The two decisions were recorded with the justification and the page, so that whoever reviews the memorial understands why the system does not follow the literal cross-reference.

The procedure created after case 0010 (printed page, double reading, check against the image) worked: in #229, the same second reading of Tabelas 11, 18 and 19 and of Example 3 found no divergence.

## Evidence

Commit `93b4916c` records the second reading and the two swapped references in [`../tecnico/fontes-normativas.md`](../tecnico/fontes-normativas.md). Commit `1e64a572` records the second reading of #229 with no divergence.

## Lesson

The standard also makes mistakes. When a cross-reference leads to an item unrelated to the subject, check the standard's own worked example before following the literal text, and record the decision with the page.
