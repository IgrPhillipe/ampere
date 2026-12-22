# Case 0002: Paid Standards Flagged as a Blocker without Verification

Date: 2026-08-17. Phase: Ideation. Type: incorrect answer.

## Activity

Survey of the normative sources that define the demand calculation.

## What the AI Did

It recorded the standards ABNT NBR 5410 and NBR 14039 as an item "fora de alcance" (out of reach) of the project, because they are sold by ABNT, and suggested asking the CESAR library about an institutional subscription.

## Result

Limitation. The statement was made before verifying whether the demand calculation depended on these standards. The later verification, extracting the text from the DIS-NOR-053 PDF, showed that the 12 NBR citations appear in an installation context: conduit conditions, installation method for conductor sizing, grounding and substation compliance. Annex I, which holds the demand methodology, has a single mention of NBR in about twenty pages.

The method is self-contained between DIS-NOR-053 and DIS-NOR-030, both free. Without the correction, the warning could have led the team to spend time or money on an unnecessary document.

## Evidence

Commit `9d429df` created `tecnico/fontes-normativas.md` with the NBR standards listed as a blocker. Commit `522c34e` corrected it, after the verification in the PDF.

## Lesson

Classifying something as a blocker requires verifying the dependency, not just noting that the document is paid. The criterion is not whether the standard is accessible, but whether what is being built depends on it.
