package br.com.ampere.service;

import br.com.ampere.domain.IssuedDocument;
import br.com.ampere.domain.IssuedDocumentType;
import br.com.ampere.domain.Project;
import br.com.ampere.domain.ProjectVersion;
import br.com.ampere.domain.User;
import br.com.ampere.repository.IssuedDocumentRepository;
import br.com.ampere.utils.MemorialFingerprint;
import java.time.OffsetDateTime;
import org.springframework.stereotype.Component;

/** The registry of the official files handed out, which the verification looks up. */
@Component
public class IssuedDocuments {

  private final IssuedDocumentRepository repository;

  public IssuedDocuments(IssuedDocumentRepository repository) {
    this.repository = repository;
  }

  /** The signed memorial of a submission or of an approval with reservations. */
  public void registerMemorial(
      IssuedDocumentType type,
      ProjectVersion version,
      MemorialPdfService.Issued issued,
      OffsetDateTime issuedAt,
      User issuedBy) {
    repository.save(
        new IssuedDocument(
            type,
            version.getProject(),
            version,
            issued.sha256(),
            issued.verificationCode(),
            issuedAt,
            issuedBy,
            issued.signerCertificateSha256()));
  }

  /** Unsigned; version is null for a calculation not yet submitted. */
  public void registerSpreadsheet(
      Project project,
      ProjectVersion version,
      byte[] content,
      String verificationCode,
      OffsetDateTime issuedAt,
      User issuedBy) {
    repository.save(
        new IssuedDocument(
            IssuedDocumentType.CALCULATION_SPREADSHEET,
            project,
            version,
            MemorialFingerprint.sha256(content),
            verificationCode,
            issuedAt,
            issuedBy,
            null));
  }

  /** A random code no registered file has, for a file whose bytes carry no code of their own. */
  public String newCode() {
    String code = MemorialFingerprint.randomCode();
    while (repository.existsByVerificationCode(code)) {
      code = MemorialFingerprint.randomCode();
    }

    return code;
  }
}
