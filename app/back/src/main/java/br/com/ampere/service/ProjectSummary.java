package br.com.ampere.service;

import br.com.ampere.domain.FixedStandards;
import br.com.ampere.domain.Project;
import br.com.ampere.domain.ReviewTimeline;
import br.com.ampere.domain.StandardRevision;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;

/**
 * A project and the aggregated values displayed in its summary, with its review timeline as of the
 * day it was read. {@code fixedStandards} is null until the first version is saved.
 */
public record ProjectSummary(
    Project project,
    long openFindingsCount,
    long consumerUnitsCount,
    BigDecimal demandKva,
    OffsetDateTime lastEventAt,
    ReviewTimeline timeline,
    FixedStandards fixedStandards) {

  /** The pairs the first version froze; the live applicable set while that version is not saved. */
  public List<StandardRevision> standards() {
    List<StandardRevision> frozen = fixedStandards == null ? List.of() : fixedStandards.standards();
    return frozen.isEmpty()
        ? project.getStandards().stream().map(StandardRevision::of).toList()
        : frozen;
  }

  /** Null before the first submission; the submission date while its version is not saved. */
  public OffsetDateTime standardsFixedAt() {
    return fixedStandards == null ? project.getSubmittedAt() : fixedStandards.fixedAt();
  }

  /** Read after the commit, so the fallback sees the update the request just made. */
  public OffsetDateTime lastActivityAt() {
    return lastEventAt == null ? project.getUpdatedAt() : lastEventAt;
  }
}
