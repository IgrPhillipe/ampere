package br.com.ampere.domain;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Objects;
import java.util.stream.Stream;

/** The standards the first version's run froze, and the date that version was submitted. */
public record FixedStandards(
    OffsetDateTime fixedAt,
    String mainStandard,
    String mainStandardRevision,
    String secondaryStandard,
    String secondaryStandardRevision) {

  /** The frozen pairs, without the one the run left empty. */
  public List<StandardRevision> standards() {
    return Stream.of(
            pair(mainStandard, mainStandardRevision),
            pair(secondaryStandard, secondaryStandardRevision))
        .filter(Objects::nonNull)
        .toList();
  }

  private static StandardRevision pair(String name, String revision) {
    return name == null ? null : new StandardRevision(name, revision);
  }
}
