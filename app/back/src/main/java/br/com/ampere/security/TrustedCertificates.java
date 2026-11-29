package br.com.ampere.security;

import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/** The certificates whose signature the verification accepts: the current one and the retired. */
public final class TrustedCertificates {

  private final Set<String> fingerprints = new HashSet<>();

  public TrustedCertificates(SigningCredentials current, List<String> retired) {
    fingerprints.add(current.certificateSha256());
    if (retired != null) {
      retired.stream()
          .filter(fingerprint -> fingerprint != null && !fingerprint.isBlank())
          .map(TrustedCertificates::normalized)
          .forEach(fingerprints::add);
    }
  }

  public boolean trusts(String certificateSha256) {
    return certificateSha256 != null && fingerprints.contains(certificateSha256);
  }

  /** Accepts the colons and the case that openssl prints. */
  static String normalized(String fingerprint) {
    String hex = fingerprint.replaceAll("[\\s:]", "").toLowerCase(Locale.ROOT);
    if (!hex.matches("[0-9a-f]{64}")) {
      throw new IllegalStateException(
          "SIGNING_TRUSTED_FINGERPRINTS tem um SHA-256 inválido: " + fingerprint.trim());
    }

    return hex;
  }
}
