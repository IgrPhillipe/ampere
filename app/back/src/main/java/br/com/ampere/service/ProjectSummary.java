package br.com.ampere.service;

import br.com.ampere.domain.Calculation;
import br.com.ampere.domain.Project;
import br.com.ampere.domain.ReviewTimeline;
import java.math.BigDecimal;
import java.time.OffsetDateTime;

/**
 * A project and the aggregated values displayed in its summary, with its review timeline as of the
 * day it was read. {@code standardsFixedAt} is null before the first submission, and {@code
 * fixedCalculation} is the run whose standards the protocol keeps after it.
 */
public record ProjectSummary(
    Project project,
    long openFindingsCount,
    long consumerUnitsCount,
    BigDecimal demandKva,
    OffsetDateTime lastEventAt,
    ReviewTimeline timeline,
    OffsetDateTime standardsFixedAt,
    Calculation fixedCalculation) {

  /** Read after the commit, so the fallback sees the update the request just made. */
  public OffsetDateTime lastActivityAt() {
    return lastEventAt == null ? project.getUpdatedAt() : lastEventAt;
  }
}
