package br.com.ampere.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import br.com.ampere.domain.FixedStandards;
import br.com.ampere.domain.Project;
import br.com.ampere.domain.Standard;
import br.com.ampere.domain.StandardRevision;
import java.time.OffsetDateTime;
import java.util.List;
import org.junit.jupiter.api.Test;

class ProjectSummaryTest {

  private static final OffsetDateTime FIRST_SUBMISSION =
      OffsetDateTime.parse("2026-10-02T12:00:00Z");
  private static final OffsetDateTime RESUBMISSION = OffsetDateTime.parse("2026-11-04T12:00:00Z");

  private static Project projectSubmittedAt(OffsetDateTime submittedAt) {
    Project project = mock(Project.class);
    when(project.getSubmittedAt()).thenReturn(submittedAt);
    when(project.getStandards())
        .thenReturn(
            List.of(new Standard("DIS-NOR-053", "REV 07"), new Standard("DIS-NOR-030", "REV 08")));
    return project;
  }

  private static ProjectSummary summaryOf(Project project, FixedStandards fixed) {
    return new ProjectSummary(project, 0, 0, null, null, null, fixed);
  }

  @Test
  void readsThePairsTheFirstVersionFroze() {
    ProjectSummary summary =
        summaryOf(
            projectSubmittedAt(RESUBMISSION),
            new FixedStandards(FIRST_SUBMISSION, "DIS-NOR-053", "REV 06", "DIS-NOR-030", "REV 07"));

    assertThat(summary.standards())
        .containsExactly(
            new StandardRevision("DIS-NOR-053", "REV 06"),
            new StandardRevision("DIS-NOR-030", "REV 07"));
    assertThat(summary.standardsFixedAt()).isEqualTo(FIRST_SUBMISSION);
  }

  @Test
  void leavesOutTheSecondaryStandardARunDidNotUse() {
    ProjectSummary summary =
        summaryOf(
            projectSubmittedAt(FIRST_SUBMISSION),
            new FixedStandards(FIRST_SUBMISSION, "DIS-NOR-053", "REV 06", null, null));

    assertThat(summary.standards()).containsExactly(new StandardRevision("DIS-NOR-053", "REV 06"));
  }

  @Test
  void keepsTheLiveSetAndTheSubmissionDateWhileTheFirstVersionIsNotSaved() {
    ProjectSummary summary = summaryOf(projectSubmittedAt(RESUBMISSION), null);

    assertThat(summary.standards())
        .containsExactly(
            new StandardRevision("DIS-NOR-053", "REV 07"),
            new StandardRevision("DIS-NOR-030", "REV 08"));
    assertThat(summary.standardsFixedAt()).isEqualTo(RESUBMISSION);
  }

  @Test
  void hasNoFixingDateBeforeTheFirstSubmission() {
    assertThat(summaryOf(projectSubmittedAt(null), null).standardsFixedAt()).isNull();
  }
}
