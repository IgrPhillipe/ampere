package br.com.ampere.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.hasLength;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.util.ReflectionTestUtils.setField;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import br.com.ampere.config.NormativeTableSeed;
import br.com.ampere.domain.ApprovalMemorial;
import br.com.ampere.domain.Calculation;
import br.com.ampere.domain.ConnectionType;
import br.com.ampere.domain.ConsumerUnitGroup;
import br.com.ampere.domain.DocumentType;
import br.com.ampere.domain.EntranceStandard;
import br.com.ampere.domain.GroupKind;
import br.com.ampere.domain.GroupSpec;
import br.com.ampere.domain.IssuedDocument;
import br.com.ampere.domain.IssuedDocumentType;
import br.com.ampere.domain.LoadCategory;
import br.com.ampere.domain.LoadItem;
import br.com.ampere.domain.LoadUsage;
import br.com.ampere.domain.NormativeTable;
import br.com.ampere.domain.NormativeTableCode;
import br.com.ampere.domain.PowerUnit;
import br.com.ampere.domain.Project;
import br.com.ampere.domain.ProjectEvent;
import br.com.ampere.domain.ProjectEventType;
import br.com.ampere.domain.ProjectStatus;
import br.com.ampere.domain.ProjectVersion;
import br.com.ampere.domain.ProjectVersionMemorial;
import br.com.ampere.domain.ResidentialMultifamily;
import br.com.ampere.domain.Standard;
import br.com.ampere.domain.SupplyVoltage;
import br.com.ampere.domain.User;
import br.com.ampere.domain.UserRole;
import br.com.ampere.repository.ApprovalMemorialRepository;
import br.com.ampere.repository.CalculationRepository;
import br.com.ampere.repository.ConsumerUnitGroupRepository;
import br.com.ampere.repository.FindingRepository;
import br.com.ampere.repository.IssuedDocumentRepository;
import br.com.ampere.repository.NormativeTableRepository;
import br.com.ampere.repository.NotificationRepository;
import br.com.ampere.repository.ProjectDocumentRepository;
import br.com.ampere.repository.ProjectEventRepository;
import br.com.ampere.repository.ProjectRepository;
import br.com.ampere.repository.ProjectVersionDocumentRepository;
import br.com.ampere.repository.ProjectVersionRepository;
import br.com.ampere.repository.StandardRepository;
import br.com.ampere.repository.UserRepository;
import br.com.ampere.security.FlateBomb;
import br.com.ampere.security.PdfSignatureVerifier;
import br.com.ampere.security.PdfSigner;
import br.com.ampere.security.SigningCredentials;
import br.com.ampere.utils.BrazilianDateFormat;
import br.com.ampere.utils.MemorialFingerprint;
import br.com.ampere.utils.Timestamps;
import com.google.zxing.BinaryBitmap;
import com.google.zxing.DecodeHintType;
import com.google.zxing.RGBLuminanceSource;
import com.google.zxing.common.HybridBinarizer;
import com.google.zxing.qrcode.QRCodeReader;
import com.lowagie.text.pdf.PdfReader;
import com.lowagie.text.pdf.PdfStamper;
import com.lowagie.text.pdf.parser.PdfTextExtractor;
import jakarta.persistence.EntityManager;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.OffsetDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.rendering.PDFRenderer;
import org.hibernate.Hibernate;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.AbstractMockHttpServletRequestBuilder;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.node.ObjectNode;

@SpringBootTest
@AutoConfigureMockMvc
class ProjectVersionIntegrationTest {

  private static final String PASSWORD = "senha@123";
  private static final String VERIFIER_EMAIL = "conferencia@ampere.com";
  private static final String ADMIN_EMAIL = "admin@ampere.com";
  private static final byte[] PDF = "%PDF-1.7\n%conteúdo".getBytes(StandardCharsets.UTF_8);

  /** Signed documents before a rotation; trusted only because the configuration names it. */
  private static final SigningCredentials RETIRED_KEY = SigningCredentials.selfSigned("CN=AMPERE");

  @DynamicPropertySource
  static void trustTheRetiredKey(DynamicPropertyRegistry registry) {
    registry.add("ampere.signing.trusted-fingerprints", RETIRED_KEY::certificateSha256);
  }

  @Autowired private MockMvc mockMvc;

  @Autowired private ObjectMapper objectMapper;

  @Autowired private PasswordEncoder passwordEncoder;

  @Autowired private UserRepository userRepository;

  @Autowired private StandardRepository standardRepository;

  @Autowired private NormativeTableRepository normativeTableRepository;

  @Autowired private ProjectRepository projectRepository;

  @Autowired private FindingRepository findingRepository;

  @Autowired private ConsumerUnitGroupRepository groupRepository;

  @Autowired private CalculationRepository calculationRepository;

  @Autowired private ProjectDocumentRepository documentRepository;

  @Autowired private ProjectEventRepository eventRepository;

  @Autowired private ProjectVersionRepository versionRepository;

  @Autowired private ProjectVersionDocumentRepository versionDocumentRepository;

  @Autowired private ApprovalMemorialRepository approvalMemorialRepository;

  @Autowired private NotificationRepository notificationRepository;

  @Autowired private ProjectVersionService versionService;

  @Autowired private EntityManager entityManager;

  @Autowired private PlatformTransactionManager transactionManager;

  @Autowired private IssuedDocumentRepository issuedDocumentRepository;

  @Autowired private PdfSignatureVerifier signatureVerifier;

  @Autowired private PdfSigner signer;

  private String token;

  private String verifierToken;

  private List<Standard> standards;

  private User owner;

  @AfterEach
  void wipe() {
    notificationRepository.deleteAll();
    approvalMemorialRepository.deleteAll();
    versionDocumentRepository.deleteAll();
    versionRepository.deleteAll();
    eventRepository.deleteAll();
    documentRepository.deleteAll();
    calculationRepository.deleteAll();
    findingRepository.deleteAll();
    groupRepository.deleteAll();
    projectRepository.deleteAll();
    normativeTableRepository.deleteAll();
    standardRepository.deleteAll();
    userRepository.deleteAll();
  }

  @BeforeEach
  void seed() throws Exception {
    wipe();

    standards =
        standardRepository.saveAll(
            List.of(new Standard("DIS-NOR-053", "REV 06"), new Standard("DIS-NOR-030", "REV 07")));
    normativeTableRepository.saveAll(
        NormativeTableSeed.all(
            standards.stream().collect(Collectors.toMap(Standard::getName, Function.identity()))));
    owner =
        userRepository.save(
            User.designer(
                "Usuário Teste",
                "user@ampere.com",
                passwordEncoder.encode(PASSWORD),
                "123456",
                "PE",
                null,
                null));
    token = token("user@ampere.com");
    userRepository.save(
        new User(
            "Conferência Teste",
            VERIFIER_EMAIL,
            passwordEncoder.encode(PASSWORD),
            UserRole.REVIEWER));
    userRepository.save(
        new User("Admin Teste", ADMIN_EMAIL, passwordEncoder.encode(PASSWORD), UserRole.ADMIN));
    verifierToken = token(VERIFIER_EMAIL);
  }

