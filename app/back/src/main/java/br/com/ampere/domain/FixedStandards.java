package br.com.ampere.domain;

import java.time.OffsetDateTime;

/** The standards the first version's run froze, and the date that version was submitted. */
public record FixedStandards(
    OffsetDateTime fixedAt,
    String mainStandard,
    String mainStandardRevision,
    String secondaryStandard,
    String secondaryStandardRevision) {}
