package br.com.ampere.dto;

import br.com.ampere.domain.IssuedDocumentType;
import br.com.ampere.domain.ProjectStatus;
import br.com.ampere.domain.ProjectVersion;
import br.com.ampere.domain.SignatureStatus;
import br.com.ampere.service.MemorialVerificationService;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.OffsetDateTime;

public record MemorialVerificationResponse(
    boolean verified,
    @Schema(description = "Tipo do documento; nulo quando não confere")
        IssuedDocumentType documentType,
    String protocol,
    @Schema(description = "Número da versão; nulo na planilha de um cálculo ainda não enviado")
        Integer version,
    OffsetDateTime submittedAt,
    @Schema(description = "Data da aprovação com ressalvas; nula nos demais documentos")
        OffsetDateTime approvedAt,
    @Schema(description = "Data em que o documento foi emitido") OffsetDateTime issuedAt,
    @Schema(
            description =
                "Assinatura do PDF enviado: VALID (íntegra, do AMPERE), INVALID (alterada),"
                    + " UNTRUSTED (de outro certificado) ou ABSENT (memorial anterior à"
                    + " assinatura). Nula na verificação por código e na planilha")
        SignatureStatus signature,
    @Schema(description = "Código de verificação do documento registrado; nulo quando não confere")
        String verificationCode,
    @Schema(
            description =
                "Projeto do documento; nulo quando não confere ou quando o analista não está"
                    + " atribuído a ele")
        ProjectResponse project) {

  @Schema(description = "Projeto do documento verificado")
  public record ProjectResponse(
      @Schema(description = "Identificador do projeto") String id,
      @Schema(description = "Nome do projeto") String name,
      @Schema(description = "Nome do projetista dono do projeto") String owner,
      @Schema(description = "Município da obra; nulo quando não informado") String municipality,
      @Schema(description = "Situação atual do projeto") ProjectStatus status) {

    public static ProjectResponse from(MemorialVerificationService.ProjectInfo project) {
      return project == null
          ? null
          : new ProjectResponse(
              String.valueOf(project.id()),
              project.name(),
              project.owner(),
              project.municipality(),
              project.status());
    }
  }

  public static MemorialVerificationResponse of(MemorialVerificationService.Result result) {
    MemorialVerificationService.Verified verified = result.verified();
    if (verified == null) {
      return new MemorialVerificationResponse(
          false, null, null, null, null, null, null, result.signature(), null, null);
    }
    ProjectVersion version = verified.version();

    return new MemorialVerificationResponse(
        true,
        verified.type(),
        verified.project().getProtocol(),
        version == null ? null : version.getNumber(),
        version == null ? null : version.getSubmittedAt(),
        verified.approvedAt(),
        verified.issuedAt(),
        result.signature(),
        verified.code(),
        ProjectResponse.from(result.project()));
  }
}
