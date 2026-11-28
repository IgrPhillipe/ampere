package br.com.ampere.dto;

import br.com.ampere.domain.BrazilianState;
import br.com.ampere.domain.BuildingCategory;
import br.com.ampere.domain.BuildingType;
import br.com.ampere.domain.Calculation;
import br.com.ampere.domain.ConnectionType;
import br.com.ampere.domain.DeadlineStatus;
import br.com.ampere.domain.EntranceStandard;
import br.com.ampere.domain.Project;
import br.com.ampere.domain.ProjectStatus;
import br.com.ampere.domain.ReviewTimeline;
import br.com.ampere.domain.StandardName;
import br.com.ampere.domain.SupplyVoltage;
import br.com.ampere.domain.User;
import br.com.ampere.service.ProjectSummary;
import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/** A project with the technical parameters and the standards it is calculated under. */
public record ProjectDetailResponse(
    String id,
    String name,
    String address,
    String municipality,
    BrazilianState state,
    String postalCode,
    String protocol,
    ProjectStatus status,
    OffsetDateTime createdAt,
    OffsetDateTime updatedAt,
    OffsetDateTime submittedAt,
    String ownerId,
    String ownerName,
    @Schema(description = "Analista responsável; nulo quando o projeto não tem analista")
        String reviewerId,
    String reviewerName,
    @Schema(
            description =
                "Último dia do prazo de análise, já somados os dias suspensos; nulo fora da análise")
        LocalDate reviewDeadline,
    @Schema(description = "Situação do prazo de análise; nula fora da análise")
        DeadlineStatus deadlineStatus,
    @Schema(
            description =
                "Dias até o prazo de análise, negativo se vencido; congelado enquanto reprovado,"
                    + " nulo nos demais")
        Long daysRemaining,
    OffsetDateTime reviewedAt,
    int reviewCycle,
    @Schema(
            description =
                "Dias corridos de análise, sem os suspensos; nulo antes do primeiro envio")
        Long elapsedDays,
    @Schema(
            description =
                "Dias de prazo suspenso aguardando correção; nulo antes do primeiro envio")
        Long suspendedDays,
    @Schema(description = "Reprovado aguardando correção: o prazo não corre")
        boolean reviewSuspended,
    @Schema(description = "Último dia de validade da aprovação (36 meses); nulo se nunca aprovado")
        LocalDate approvalValidUntil,
    @Schema(description = "Apontamentos OPEN ou CONTESTED; zero em projeto aprovado")
        long openFindingsCount,
    long consumerUnitsCount,
    @Schema(description = "Demanda do último cálculo; nula sem cálculo") BigDecimal demandKva,
    @Schema(description = "Data do último evento do histórico; sem eventos, updatedAt")
        OffsetDateTime lastActivityAt,
    String reviewOpinion,
    String changeSummary,
    BuildingCategory buildingType,
    Integer floors,
    SupplyVoltage voltage,
    ConnectionType connectionType,
    EntranceStandard entranceStandard,
    @Schema(
            description =
                "Normas aplicáveis; após o primeiro envio, as revisões fixadas no cálculo enviado")
        List<StandardResponse> standards,
    String applicableStandards,
    @Schema(
            description =
                "Data em que as revisões das normas foram fixadas, no primeiro envio; nula antes"
                    + " dele")
        OffsetDateTime standardsFixedAt,
    List<DemandRuleResponse> demandRules,
    TechnicalResponsibleResponse technicalResponsible) {

  public static ProjectDetailResponse from(ProjectSummary summary) {
    Project project = summary.project();
    BuildingType buildingType = project.getBuildingType();
    List<StandardResponse> standards =
        standardsOf(summary)
            .sorted(Comparator.comparing(standard -> StandardName.of(standard.name())))
            .toList();
    ReviewTimeline timeline = summary.timeline();

    return new ProjectDetailResponse(
        String.valueOf(project.getId()),
        project.getName(),
        project.getAddress(),
        project.getMunicipality(),
        project.getState(),
        project.getPostalCode(),
        project.getProtocol(),
        project.getStatus(),
        project.getCreatedAt(),
        project.getUpdatedAt(),
        project.getSubmittedAt(),
        project.getOwner() == null ? null : String.valueOf(project.getOwner().getId()),
        nameOf(project.getOwner()),
        idOf(project.getReviewer()),
        nameOf(project.getReviewer()),
        timeline.deadline(),
        timeline.deadlineStatus(),
        timeline.daysRemaining(),
        project.getReviewedAt(),
        project.getReviewCycle(),
        timeline.elapsedDays(),
        timeline.suspendedDays(),
        timeline.suspended(),
        timeline.approvalValidUntil(),
        summary.openFindingsCount(),
        summary.consumerUnitsCount(),
        summary.demandKva(),
        summary.lastActivityAt(),
        project.getReviewOpinion(),
        project.getChangeSummary(),
        buildingType.category(),
        buildingType.getFloors(),
        buildingType.getVoltage(),
        buildingType.getConnectionType(),
        buildingType.getEntranceStandard(),
        standards,
        standards.stream().map(StandardResponse::label).collect(Collectors.joining(" e ")),
        summary.standardsFixedAt(),
        buildingType.demandRules().stream().map(DemandRuleResponse::from).toList(),
        TechnicalResponsibleResponse.of(project.getOwner()));
  }

  /** The pair the submitted run froze; before the first submission, the live applicable set. */
  private static Stream<StandardResponse> standardsOf(ProjectSummary summary) {
    Calculation fixed = summary.fixedCalculation();
    List<StandardResponse> frozen =
        fixed == null
            ? List.of()
            : Stream.of(
                    standard(fixed.getMainStandard(), fixed.getMainStandardRevision()),
                    standard(fixed.getSecondaryStandard(), fixed.getSecondaryStandardRevision()))
                .filter(Objects::nonNull)
                .toList();

    return frozen.isEmpty()
        ? summary.project().getStandards().stream().map(StandardResponse::from)
        : frozen.stream();
  }

  private static StandardResponse standard(String name, String revision) {
    return name == null ? null : new StandardResponse(name, revision);
  }

  private static String idOf(User user) {
    return user == null ? null : String.valueOf(user.getId());
  }

  private static String nameOf(User user) {
    return user == null ? null : user.getName();
  }
}