  @Test
  void aSubmissionRecordsTheVersionWithTheMemorialAndTheDocumentsSent() throws Exception {
    Project project = submittedProject("2026-4001");

    perform(get(versionsOf(project)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data", hasSize(1)))
        .andExpect(jsonPath("$.data[0].number").value(1))
        .andExpect(jsonPath("$.data[0].authorName").value("Usuário Teste"))
        .andExpect(jsonPath("$.data[0].submittedAt").isNotEmpty())
        .andExpect(jsonPath("$.data[0].changeSummary").value(nullValue()))
        .andExpect(jsonPath("$.data[0].demandKva").isNumber())
        .andExpect(jsonPath("$.data[0].documents", hasSize(3)))
        .andExpect(jsonPath("$.data[0].memorialSha256").value(hasLength(64)))
        .andExpect(jsonPath("$.data[0].verificationCode").isNotEmpty());
  }

  @Test
  void theRunInsideASubmissionIsNotRecordedAsACalculation() throws Exception {
    Project project = submittedProject("2026-4070");

    assertThat(eventRepository.findAllByProjectIdOrderByOccurredAtAscIdAsc(project.getId()))
        .extracting(ProjectEvent::getType)
        .containsOnlyOnce(ProjectEventType.CALCULATED);
  }

  @Test
  void theMemorialOfASubmittedProjectIsTheStoredPdfAndIsNeverRegenerated() throws Exception {
    Project project = submittedProject("2026-4002");

    byte[] first = bytes(perform(get(memorialOf(project))));
    byte[] second = bytes(perform(get(memorialOf(project))));
    byte[] ofVersion = bytes(perform(get(versionsOf(project) + "/1/memorial")));

    assertThat(second).isEqualTo(first);
    assertThat(ofVersion).isEqualTo(first);
    assertThat(sha256Of(project, 1)).isEqualTo(MemorialFingerprint.sha256(first));
  }

  @Test
  void aVersionKeepsItsMemorialAndDocumentsWhenTheProjectIsCorrectedAndResubmitted()
      throws Exception {
    Project project = submittedProject("2026-4003");
    byte[] versionOne = bytes(perform(get(memorialOf(project))));

    resubmit(project, "Quantidade de apartamentos corrigida.");

    assertThat(bytes(perform(get(versionsOf(project) + "/1/memorial")))).isEqualTo(versionOne);
    byte[] versionTwo = bytes(perform(get(versionsOf(project) + "/2/memorial")));
    assertThat(versionTwo).isNotEqualTo(versionOne);
    assertThat(bytes(perform(get(memorialOf(project))))).isEqualTo(versionTwo);
    perform(get(versionsOf(project)))
        .andExpect(jsonPath("$.data", hasSize(2)))
        .andExpect(jsonPath("$.data[1].number").value(2))
        .andExpect(
            jsonPath("$.data[1].changeSummary").value("Quantidade de apartamentos corrigida."))
        .andExpect(
            jsonPath("$.data[0].memorialSha256").value(MemorialFingerprint.sha256(versionOne)));
  }

  @Test
  void everyResubmissionKeepsTheRevisionsOfTheFirstSubmission() throws Exception {
    Project project = submittedProject("2026-4060");
    Calculation sent = latestCalculation(project);
    NormativeTableReplacement.replace(
        normativeTableRepository, NormativeTableCode.Q35_APARTMENT_DEMAND, "2");
    resubmit(project, "Primeira correção.");
    NormativeTableReplacement.replace(
        normativeTableRepository, NormativeTableCode.Q35_APARTMENT_DEMAND, "3");
    resubmit(project, "Segunda correção.");
    reject(project);

    String body =
        perform(post("/projects/" + project.getId() + "/calculations"))
            .andExpect(status().isCreated())
            .andReturn()
            .getResponse()
            .getContentAsString();

    OffsetDateTime firstSubmission =
        versionRepository
            .findByProjectIdAndNumber(project.getId(), 1)
            .orElseThrow()
            .getSubmittedAt();
    assertThat(
            OffsetDateTime.parse(
                objectMapper.readTree(body).at("/data/revisionsFixedAt").asString()))
        .isEqualTo(firstSubmission);
    assertThat(latestCalculation(project).getResidentialDemandFinal())
        .isEqualByComparingTo(sent.getResidentialDemandFinal());
    assertThat(textOf(bytes(perform(get(memorialOf(project))))))
        .contains(
            "primeiro envio do protocolo: "
                + BrazilianDateFormat.date(Timestamps.localDate(firstSubmission)));
  }

  @Test
  void aDraftShowsTheLiveStandardsWithoutAFixedDate() throws Exception {
    Project project = draft("2026-4062");
    publishRevision("DIS-NOR-053", "REV 08");

    perform(get("/projects/" + project.getId()))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.standards[0].name").value("DIS-NOR-053"))
        .andExpect(jsonPath("$.data.standards[0].revision").value("REV 08"))
        .andExpect(jsonPath("$.data.standards[1].name").value("DIS-NOR-030"))
        .andExpect(
            jsonPath("$.data.applicableStandards").value("DIS-NOR-053 REV 08 e DIS-NOR-030 REV 07"))
        .andExpect(jsonPath("$.data.standardsFixedAt").value(nullValue()));
  }

  @Test
  void aSubmittedProjectShowsTheStandardsItsRevisionsWereFixedWith() throws Exception {
    Project project = submittedProject("2026-4063");
    publishRevision("DIS-NOR-053", "REV 08");
    resubmit(project, "Correção após a nova revisão.");

    String body =
        perform(get("/projects/" + project.getId()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.standards", hasSize(2)))
            .andExpect(jsonPath("$.data.standards[0].name").value("DIS-NOR-053"))
            .andExpect(jsonPath("$.data.standards[0].revision").value("REV 06"))
            .andExpect(jsonPath("$.data.standards[1].revision").value("REV 07"))
            .andExpect(
                jsonPath("$.data.applicableStandards")
                    .value("DIS-NOR-053 REV 06 e DIS-NOR-030 REV 07"))
            .andReturn()
            .getResponse()
            .getContentAsString();

    assertThat(latestCalculation(project).getMainStandardRevision()).isEqualTo("REV 08");
    assertThat(
            OffsetDateTime.parse(
                objectMapper.readTree(body).at("/data/standardsFixedAt").asString()))
        .isAtSameInstantAs(
            versionRepository
                .findByProjectIdAndNumber(project.getId(), 1)
                .orElseThrow()
                .getSubmittedAt());
  }

  @Test
  void theMemorialOfAResubmissionPrintsTheStandardsTheFirstSubmissionFixed() throws Exception {
    Project project = submittedProject("2026-4064");
    publishRevision("DIS-NOR-053", "REV 08");
    resubmit(project, "Correção após a nova revisão.");
    assertThat(latestCalculation(project).getMainStandardRevision()).isEqualTo("REV 08");

    String memorial =
        textOf(bytes(perform(get("/projects/" + project.getId() + "/versions/2/memorial"))));
    // The consulted tables keep the revision the calculation recorded for each of them.
    String beforeTheTables = memorial.substring(0, memorial.indexOf("IDENTIFICAÇÃO NORMA ITEM"));

    assertThat(beforeTheTables)
        .contains("DIS-NOR-053 REV 06 e DIS-NOR-030 REV 07, Residencial")
        .contains("Revisões normativas fixadas na data do primeiro envio")
        .contains("Norma principalDIS-NOR-053 REV 06")
        .doesNotContain("REV 08");
  }

  @Test
  void aNewRevisionOutdatesAProjectAwaitingSubmissionAndTheSubmissionTakesIt() throws Exception {
    Project project = project("2026-4061", ProjectStatus.AWAITING_SUBMISSION);
    perform(post("/projects/" + project.getId() + "/calculations")).andExpect(status().isCreated());
    for (DocumentType type : DocumentType.values()) {
      upload(project, type).andExpect(status().isCreated());
    }
    NormativeTable replacement =
        NormativeTableReplacement.replace(
            normativeTableRepository, NormativeTableCode.Q35_APARTMENT_DEMAND, "2");

    perform(get("/projects/" + project.getId() + "/calculations/latest"))
        .andExpect(jsonPath("$.data.outdated").value(true))
        .andExpect(jsonPath("$.data.changedTables[0]").value("Quadro 35"));
    submit(project, null);

    assertThat(
            objectMapper
                .readTree(
                    versionRepository
                        .findByProjectIdAndNumber(project.getId(), 1)
                        .orElseThrow()
                        .getCalculation()
                        .getInputSnapshot())
                .at("/normativeTableIds/Q35_APARTMENT_DEMAND")
                .asLong())
        .isEqualTo(replacement.getId());
  }

  @Test
  void theMemorialOfAVersionShowsTheGroupsAsSentAfterACorrection() throws Exception {
    Project project = submittedProject("2026-4017");

    reject(project);
    ConsumerUnitGroup group = groupRepository.findAllByProjectIdOrderById(project.getId()).get(0);
    group.update(residentialSpec("Apartamento tipo Z", 40));
    groupRepository.save(group);
    resubmitAfterEditing(project, "Grupo renomeado.");

    String versionOne = textOf(bytes(perform(get(versionsOf(project) + "/1/memorial"))));
    assertThat(versionOne)
        .contains("Apartamento tipo A")
        .doesNotContain("Apartamento tipo Z")
        .containsIgnoringCase("protocolo 2026-4017")
        .containsIgnoringCase("versão 1");
    assertThat(textOf(bytes(perform(get(versionsOf(project) + "/2/memorial")))))
        .contains("Apartamento tipo Z")
        .containsIgnoringCase("versão 2");
  }

  @Test
  void aRecordedVersionIgnoresAnyAttemptToChangeIt() throws Exception {
    Project project = submittedProject("2026-4018");
    byte[] memorial = bytes(perform(get(memorialOf(project))));
    String sha256 = sha256Of(project, 1);
    Long id = versionRepository.findByProjectIdAndNumber(project.getId(), 1).orElseThrow().getId();

    new TransactionTemplate(transactionManager)
        .executeWithoutResult(
            status -> {
              ProjectVersion version = entityManager.find(ProjectVersion.class, id);
              setField(version, "memorialSha256", "0".repeat(64));
              setField(version, "changeSummary", "Alterado depois do envio.");
              setField(Hibernate.unproxy(version.getMemorial()), "data", PDF);
            });

    assertThat(sha256Of(project, 1)).isEqualTo(sha256);
    assertThat(bytes(perform(get(memorialOf(project))))).isEqualTo(memorial);
    perform(get(versionsOf(project)))
        .andExpect(jsonPath("$.data[0].changeSummary").value(nullValue()));
  }

  @Test
  void anApprovalWithReservationsIssuesAMemorialWithThemAndKeepsTheSubmittedOne() throws Exception {
    Project project = submittedProject("2026-4030");
    byte[] submitted = bytes(perform(get(memorialOf(project))));
    String submittedCode = codeOf(project, 1);
    String analyst = assignedAnalyst(project);

    review(post("/projects/" + project.getId() + "/review"), analyst).andExpect(status().isOk());
    review(
            post("/projects/" + project.getId() + "/findings")
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    """
                    {
                      "severity": "ADJUSTMENT",
                      "stage": "DOCUMENTS",
                      "documentType": "ART",
                      "description": "Atualizar a data da ART.",
                      "standardItem": "DIS-NOR-053, item 6.17"
                    }
                    """),
            analyst)
        .andExpect(status().isCreated());
    approve(project, analyst);

    assertThat(approvalMemorialRepository.findAll()).hasSize(1);
    byte[] approved = bytes(perform(get(memorialOf(project))));
    assertThat(textOf(approved))
        .contains("Ressalvas", "Atualizar a data da ART.", "Aprovado em ", "por Alice Analista");
    assertThat(textOf(submitted)).doesNotContain("Ressalvas");
    assertThat(bytes(perform(get(versionsOf(project) + "/1/memorial")))).isEqualTo(submitted);
    String approvedCode = approvalMemorialRepository.findAll().getFirst().getVerificationCode();
    assertThat(approvedCode).isNotEqualTo(submittedCode);
    assertThat(textOf(approved)).contains(approvedCode);
    verifying(get("/memorial-verifications/" + approvedCode))
        .andExpect(jsonPath("$.data.verified").value(true))
        .andExpect(jsonPath("$.data.version").value(1))
        .andExpect(jsonPath("$.data.approvedAt").isNotEmpty());
    verifyFile(approved)
        .andExpect(jsonPath("$.data.verified").value(true))
        .andExpect(jsonPath("$.data.documentType").value("APPROVAL_MEMORIAL"))
        .andExpect(jsonPath("$.data.signature").value("VALID"))
        .andExpect(jsonPath("$.data.approvedAt").isNotEmpty());
    verifyFile(submitted)
        .andExpect(jsonPath("$.data.verified").value(true))
        .andExpect(jsonPath("$.data.approvedAt").value(nullValue()));
  }

  @Test
  void theVersionListNamesTheApprovalMemorialAndServesItsPdf() throws Exception {
    Project project = submittedProject("2026-4032");
    String submittedCode = codeOf(project, 1);
    String analyst = assignedAnalyst(project);

    review(post("/projects/" + project.getId() + "/review"), analyst).andExpect(status().isOk());
    review(
            post("/projects/" + project.getId() + "/findings")
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    """
                    {
                      "severity": "ADJUSTMENT",
                      "stage": "DOCUMENTS",
                      "documentType": "ART",
                      "description": "Atualizar a data da ART.",
                      "standardItem": "DIS-NOR-053, item 6.17"
                    }
                    """),
            analyst)
        .andExpect(status().isCreated());
    approve(project, analyst);

    ApprovalMemorial approval = approvalMemorialRepository.findAll().getFirst();
    perform(get(versionsOf(project)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data[0].verificationCode").value(submittedCode))
        .andExpect(
            jsonPath("$.data[0].approvalMemorial.verificationCode")
                .value(approval.getVerificationCode()))
        .andExpect(
            jsonPath("$.data[0].approvalMemorial.memorialSha256")
                .value(approval.getMemorialSha256()))
        .andExpect(jsonPath("$.data[0].approvalMemorial.issuedAt").isNotEmpty());
    byte[] approved = bytes(perform(get(versionsOf(project) + "/1/approval-memorial")));
    assertThat(approved).isEqualTo(bytes(perform(get(memorialOf(project)))));
    assertThat(textOf(approved)).contains(approval.getVerificationCode());
  }

  @Test
  void aVersionWithoutApprovalWithReservationsHasNoApprovalMemorial() throws Exception {
    Project project = submittedProject("2026-4033");

    perform(get(versionsOf(project)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data[0].approvalMemorial").value(nullValue()));
    perform(get(versionsOf(project) + "/1/approval-memorial"))
        .andExpect(status().isNotFound())
        .andExpect(
            jsonPath("$.detail").value("Esta versão não tem memorial de aprovação com ressalvas."));
  }

  @Test
  void anApprovalWithoutReservationsKeepsTheSubmittedMemorialOnly() throws Exception {
    Project project = submittedProject("2026-4031");
    byte[] submitted = bytes(perform(get(memorialOf(project))));
    String analyst = assignedAnalyst(project);

    review(post("/projects/" + project.getId() + "/review"), analyst).andExpect(status().isOk());
    approve(project, analyst);

    assertThat(approvalMemorialRepository.findAll()).isEmpty();
    assertThat(bytes(perform(get(memorialOf(project))))).isEqualTo(submitted);
  }

  @Test
  void aVersionKeepsTheDocumentReplacedDuringTheCorrection() throws Exception {
    Project project = submittedProject("2026-4016");
    String art = versionsOf(project) + "/1/documents/ART/file";
    byte[] sent = bytes(perform(get(art)));

    reject(project);
    byte[] replacement = "%PDF-1.7\n%nova ART".getBytes(StandardCharsets.UTF_8);
    perform(
            multipart("/projects/" + project.getId() + "/documents")
                .file(
                    new MockMultipartFile(
                        "file", "nova-art.pdf", MediaType.APPLICATION_PDF_VALUE, replacement))
                .param("type", DocumentType.ART.name()))
        .andExpect(status().isCreated());
    resubmitAfterEditing(project, "Nova ART.");

    assertThat(bytes(perform(get(art)))).isEqualTo(sent).isEqualTo(PDF);
    assertThat(bytes(perform(get(versionsOf(project) + "/2/documents/ART/file"))))
        .isEqualTo(replacement);
    perform(get(versionsOf(project) + "/9/documents/ART/file")).andExpect(status().isNotFound());
    perform(get(versionsOf(project) + "/1/documents/XPTO/file")).andExpect(status().isBadRequest());
  }

  @Test
  void aDraftGetsAPreviewMarkedAsSuchAndWithoutVerificationCode() throws Exception {
    Project project = draft("2026-4004");
    perform(post("/projects/" + project.getId() + "/calculations")).andExpect(status().isCreated());

    String text = textOf(bytes(perform(get(memorialOf(project)))));

    assertThat(text).containsIgnoringCase("prévia").containsIgnoringCase("sem código");
    assertThat(text).doesNotContainPattern("(?i)código de verificação [0-9A-F]{4}-");
    assertThat(versionRepository.count()).isZero();
  }

  @Test
  void aProjectInCorrectionGetsAPreviewNotTheLastVersion() throws Exception {
    Project project = submittedProject("2026-4005");
    byte[] versionOne = bytes(perform(get(memorialOf(project))));
    reject(project);
    perform(post("/projects/" + project.getId() + "/calculations")).andExpect(status().isCreated());

    byte[] preview = bytes(perform(get(memorialOf(project))));

    assertThat(preview).isNotEqualTo(versionOne);
    assertThat(textOf(preview)).containsIgnoringCase("prévia");
  }

  @Test
  void theFooterCarriesProtocolVersionDateAndTheVerificationCode() throws Exception {
    Project project = submittedProject("2026-4006");
    byte[] memorial = bytes(perform(get(memorialOf(project))));
    String code = codeOf(project, 1);

    String text = textOf(memorial);

    assertThat(text)
        .containsIgnoringCase("protocolo 2026-4006")
        .containsIgnoringCase("versão 1")
        .contains(code);
    assertThat(text).doesNotContainIgnoringCase("prévia");
  }

  @Test
  void theMemorialMetadataNamesTitleDesignerProtocolVersionAndStandards() throws Exception {
    Project project = submittedProject("2026-4007");

    var info = new PdfReader(bytes(perform(get(memorialOf(project))))).getInfo();

    assertThat(info.get("Title")).isEqualTo("Memorial de Cálculo de Demanda 2026-4007");
    assertThat(info.get("Author")).isEqualTo("Usuário Teste");
    assertThat(info.get("Protocol")).isEqualTo("2026-4007");
    assertThat(info.get("Version")).isEqualTo("1");
    assertThat(info.get("Standards")).contains("DIS-NOR-053 REV 06").contains("DIS-NOR-030 REV 07");
  }

  @Test
  void theVerificationConfirmsTheCodeOfTheFooter() throws Exception {
    Project project = submittedProject("2026-4008");
    String code = codeOf(project, 1);

    verifying(get("/memorial-verifications/" + code))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.verified").value(true))
        .andExpect(jsonPath("$.data.protocol").value("2026-4008"))
        .andExpect(jsonPath("$.data.version").value(1))
        .andExpect(jsonPath("$.data.submittedAt").isNotEmpty());
    verifying(get("/memorial-verifications/" + code.toLowerCase().replace("-", "")))
        .andExpect(jsonPath("$.data.verified").value(true));
  }

  @Test
  void onlyTheAnalystAndTheAdminVerify() throws Exception {
    Project project = submittedProject("2026-4047");
    String path = "/memorial-verifications/" + codeOf(project, 1);

    mockMvc.perform(get(path)).andExpect(status().isUnauthorized());
    perform(get(path)).andExpect(status().isForbidden());
    mockMvc
        .perform(
            multipart("/memorial-verifications")
                .file(new MockMultipartFile("file", "memorial.pdf", "application/pdf", PDF)))
        .andExpect(status().isUnauthorized());
    mockMvc
        .perform(get(path).header("Authorization", "Bearer " + token(ADMIN_EMAIL)))
        .andExpect(jsonPath("$.data.verified").value(true));
  }

  @Test
  void theVerificationDoesNotConfirmAnUnknownCode() throws Exception {
    verifying(get("/memorial-verifications/0000-0000-0000-0000"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.verified").value(false))
        .andExpect(jsonPath("$.data.protocol").doesNotExist());
    verifying(get("/memorial-verifications/curto"))
        .andExpect(jsonPath("$.data.verified").value(false));
  }

  @Test
  void anIntactFileIsConfirmedAndAnAlteredFileIsNot() throws Exception {
    Project project = submittedProject("2026-4009");
    byte[] memorial = bytes(perform(get(memorialOf(project))));

    verifyFile(memorial)
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.verified").value(true))
        .andExpect(jsonPath("$.data.protocol").value("2026-4009"))
        .andExpect(jsonPath("$.data.version").value(1))
        .andExpect(jsonPath("$.data.submittedAt").isNotEmpty());

    byte[] altered = memorial.clone();
    altered[altered.length / 2] ^= 0x01;
    verifyFile(altered)
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.verified").value(false))
        .andExpect(jsonPath("$.data.protocol").doesNotExist());

    byte[] appended = Arrays.copyOf(memorial, memorial.length + 1);
    verifyFile(appended).andExpect(jsonPath("$.data.verified").value(false));
  }

  @Test
  void theIssuedMemorialIsSignedByAmpereAndRegisteredWithTheHashOfTheSignedFile() throws Exception {
    Project project = submittedProject("2026-4041");
    byte[] memorial = bytes(perform(get(memorialOf(project))));

    PdfSignatureVerifier.Inspection inspection = signatureVerifier.inspect(memorial);
    assertThat(inspection.outcome()).isEqualTo(PdfSignatureVerifier.Outcome.INTACT);
    assertThat(inspection.signerSha256()).isEqualTo(signer.certificateSha256());
    assertThat(sha256Of(project, 1)).isEqualTo(MemorialFingerprint.sha256(memorial));

    IssuedDocument registered =
        issuedDocumentRepository.findBySha256(MemorialFingerprint.sha256(memorial)).orElseThrow();
    assertThat(registered.getType()).isEqualTo(IssuedDocumentType.SUBMISSION_MEMORIAL);
    assertThat(registered.getVerificationCode()).isEqualTo(codeOf(project, 1));
    assertThat(registered.getSignerCertificateSha256()).isEqualTo(signer.certificateSha256());

    verifyFile(memorial)
        .andExpect(jsonPath("$.data.verified").value(true))
        .andExpect(jsonPath("$.data.documentType").value("SUBMISSION_MEMORIAL"))
        .andExpect(jsonPath("$.data.signature").value("VALID"))
        .andExpect(jsonPath("$.data.issuedAt").isNotEmpty());
    verifying(get("/memorial-verifications/" + codeOf(project, 1)))
        .andExpect(jsonPath("$.data.documentType").value("SUBMISSION_MEMORIAL"))
        .andExpect(jsonPath("$.data.signature").value(nullValue()));
  }

  @Test
  void aMemorialChangedAfterTheSignatureIsRefused() throws Exception {
    Project project = submittedProject("2026-4042");
    byte[] memorial = bytes(perform(get(memorialOf(project))));

    // A reader that saves an incremental update keeps the signature, which no longer covers it.
    PdfReader reader = new PdfReader(memorial);
    ByteArrayOutputStream updated = new ByteArrayOutputStream();
    PdfStamper stamper = new PdfStamper(reader, updated, '\0', true);
    stamper.setInfoDictionary(Map.of("Subject", "Alterado"));
    stamper.close();
    verifyFile(updated.toByteArray())
        .andExpect(jsonPath("$.data.verified").value(false))
        .andExpect(jsonPath("$.data.signature").value("INVALID"))
        .andExpect(jsonPath("$.data.protocol").doesNotExist());

    String text = new String(memorial, StandardCharsets.ISO_8859_1);
    byte[] tampered = memorial.clone();
    tampered[text.indexOf("/Protocol") + 1] = 'X';
    verifyFile(tampered)
        .andExpect(jsonPath("$.data.verified").value(false))
        .andExpect(jsonPath("$.data.signature").value("INVALID"));
  }

  @Test
  void aRegisteredPdfSignedWithAnotherCertificateIsRefused() throws Exception {
    Project project = draft("2026-4043");
    byte[] forged =
        new PdfSigner(SigningCredentials.selfSigned("CN=AMPERE"))
            .sign(preview(project), Timestamps.now(), "Memorial do envio");
    // A row forged in the database still needs the AMPERE signature on the file.
    register(project, forged, signer.certificateSha256());

    verifyFile(forged)
        .andExpect(jsonPath("$.data.verified").value(false))
        .andExpect(jsonPath("$.data.signature").value("UNTRUSTED"));
  }

  @Test
  void aMemorialSignedWithARetiredCertificateOfTheConfigurationStillVerifies() throws Exception {
    Project project = draft("2026-4048");
    byte[] signed =
        new PdfSigner(RETIRED_KEY).sign(preview(project), Timestamps.now(), "Memorial do envio");
    register(project, signed, RETIRED_KEY.certificateSha256());

    verifyFile(signed)
        .andExpect(jsonPath("$.data.verified").value(true))
        .andExpect(jsonPath("$.data.signature").value("VALID"));
  }

  @Test
  void aRowNamingACertificateOutOfTheConfigurationIsRefused() throws Exception {
    Project project = draft("2026-4049");
    SigningCredentials unknownKey = SigningCredentials.selfSigned("CN=AMPERE");
    byte[] signed =
        new PdfSigner(unknownKey).sign(preview(project), Timestamps.now(), "Memorial do envio");
    // The row would have made the certificate trusted when trust came from the database.
    register(project, signed, unknownKey.certificateSha256());

    verifyFile(signed)
        .andExpect(jsonPath("$.data.verified").value(false))
        .andExpect(jsonPath("$.data.signature").value("UNTRUSTED"));
  }

  @Test
  void aForgedRowForAnUnsignedPdfIsRefused() throws Exception {
    Project project = draft("2026-4050");
    byte[] unsigned = preview(project);
    register(project, unsigned, null);

    verifyFile(unsigned)
        .andExpect(jsonPath("$.data.verified").value(false))
        .andExpect(jsonPath("$.data.signature").value("ABSENT"));
  }

  @Test
  void theFileVerificationIsLimitedPerUserNotPerAddress() throws Exception {
    for (int sent = 0; sent < 20; sent++) {
      verifyFile(PDF).andExpect(status().isOk());
    }

    verifyFile(PDF)
        .andExpect(status().isTooManyRequests())
        .andExpect(jsonPath("$.detail").value(containsString("Muitas verificações")));
    mockMvc
        .perform(
            multipart("/memorial-verifications")
                .file(new MockMultipartFile("file", "memorial.pdf", "application/pdf", PDF))
                .header("Authorization", "Bearer " + token(ADMIN_EMAIL)))
        .andExpect(status().isOk());
  }

  @Test
  void aCompressionBombIsAnsweredWithoutInflatingIt() throws Exception {
    verifyFile(FlateBomb.pdf(256))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.verified").value(false))
        .andExpect(jsonPath("$.data.signature").value("ABSENT"));
  }

  @Test
  void aMemorialIssuedBeforeTheSignatureStillVerifiesByItsHash() throws Exception {
    Project project = submittedProject("2026-4044");
    Project legacyDraft = draft("2026-4045");
    perform(post("/projects/" + legacyDraft.getId() + "/calculations"))
        .andExpect(status().isCreated());
    byte[] unsigned = bytes(perform(get(memorialOf(legacyDraft))));
    String sha256 = MemorialFingerprint.sha256(unsigned);
    String code = MemorialFingerprint.verificationCode(sha256);
    new TransactionTemplate(transactionManager)
        .executeWithoutResult(
            status ->
                versionRepository.save(
                    new ProjectVersion(
                        projectRepository.getReferenceById(project.getId()),
                        2,
                        Timestamps.now(),
                        null,
                        null,
                        calculationRepository.getReferenceById(latestCalculation(project).getId()),
                        new ProjectVersionMemorial("antigo.pdf", unsigned),
                        sha256,
                        code)));

    verifyFile(unsigned)
        .andExpect(jsonPath("$.data.verified").value(true))
        .andExpect(jsonPath("$.data.documentType").value("SUBMISSION_MEMORIAL"))
        .andExpect(jsonPath("$.data.version").value(2))
        .andExpect(jsonPath("$.data.signature").value("ABSENT"));
    verifying(get("/memorial-verifications/" + code))
        .andExpect(jsonPath("$.data.verified").value(true));
  }

  @Test
  void theFooterQrCodeOpensTheVerificationPageOfTheCode() throws Exception {
    Project project = submittedProject("2026-4046");
    byte[] memorial = bytes(perform(get(memorialOf(project))));

    assertThat(qrCodeOf(memorial))
        .isEqualTo("https://ampere.test/verificar-autenticidade?codigo=" + codeOf(project, 1));
    assertThat(textOf(memorial))
        .contains(
            "ASSINADO DIGITALMENTE. CONFERÊNCIA INTERNA EM ampere.test/verificar-autenticidade");
  }

  @Test
  void theSpreadsheetOfASubmittedProjectNamesItsVersionAndVerifies() throws Exception {
    Project project = submittedProject("2026-4047");
    byte[] spreadsheet = bytes(perform(get("/projects/" + project.getId() + "/calculation.xlsx")));

    verifyFile(spreadsheet)
        .andExpect(jsonPath("$.data.verified").value(true))
        .andExpect(jsonPath("$.data.documentType").value("CALCULATION_SPREADSHEET"))
        .andExpect(jsonPath("$.data.protocol").value("2026-4047"))
        .andExpect(jsonPath("$.data.version").value(1))
        .andExpect(jsonPath("$.data.signature").value(nullValue()));
  }

  @Test
  void aRegeneratedMemorialDoesNotVerifyEvenWithTheSameData() throws Exception {
    Project project = draft("2026-4010");
    perform(post("/projects/" + project.getId() + "/calculations")).andExpect(status().isCreated());
    byte[] preview = bytes(perform(get(memorialOf(project))));

    verifyFile(preview).andExpect(jsonPath("$.data.verified").value(false));
  }

  @Test
  void theVerificationRefusesAFileThatIsNotAPdf() throws Exception {
    verifying(
            multipart("/memorial-verifications")
                .file(
                    new MockMultipartFile(
                        "file", "x.pdf", MediaType.APPLICATION_PDF_VALUE, "texto".getBytes())))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.detail").value("Envie o memorial em PDF ou a planilha em XLSX."));
  }

  @Test
  void theProjectComesOnlyToWhoeverCanOpenIt() throws Exception {
    Project project = submittedProject("2026-4048");
    String code = codeOf(project, 1);
    String path = "/memorial-verifications/" + code;

    verifying(get(path))
        .andExpect(jsonPath("$.data.verified").value(true))
        .andExpect(jsonPath("$.data.verificationCode").value(code))
        .andExpect(jsonPath("$.data.project").value(nullValue()));
    mockMvc
        .perform(get(path).header("Authorization", "Bearer " + token(ADMIN_EMAIL)))
        .andExpect(jsonPath("$.data.project.id").value(String.valueOf(project.getId())))
        .andExpect(jsonPath("$.data.project.owner").value("Usuário Teste"))
        .andExpect(jsonPath("$.data.project.status").value("UNDER_REVIEW"));
    mockMvc
        .perform(get(path).header("Authorization", "Bearer " + assignedAnalyst(project)))
        .andExpect(jsonPath("$.data.project.id").value(String.valueOf(project.getId())));
  }

  @Test
  void theVerificationRouteAnswersMethodNotAllowed() throws Exception {
    verifying(delete("/memorial-verifications/0000-0000-0000-0000"))
        .andExpect(status().isMethodNotAllowed());
    verifying(put("/memorial-verifications/0000-0000-0000-0000"))
        .andExpect(status().isMethodNotAllowed());
    verifying(get("/memorial-verifications")).andExpect(status().isMethodNotAllowed());
  }

  @Test
  void theVerificationAsksForMultipartWhenTheFileComesInAnotherFormat() throws Exception {
    verifying(post("/memorial-verifications").contentType(MediaType.APPLICATION_JSON).content("{}"))
        .andExpect(status().isUnsupportedMediaType())
        .andExpect(jsonPath("$.detail").value("Envie o arquivo como multipart/form-data."));
  }

  @Test
  void aRouteAnswersMethodNotAllowedForAMethodItDoesNotServe() throws Exception {
    Project project = draft("2026-4019");
    Long group = groupRepository.findAllByProjectIdOrderById(project.getId()).get(0).getId();

    perform(get("/projects/" + project.getId() + "/consumer-unit-groups/" + group))
        .andExpect(status().isMethodNotAllowed())
        .andExpect(jsonPath("$.detail").value("Esta rota não aceita o método GET."));
  }

  @Test
  void theComparisonListsIncludedRemovedAndChangedGroupsAndTheDemandOfEachVersion()
      throws Exception {
    Project project = draft("2026-4011");
    ConsumerUnitGroup removed =
        groupRepository.save(residentialGroup(project, "Apartamento tipo C", 8));
    ConsumerUnitGroup kept = groupRepository.findAllByProjectIdOrderById(project.getId()).get(0);
    submitCalculated(project);

    reject(project);
    groupRepository.delete(removed);
    kept.update(residentialSpec("Apartamento tipo A", 30));
    groupRepository.save(kept);
    groupRepository.save(residentialGroup(project, "Apartamento tipo B", 6));
    resubmitAfterEditing(project, "Grupos revisados.");

    perform(get(versionsOf(project) + "/compare?from=1&to=2"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.from.number").value(1))
        .andExpect(jsonPath("$.data.to.number").value(2))
        .andExpect(jsonPath("$.data.from.demandKva").isNumber())
        .andExpect(jsonPath("$.data.to.demandKva").isNumber())
        .andExpect(jsonPath("$.data.demandDifferenceKva").isNumber())
        .andExpect(jsonPath("$.data.included", hasSize(1)))
        .andExpect(jsonPath("$.data.included[0].id").isString())
        .andExpect(jsonPath("$.data.included[0].name").value("Apartamento tipo B"))
        .andExpect(jsonPath("$.data.removed", hasSize(1)))
        .andExpect(jsonPath("$.data.removed[0].name").value("Apartamento tipo C"))
        .andExpect(jsonPath("$.data.changed", hasSize(1)))
        .andExpect(jsonPath("$.data.changed[0].name").value("Apartamento tipo A"))
        .andExpect(jsonPath("$.data.changed[0].fields[0].field").value("quantity"))
        .andExpect(jsonPath("$.data.changed[0].fields[0].label").value("Quantidade de unidades"))
        .andExpect(jsonPath("$.data.changed[0].fields[0].from").value("24"))
        .andExpect(jsonPath("$.data.changed[0].fields[0].to").value("30"));

    perform(get(versionsOf(project) + "/compare?from=1&to=1"))
        .andExpect(jsonPath("$.data.included", hasSize(0)))
        .andExpect(jsonPath("$.data.removed", hasSize(0)))
        .andExpect(jsonPath("$.data.changed", hasSize(0)));
    perform(get(versionsOf(project) + "/compare?from=2&to=1")).andExpect(status().isBadRequest());
    perform(get(versionsOf(project) + "/compare?from=1&to=9")).andExpect(status().isNotFound());
    perform(get(versionsOf(project) + "/9/memorial")).andExpect(status().isNotFound());
  }

  @Test
  void theComparisonOpensTheLoadItemsFieldByField() throws Exception {
    Project project = draft("2026-4015");
    ConsumerUnitGroup load =
        groupRepository.save(GroupKind.LOAD.create(project, loadSpec(1, new BigDecimal("12.00"))));
    submitCalculated(project);

    reject(project);
    load.update(loadSpec(2, new BigDecimal("12")));
    groupRepository.save(load);
    resubmitAfterEditing(project, "Mais um motor.");

    perform(get(versionsOf(project) + "/compare?from=1&to=2"))
        .andExpect(jsonPath("$.data.changed", hasSize(1)))
        .andExpect(jsonPath("$.data.changed[0].fields", hasSize(1)))
        .andExpect(
            jsonPath("$.data.changed[0].fields[0].field").value("items[MOTORS:Elevador].quantity"))
        .andExpect(jsonPath("$.data.changed[0].fields[0].label").value("Elevador, quantidade"))
        .andExpect(jsonPath("$.data.changed[0].fields[0].from").value("1"))
        .andExpect(jsonPath("$.data.changed[0].fields[0].to").value("2"));
  }

  @Test
  void theComparisonKeepsTheRawValueBesideItsLabel() throws Exception {
    Project project = draft("2026-4021");
    ConsumerUnitGroup load =
        groupRepository.save(GroupKind.LOAD.create(project, loadSpec(motor("Elevador"))));
    submitCalculated(project);

    reject(project);
    load.update(
        loadSpec(
            new LoadItem(
                LoadCategory.MOTORS,
                "Elevador",
                1,
                new BigDecimal("9"),
                PowerUnit.KW,
                null,
                true)));
    groupRepository.save(load);
    resubmitAfterEditing(project, "Motor trocado.");

    perform(get(versionsOf(project) + "/compare?from=1&to=2"))
        .andExpect(
            jsonPath("$.data.changed[0].fields[?(@.label == 'Elevador, unidade de potência')].from")
                .value("CV"))
        .andExpect(
            jsonPath(
                    "$.data.changed[0].fields[?(@.label == 'Elevador, unidade de potência')].toLabel")
                .value("kW"))
        .andExpect(
            jsonPath(
                    "$.data.changed[0].fields[?(@.label == 'Elevador, partida simultânea')].fromLabel")
                .value("Não"))
        .andExpect(
            jsonPath(
                    "$.data.changed[0].fields[?(@.label == 'Elevador, partida simultânea')].toLabel")
                .value("Sim"));
  }

  @Test
  void theComparisonNamesTheTableANewVersionStartsUsing() throws Exception {
    Project project = draft("2026-4022");
    ConsumerUnitGroup load =
        groupRepository.save(GroupKind.LOAD.create(project, loadSpec(motor("Elevador"))));
    submitCalculated(project);

    reject(project);
    load.update(
        loadSpec(
            motor("Elevador"),
            new LoadItem(
                LoadCategory.AIR_CONDITIONING,
                "Condicionador da portaria",
                1,
                new BigDecimal("14000"),
                PowerUnit.BTU_H,
                null,
                null)));
    groupRepository.save(load);
    resubmitAfterEditing(project, "Condicionador incluído.");

    String tabela11 = "$.data.building[?(@.field == 'normativeTableIds.T11_AIR_CONDITIONERS')]";
    perform(get(versionsOf(project) + "/compare?from=1&to=2"))
        .andExpect(status().isOk())
        .andExpect(
            jsonPath(tabela11 + ".label").value("Tabela 11 da DIS-NOR-030, Condicionadores de ar"))
        .andExpect(jsonPath(tabela11 + ".fromLabel").value(contains(nullValue())))
        .andExpect(jsonPath(tabela11 + ".toLabel").value("Aplicada"));
  }

  @Test
  void aFieldAbsentFromAnOlderVersionIsNotAChange() throws Exception {
    Project project = draft("2026-4023");
    submitCalculated(project);
    Long calculationId =
        versionRepository
            .findByProjectIdAndNumber(project.getId(), 1)
            .orElseThrow()
            .getCalculation()
            .getId();
    new TransactionTemplate(transactionManager)
        .executeWithoutResult(
            status -> {
              Calculation calculation = calculationRepository.findById(calculationId).orElseThrow();
              ObjectNode snapshot =
                  (ObjectNode) objectMapper.readTree(calculation.getInputSnapshot());
              snapshot
                  .path("groups")
                  .forEach(group -> ((ObjectNode) group.path("spec")).remove("rooms"));
              entityManager
                  .createNativeQuery(
                      "UPDATE calculation SET input_snapshot = :snapshot WHERE id = :id")
                  .setParameter("snapshot", objectMapper.writeValueAsString(snapshot))
                  .setParameter("id", calculationId)
                  .executeUpdate();
            });

    resubmit(project, "Sem alteração nos grupos.");

    perform(get(versionsOf(project) + "/compare?from=1&to=2"))
        .andExpect(jsonPath("$.data.changed", hasSize(0)));
  }

  @Test
  void removingALoadItemDoesNotMarkTheItemsAfterIt() throws Exception {
    Project project = draft("2026-4020");
    ConsumerUnitGroup load =
        groupRepository.save(
            GroupKind.LOAD.create(
                project, loadSpec(motor("Elevador"), motor("Bomba"), motor("Portão"))));
    submitCalculated(project);

    reject(project);
    load.update(loadSpec(motor("Elevador"), motor("Portão")));
    groupRepository.save(load);
    resubmitAfterEditing(project, "Bomba retirada.");

    perform(get(versionsOf(project) + "/compare?from=1&to=2"))
        .andExpect(jsonPath("$.data.changed", hasSize(1)))
        .andExpect(
            jsonPath("$.data.changed[0].fields[*].field", everyItem(containsString("Bomba"))))
        .andExpect(jsonPath("$.data.changed[0].fields[0].label").value("Bomba, categoria"));
  }

  @Test
  void aProjectSubmittedBeforeTheVersionsExistedGetsOneFromTheBackfill() throws Exception {
    Project project = draft("2026-4013");
    perform(post("/projects/" + project.getId() + "/calculations")).andExpect(status().isCreated());
    Project stored = projectRepository.findById(project.getId()).orElseThrow();
    stored.submit(Timestamps.now());
    projectRepository.save(stored);
    assertThat(versionService.projectsMissingVersion()).containsExactly(project.getId());

    versionService.backfill(project.getId());

    assertThat(versionService.projectsMissingVersion()).isEmpty();
    String text = textOf(bytes(perform(get(memorialOf(project)))));
    assertThat(text).containsIgnoringCase("versão 1").doesNotContainIgnoringCase("prévia");
  }

  @Test
  void theBackfillSkipsAProjectEditedAfterItsRejection() throws Exception {
    Project project = draft("2026-4014");
    Project stored = projectRepository.findById(project.getId()).orElseThrow();
    stored.submit(Timestamps.now());
    stored.reject(Timestamps.now());
    projectRepository.save(stored);

    assertThat(versionService.projectsMissingVersion()).isEmpty();
  }

  @Test
  void theVersionsAreNotVisibleToAnotherDesigner() throws Exception {
    Project project = submittedProject("2026-4012");
    userRepository.save(
        User.designer(
            "Outra Pessoa",
            "outra@ampere.com",
            passwordEncoder.encode(PASSWORD),
            "654321",
            "PE",
            null,
            null));
    String other = token("outra@ampere.com");

    mockMvc
        .perform(get(versionsOf(project)).header("Authorization", "Bearer " + other))
        .andExpect(status().isNotFound());
    mockMvc
        .perform(
            get(versionsOf(project) + "/1/memorial").header("Authorization", "Bearer " + other))
        .andExpect(status().isNotFound());
    mockMvc
        .perform(
            get(versionsOf(project) + "/1/documents/ART/file")
                .header("Authorization", "Bearer " + other))
        .andExpect(status().isNotFound());
  }

  private void publishRevision(String name, String revision) {
    Standard standard =
        standards.stream().filter(each -> each.getName().equals(name)).findFirst().orElseThrow();
    setField(standard, "revision", revision);
    standardRepository.save(standard);
  }

  private Calculation latestCalculation(Project project) {
    return calculationRepository.findFirstByProjectIdOrderByIdDesc(project.getId()).orElseThrow();
  }

  private Project submittedProject(String protocol) throws Exception {
    Project project = draft(protocol);
    submitCalculated(project);

    return project;
  }

  private void submitCalculated(Project project) throws Exception {
    perform(post("/projects/" + project.getId() + "/calculations")).andExpect(status().isCreated());
    for (DocumentType type : DocumentType.values()) {
      upload(project, type).andExpect(status().isCreated());
    }
    submit(project, null);
  }

  private void submit(Project project, String changeSummary) throws Exception {
    var request = post("/projects/" + project.getId() + "/submission");
    if (changeSummary != null) {
      request
          .contentType(MediaType.APPLICATION_JSON)
          .content("{\"changeSummary\":\"" + changeSummary + "\"}");
    }
    perform(request).andExpect(status().isOk());
  }

  /** Signs in an analyst assigned to the project and returns the token. */
  private String assignedAnalyst(Project project) throws Exception {
    User analyst =
        userRepository.save(
            new User(
                "Alice Analista",
                "alice@ampere.com",
                passwordEncoder.encode(PASSWORD),
                UserRole.REVIEWER));
    Project stored = projectRepository.findById(project.getId()).orElseThrow();
    stored.assignReviewer(analyst);
    projectRepository.save(stored);

    return token("alice@ampere.com");
  }

  private void approve(Project project, String analyst) throws Exception {
    review(
            post("/projects/" + project.getId() + "/decision")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"decision\":\"APPROVE\",\"opinion\":\"Projeto em conformidade.\"}"),
            analyst)
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.data.status").value("APPROVED"));
  }

  private ResultActions review(AbstractMockHttpServletRequestBuilder<?> request, String analyst)
      throws Exception {
    return mockMvc.perform(request.header("Authorization", "Bearer " + analyst));
  }

  private void reject(Project project) {
    Project stored = projectRepository.findById(project.getId()).orElseThrow();
    stored.reject(Timestamps.now());
    projectRepository.save(stored);
  }

  private void resubmit(Project project, String changeSummary) throws Exception {
    reject(project);
    resubmitAfterEditing(project, changeSummary);
  }

  private void resubmitAfterEditing(Project project, String changeSummary) throws Exception {
    perform(post("/projects/" + project.getId() + "/calculations")).andExpect(status().isCreated());
    submit(project, changeSummary);
  }

  private Project draft(String protocol) {
    return project(protocol, ProjectStatus.DRAFT);
  }

  private Project project(String protocol, ProjectStatus status) {
    Project project =
        projectRepository.save(
            new Project(
                "Residencial Monte Verde",
                "Rodovia BR-101, km 8",
                "Cabo de Santo Agostinho",
                protocol,
                status,
                new ResidentialMultifamily(
                    12,
                    SupplyVoltage.V380_220,
                    ConnectionType.THREE_PHASE,
                    EntranceStandard.COLLECTIVE),
                standards,
                owner));
    groupRepository.save(residentialGroup(project, "Apartamento tipo A", 24));
    return project;
  }

  private static ConsumerUnitGroup residentialGroup(Project project, String name, int quantity) {
    return GroupKind.RESIDENTIAL.create(project, residentialSpec(name, quantity));
  }

  private static GroupSpec residentialSpec(String name, int quantity) {
    return new GroupSpec(
        name,
        quantity,
        new BigDecimal("68"),
        2,
        new BigDecimal("6.5"),
        false,
        ConnectionType.SINGLE_PHASE,
        null,
        null,
        null,
        null,
        null,
        null);
  }

  private static LoadItem motor(String description) {
    return new LoadItem(
        LoadCategory.MOTORS, description, 1, new BigDecimal("12.00"), PowerUnit.CV, null, false);
  }

  private static GroupSpec loadSpec(int motors, BigDecimal power) {
    return loadSpec(
        new LoadItem(LoadCategory.MOTORS, "Elevador", motors, power, PowerUnit.CV, null, false));
  }

  private static GroupSpec loadSpec(LoadItem... items) {
    return new GroupSpec(
        "Área comum",
        1,
        null,
        null,
        null,
        null,
        null,
        LoadUsage.COMMON_AREA,
        List.of(items),
        null,
        null,
        null,
        null);
  }

  private ResultActions upload(Project project, DocumentType type) throws Exception {
    return perform(
        multipart("/projects/" + project.getId() + "/documents")
            .file(
                new MockMultipartFile(
                    "file", type.name() + ".pdf", MediaType.APPLICATION_PDF_VALUE, PDF))
            .param("type", type.name()));
  }

  private ResultActions verifying(AbstractMockHttpServletRequestBuilder<?> request)
      throws Exception {
    return mockMvc.perform(request.header("Authorization", "Bearer " + verifierToken));
  }

  private ResultActions verifyFile(byte[] content) throws Exception {
    return verifying(
        multipart("/memorial-verifications")
            .file(new MockMultipartFile("file", "memorial.pdf", "application/pdf", content)));
  }

  private ResultActions perform(AbstractMockHttpServletRequestBuilder<?> request) throws Exception {
    return mockMvc.perform(request.header("Authorization", "Bearer " + token));
  }

  private static byte[] bytes(ResultActions result) throws Exception {
    return result.andExpect(status().isOk()).andReturn().getResponse().getContentAsByteArray();
  }

  private byte[] preview(Project project) throws Exception {
    perform(post("/projects/" + project.getId() + "/calculations")).andExpect(status().isCreated());

    return bytes(perform(get(memorialOf(project))));
  }

  private void register(Project project, byte[] pdf, String signerCertificateSha256) {
    new TransactionTemplate(transactionManager)
        .executeWithoutResult(
            status ->
                issuedDocumentRepository.save(
                    new IssuedDocument(
                        IssuedDocumentType.SUBMISSION_MEMORIAL,
                        projectRepository.getReferenceById(project.getId()),
                        null,
                        MemorialFingerprint.sha256(pdf),
                        MemorialFingerprint.randomCode(),
                        Timestamps.now(),
                        null,
                        signerCertificateSha256)));
  }

  /** Renders the first page and reads the QR code in its bottom right corner. */
  private static String qrCodeOf(byte[] pdf) throws Exception {
    try (PDDocument document = Loader.loadPDF(pdf)) {
      BufferedImage page = new PDFRenderer(document).renderImageWithDPI(0, 200);
      BufferedImage corner =
          page.getSubimage(
              page.getWidth() * 3 / 4,
              page.getHeight() * 7 / 8,
              page.getWidth() / 4,
              page.getHeight() / 8);
      int[] pixels =
          corner.getRGB(0, 0, corner.getWidth(), corner.getHeight(), null, 0, corner.getWidth());
      BinaryBitmap bitmap =
          new BinaryBitmap(
              new HybridBinarizer(
                  new RGBLuminanceSource(corner.getWidth(), corner.getHeight(), pixels)));

      return new QRCodeReader().decode(bitmap, Map.of(DecodeHintType.TRY_HARDER, true)).getText();
    }
  }

  private static String textOf(byte[] pdf) throws Exception {
    PdfTextExtractor extractor = new PdfTextExtractor(new PdfReader(pdf));
    StringBuilder text = new StringBuilder();
    for (int page = 1; page <= new PdfReader(pdf).getNumberOfPages(); page++) {
      text.append(extractor.getTextFromPage(page)).append('\n');
    }

    return text.toString();
  }

  private String codeOf(Project project, int number) {
    return versionRepository
        .findByProjectIdAndNumber(project.getId(), number)
        .orElseThrow()
        .getVerificationCode();
  }

  private String sha256Of(Project project, int number) {
    return versionRepository
        .findByProjectIdAndNumber(project.getId(), number)
        .orElseThrow()
        .getMemorialSha256();
  }

  private static String versionsOf(Project project) {
    return "/projects/" + project.getId() + "/versions";
  }

  private static String memorialOf(Project project) {
    return "/projects/" + project.getId() + "/memorial";
  }

  private String token(String email) throws Exception {
    String body =
        mockMvc
            .perform(
                post("/auth/login")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("{\"email\":\"" + email + "\",\"password\":\"" + PASSWORD + "\"}"))
            .andReturn()
            .getResponse()
            .getContentAsString();
    JsonNode data = objectMapper.readTree(body).path("data");

    return data.path("token").asString();
  }
}
