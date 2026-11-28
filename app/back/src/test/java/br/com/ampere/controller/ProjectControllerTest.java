package br.com.ampere.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsInAnyOrder;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasSize;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import br.com.ampere.config.EnumParameterConfig;
import br.com.ampere.domain.BrazilianState;
import br.com.ampere.domain.ConnectionType;
import br.com.ampere.domain.EntranceStandard;
import br.com.ampere.domain.OpenFindingsFilter;
import br.com.ampere.domain.Project;
import br.com.ampere.domain.ProjectSort;
import br.com.ampere.domain.ProjectStatus;
import br.com.ampere.domain.ResidentialMultifamily;
import br.com.ampere.domain.ReviewTimeline;
import br.com.ampere.domain.SortDirection;
import br.com.ampere.domain.Standard;
import br.com.ampere.domain.SupplyVoltage;
import br.com.ampere.domain.User;
import br.com.ampere.domain.UserRole;
import br.com.ampere.dto.ApiResponse;
import br.com.ampere.dto.PageQuery;
import br.com.ampere.dto.ProjectResponse;
import br.com.ampere.dto.ProjectStatusCounts;
import br.com.ampere.error.BusinessException;
import br.com.ampere.error.GlobalExceptionHandler;
import br.com.ampere.error.NotFoundException;
import br.com.ampere.service.AuthenticatedUser;
import br.com.ampere.service.ProjectListQuery;
import br.com.ampere.service.ProjectListing;
import br.com.ampere.service.ProjectService;
import br.com.ampere.service.ProjectSummary;
import br.com.ampere.utils.Timestamps;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.context.MessageSource;
import org.springframework.context.support.ResourceBundleMessageSource;
import org.springframework.format.support.DefaultFormattingConversionService;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.web.method.annotation.AuthenticationPrincipalArgumentResolver;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class ProjectControllerTest {

  private static final ReviewTimeline NO_TIMELINE =
      new ReviewTimeline(null, null, null, null, null, false, null);

  private static final AuthenticatedUser DESIGNER = new AuthenticatedUser(7L, UserRole.USER);

  @Test
  void rejectsInvalidPaginationParameters() throws Exception {
    ProjectService service = mock(ProjectService.class);
    MockMvc mockMvc = mockMvc(service);

    mockMvc.perform(get("/projects").param("page", "abc")).andExpect(status().isBadRequest());
    mockMvc.perform(get("/projects").param("page", "0")).andExpect(status().isBadRequest());
    mockMvc.perform(get("/projects").param("pageSize", "101")).andExpect(status().isBadRequest());
  }

  @Test
  void returnsAcceptedValuesForInvalidStatus() throws Exception {
    MockMvc mockMvc = mockMvc(mock(ProjectService.class));

    mockMvc
        .perform(get("/projects").param("status", "unknown"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.detail", containsString("DRAFT")))
        .andExpect(jsonPath("$.detail", containsString("APPROVED")));
  }

  @Test
  void rejectsInvalidSortColumnOrDirection() throws Exception {
    MockMvc mockMvc = mockMvc(mock(ProjectService.class));

    mockMvc.perform(get("/projects").param("sort", "ASC")).andExpect(status().isBadRequest());
    mockMvc
        .perform(get("/projects").param("sort", "unsupported"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.detail").value(containsString("CREATED_AT")));
    mockMvc
        .perform(get("/projects").param("direction", "INVALID"))
        .andExpect(status().isBadRequest());
  }

  @Test
  void bindsTheFiltersAndTheCamelCaseSortColumn() throws Exception {
    ProjectService service = mock(ProjectService.class);
    ProjectListQuery query =
        new ProjectListQuery(
            null,
            null,
            ProjectSort.CREATED_AT,
            SortDirection.ASC,
            null,
            Set.of("Recife"),
            LocalDate.of(2026, 10, 1),
            LocalDate.of(2026, 10, 10),
            Set.of(OpenFindingsFilter.BLOCKING_OPEN),
            null,
            "none");
    when(service.list(1, 20, query, DESIGNER))
        .thenReturn(
            new ProjectListing(List.of(), 0, LocalDate.now(), Map.of(), Map.of(), Map.of()));

    mockMvc(service)
        .perform(
            get("/projects")
                .param("sort", "createdAt")
                .param("direction", "asc")
                .param("municipality", "Recife")
                .param("createdFrom", "2026-10-01")
                .param("createdTo", "2026-10-10")
                .param("findings", "BLOCKING_OPEN")
                .param("reviewer", "none"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.pagination.total").value(0));
  }

  @Test
  void bindsRepeatedFilterValues() throws Exception {
    ProjectService service = mock(ProjectService.class);
    ProjectListQuery query =
        new ProjectListQuery(
            null,
            null,
            ProjectSort.UPDATED_AT,
            SortDirection.DESC,
            Set.of(BrazilianState.PE, BrazilianState.PB),
            Set.of("Recife", "Pedras de Fogo"),
            null,
            null,
            Set.of(OpenFindingsFilter.BLOCKING_OPEN, OpenFindingsFilter.NONE_OPEN),
            null,
            null);
    when(service.list(1, 20, query, DESIGNER))
        .thenReturn(
            new ProjectListing(List.of(), 0, LocalDate.now(), Map.of(), Map.of(), Map.of()));

    mockMvc(service)
        .perform(
            get("/projects")
                .param("state", "PE", "PB")
                .param("municipality", "Recife", "Pedras de Fogo")
                .param("findings", "BLOCKING_OPEN", "NONE_OPEN"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.pagination.total").value(0));
  }

  @Test
  void rejectsAnEmptyValueInARepeatedFilter() throws Exception {
    MockMvc mockMvc = mockMvc(mock(ProjectService.class));

    mockMvc
        .perform(get("/projects").param("findings", "BLOCKING_OPEN", ""))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.detail").value("O filtro 'findings' tem um valor vazio."));
    mockMvc
        .perform(get("/projects").param("state", "PE", ""))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.detail").value("O filtro 'state' tem um valor vazio."));
    mockMvc
        .perform(get("/projects").param("municipality", "Recife", " "))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.detail").value("O filtro 'municipality' tem um valor vazio."));
  }

  @Test
  void rejectsAnUnknownFindingsSituation() throws Exception {
    mockMvc(mock(ProjectService.class))
        .perform(get("/projects").param("findings", "BLOCKING"))
        .andExpect(status().isBadRequest())
        .andExpect(
            jsonPath("$.detail").value(containsString("BLOCKING_OPEN, ANY_OPEN, NONE_OPEN")));
  }

  @Test
  void rejectsADateOutsideTheIsoFormat() throws Exception {
    mockMvc(mock(ProjectService.class))
        .perform(get("/projects").param("createdFrom", "01/10/2026"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.detail").value(containsString("createdFrom")));
  }

  @Test
  void rejectsAPostalCodeWithoutEightDigits() throws Exception {
    String body = validBody().replace("54500000", "54500-00");

    mockMvc(mock(ProjectService.class))
        .perform(post("/projects").contentType(MediaType.APPLICATION_JSON).content(body))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.errors[0].field").value("postalCode"))
        .andExpect(jsonPath("$.errors[0].defaultMessage").value("O CEP deve ter 8 dígitos."));
  }

  @Test
  void rejectsAnUnknownState() throws Exception {
    String body = validBody().replace("\"state\": \"PE\"", "\"state\": \"XX\"");

    mockMvc(mock(ProjectService.class))
        .perform(post("/projects").contentType(MediaType.APPLICATION_JSON).content(body))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.detail", containsString("state")));
  }

  @Test
  void rejectsATwoPhaseProjectConnection() throws Exception {
    ProjectService service = mock(ProjectService.class);
    String body = validBody().replace("THREE_PHASE", "TWO_PHASE");

    mockMvc(service)
        .perform(post("/projects").contentType(MediaType.APPLICATION_JSON).content(body))
        .andExpect(status().isBadRequest());
    mockMvc(service)
        .perform(put("/projects/1").contentType(MediaType.APPLICATION_JSON).content(body))
        .andExpect(status().isBadRequest());

    verifyNoInteractions(service);
  }

  @Test
  void wrapsProjectListingAndPaginationInApiResponse() {
    Project project = mock(Project.class);
    when(project.getId()).thenReturn(42L);
    when(project.getName()).thenReturn("Condomínio Vila Nova");
    when(project.getAddress()).thenReturn("Avenida Barreto de Menezes, 88");
    when(project.getMunicipality()).thenReturn("Jaboatão dos Guararapes");
    when(project.getProtocol()).thenReturn("2026-8475");
    when(project.getStatus()).thenReturn(ProjectStatus.REJECTED);
    User reviewer = mock(User.class);
    when(reviewer.getId()).thenReturn(9L);
    when(reviewer.getName()).thenReturn("Ana Analista");
    when(project.getReviewer()).thenReturn(reviewer);
    when(project.reviewTimeline(LocalDate.parse("2026-09-20"), Timestamps.ZONE))
        .thenReturn(NO_TIMELINE);
    when(project.getCreatedAt())
        .thenReturn(OffsetDateTime.of(2026, 9, 12, 0, 0, 0, 0, ZoneOffset.UTC));
    when(project.getUpdatedAt())
        .thenReturn(OffsetDateTime.of(2026, 9, 17, 0, 0, 0, 0, ZoneOffset.UTC));

    ProjectService service = mock(ProjectService.class);
    ProjectListing listing =
        new ProjectListing(
            List.of(project),
            1,
            LocalDate.parse("2026-09-20"),
            Map.of(42L, 3L),
            Map.of(42L, 55L),
            Map.of(42L, new BigDecimal("165.00")));
    when(service.list(
            1,
            20,
            new ProjectListQuery(
                List.of(ProjectStatus.REJECTED),
                "vila",
                ProjectSort.UPDATED_AT,
                SortDirection.ASC,
                null,
                null,
                null,
                null,
                null,
                null,
                null),
            DESIGNER))
        .thenReturn(listing);
    ProjectController controller = new ProjectController(service);

    ApiResponse<List<ProjectResponse>> response =
        controller.list(
            new PageQuery(1, 20),
            List.of(ProjectStatus.REJECTED),
            "vila",
            ProjectSort.UPDATED_AT,
            SortDirection.ASC,
            null,
            null,
            null,
            null,
            null,
            null,
            null,
            designerToken());

    assertThat(response.data()).hasSize(1);
    assertThat(response.data().getFirst().id()).isEqualTo("42");
    assertThat(response.data().getFirst().pendingCount()).isEqualTo(3);
    assertThat(response.data().getFirst().consumerUnitsCount()).isEqualTo(55);
    assertThat(response.data().getFirst().demandKva()).isEqualByComparingTo("165");
    assertThat(response.data().getFirst().reviewerId()).isEqualTo("9");
    assertThat(response.data().getFirst().reviewerName()).isEqualTo("Ana Analista");
    assertThat(response.pagination().total()).isOne();
    assertThat(response.pagination().page()).isOne();
    assertThat(response.pagination().pageSize()).isEqualTo(20);
  }

  @Test
  void exposesGlobalStatusCountsOnItsOwnEndpoint() {
    ProjectService service = mock(ProjectService.class);
    when(service.countPerStatus(DESIGNER))
        .thenReturn(Map.of(ProjectStatus.REJECTED, 2L, ProjectStatus.APPROVED, 1L));

    ApiResponse<ProjectStatusCounts> response =
        new ProjectController(service).statusCounts(designerToken());

    assertThat(response.data().total()).isEqualTo(3);
    assertThat(response.data().rejected()).isEqualTo(2);
    assertThat(response.data().approved()).isOne();
    assertThat(response.data().draft()).isZero();
    assertThat(response.pagination()).isNull();
  }

  @Test
  void createsProjectAndAnswersCreated() throws Exception {
    ProjectService service = mock(ProjectService.class);
    when(service.create(any(), any(), any(), eq(DESIGNER)))
        .thenReturn(new ProjectSummary(draft(), 0, 0, null, null, NO_TIMELINE, null, null));

    mockMvc(service)
        .perform(post("/projects").contentType(MediaType.APPLICATION_JSON).content(validBody()))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.data.protocol").value("2026-1007"))
        .andExpect(jsonPath("$.data.status").value("DRAFT"))
        .andExpect(jsonPath("$.data.buildingType").value("RESIDENTIAL_MULTIFAMILY"))
        .andExpect(jsonPath("$.data.floors").value(12))
        .andExpect(
            jsonPath("$.data.applicableStandards").value("DIS-NOR-053 REV 06 e DIS-NOR-030 REV 07"))
        .andExpect(jsonPath("$.data.demandRules", hasSize(2)));
  }

  @Test
  void passesTheOwnerIdOfTheBodyToTheService() throws Exception {
    ProjectService service = mock(ProjectService.class);
    when(service.create(any(), eq(5L), any(), eq(DESIGNER)))
        .thenReturn(new ProjectSummary(draft(), 0, 0, null, null, NO_TIMELINE, null, null));

    mockMvc(service)
        .perform(
            post("/projects")
                .contentType(MediaType.APPLICATION_JSON)
                .content(validBody().replace("\"floors\"", "\"ownerId\": \"5\", \"floors\"")))
        .andExpect(status().isCreated());
  }

  @Test
  void passesTheReviewerIdOfTheBodyToTheService() throws Exception {
    ProjectService service = mock(ProjectService.class);
    when(service.create(any(), any(), eq(7L), eq(DESIGNER)))
        .thenReturn(new ProjectSummary(draft(), 0, 0, null, null, NO_TIMELINE, null, null));

    mockMvc(service)
        .perform(
            post("/projects")
                .contentType(MediaType.APPLICATION_JSON)
                .content(validBody().replace("\"floors\"", "\"reviewerId\": \"7\", \"floors\"")))
        .andExpect(status().isCreated());
  }

  @Test
  void rejectsCreationWithoutTheRequiredFields() throws Exception {
    mockMvc(mock(ProjectService.class))
        .perform(post("/projects").contentType(MediaType.APPLICATION_JSON).content("{}"))
        .andExpect(status().isBadRequest())
        .andExpect(
            jsonPath("$.errors[*].field")
                .value(
                    containsInAnyOrder(
                        "name",
                        "postalCode",
                        "state",
                        "municipality",
                        "address",
                        "buildingType",
                        "floors",
                        "voltage",
                        "connectionType",
                        "entranceStandard")));
  }

  @Test
  void rejectsAnInvalidBuildingTypeInTheBody() throws Exception {
    String body = validBody().replace("RESIDENTIAL_MULTIFAMILY", "residencial coletivo");

    mockMvc(mock(ProjectService.class))
        .perform(post("/projects").contentType(MediaType.APPLICATION_JSON).content(body))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.detail", containsString("buildingType")))
        .andExpect(jsonPath("$.detail", containsString("RESIDENTIAL_MULTIFAMILY")))
        .andExpect(jsonPath("$.detail", containsString("MIXED")));
  }

  @Test
  void rejectsAMalformedJsonBody() throws Exception {
    mockMvc(mock(ProjectService.class))
        .perform(post("/projects").contentType(MediaType.APPLICATION_JSON).content("{\"name\":"))
        .andExpect(status().isBadRequest())
        .andExpect(
            jsonPath("$.detail").value("Corpo da requisição inválido. Verifique o JSON enviado."));
  }

  @Test
  void answersNotFoundForAnUnknownProject() throws Exception {
    ProjectService service = mock(ProjectService.class);
    when(service.detail(99L, DESIGNER)).thenThrow(new NotFoundException("Projeto não encontrado."));

    mockMvc(service)
        .perform(get("/projects/99"))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.detail").value("Projeto não encontrado."));
  }

  @Test
  void exposesTheProjectSummaryMetricsInTheDetail() throws Exception {
    ProjectService service = mock(ProjectService.class);
    Project project = draft();
    OffsetDateTime lastActivityAt = OffsetDateTime.parse("2026-10-16T14:20:00Z");
    when(service.detail(4L, DESIGNER))
        .thenReturn(
            new ProjectSummary(
                project, 3, 8, new BigDecimal("61.2"), lastActivityAt, NO_TIMELINE, null, null));

    mockMvc(service)
        .perform(get("/projects/4"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.openFindingsCount").value(3))
        .andExpect(jsonPath("$.data.consumerUnitsCount").value(8))
        .andExpect(jsonPath("$.data.demandKva").value(61.2))
        .andExpect(jsonPath("$.data.lastActivityAt").value("2026-10-16T14:20:00Z"));
  }

  @Test
  void answersConflictWhenTheProjectIsNoLongerADraft() throws Exception {
    ProjectService service = mock(ProjectService.class);
    when(service.update(eq(1L), any(), eq(DESIGNER)))
        .thenThrow(
            new BusinessException(
                "Só é possível alterar um projeto em rascunho ou reprovado.", HttpStatus.CONFLICT));
    doThrow(
            new BusinessException(
                "Só é possível excluir um projeto em rascunho.", HttpStatus.CONFLICT))
        .when(service)
        .delete(1L, DESIGNER);
    MockMvc mockMvc = mockMvc(service);

    mockMvc
        .perform(put("/projects/1").contentType(MediaType.APPLICATION_JSON).content(validBody()))
        .andExpect(status().isConflict())
        .andExpect(
            jsonPath("$.detail")
                .value("Só é possível alterar um projeto em rascunho ou reprovado."));
    mockMvc
        .perform(delete("/projects/1"))
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.detail").value("Só é possível excluir um projeto em rascunho."));
  }

  @Test
  void answersNoContentWhenADraftIsDeleted() throws Exception {
    mockMvc(mock(ProjectService.class))
        .perform(delete("/projects/1"))
        .andExpect(status().isNoContent())
        .andExpect(content().string(""));
  }

  @Test
  void rejectsANonNumericIdentifier() throws Exception {
    mockMvc(mock(ProjectService.class))
        .perform(get("/projects/abc"))
        .andExpect(status().isBadRequest());
  }

  private static String validBody() {
    return """
        {
          "name": "Residencial Monte Verde",
          "address": "Rodovia BR-101, km 8",
          "postalCode": "54500000",
          "state": "PE",
          "municipality": "Cabo de Santo Agostinho",
          "buildingType": "RESIDENTIAL_MULTIFAMILY",
          "floors": 12,
          "voltage": "V380_220",
          "connectionType": "THREE_PHASE",
          "entranceStandard": "COLLECTIVE"
        }
        """;
  }

  private static Project draft() {
    return Project.draft(
        "Residencial Monte Verde",
        "Rodovia BR-101, km 8",
        "Cabo de Santo Agostinho",
        "2026-1007",
        new ResidentialMultifamily(
            12, SupplyVoltage.V380_220, ConnectionType.THREE_PHASE, EntranceStandard.COLLECTIVE),
        List.of(new Standard("DIS-NOR-030", "REV 07"), new Standard("DIS-NOR-053", "REV 06")));
  }

  /** Same basename Spring Boot registers in production. */
  private static MessageSource messageSource() {
    ResourceBundleMessageSource source = new ResourceBundleMessageSource();
    source.setBasename("messages");
    source.setDefaultEncoding("UTF-8");
    source.setUseCodeAsDefaultMessage(false);

    return source;
  }

  @BeforeEach
  void authenticateAsDesigner() {
    SecurityContextHolder.getContext()
        .setAuthentication(new JwtAuthenticationToken(designerToken()));
  }

  @AfterEach
  void clearAuthentication() {
    SecurityContextHolder.clearContext();
  }

  private static Jwt designerToken() {
    return Jwt.withTokenValue("token")
        .header("alg", "none")
        .subject(String.valueOf(DESIGNER.id()))
        .claim("role", DESIGNER.role().getValue())
        .build();
  }

  private static MockMvc mockMvc(ProjectService service) {
    DefaultFormattingConversionService conversionService = new DefaultFormattingConversionService();
    new EnumParameterConfig().addFormatters(conversionService);

    return MockMvcBuilders.standaloneSetup(new ProjectController(service))
        .setConversionService(conversionService)
        .setControllerAdvice(new GlobalExceptionHandler(messageSource()))
        .setCustomArgumentResolvers(new AuthenticationPrincipalArgumentResolver())
        .build();
  }
}
