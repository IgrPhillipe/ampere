package br.com.ampere.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.List;
import java.util.Locale;
import org.junit.jupiter.api.Test;

class TrustedCertificatesTest {

  private static final SigningCredentials CURRENT = SigningCredentials.selfSigned("CN=AMPERE");
  private static final SigningCredentials RETIRED = SigningCredentials.selfSigned("CN=AMPERE");

  @Test
  void trustsTheCurrentCertificateAndTheRetiredOnesConfigured() {
    TrustedCertificates trusted =
        new TrustedCertificates(CURRENT, List.of(RETIRED.certificateSha256()));

    assertThat(trusted.trusts(CURRENT.certificateSha256())).isTrue();
    assertThat(trusted.trusts(RETIRED.certificateSha256())).isTrue();
    assertThat(trusted.trusts(SigningCredentials.selfSigned("CN=AMPERE").certificateSha256()))
        .isFalse();
    assertThat(trusted.trusts(null)).isFalse();
  }

  @Test
  void readsTheFingerprintAsOpensslPrintsIt() {
    String openssl =
        RETIRED.certificateSha256().toUpperCase(Locale.ROOT).replaceAll("(..)(?=.)", "$1:");

    assertThat(
            new TrustedCertificates(CURRENT, List.of(" " + openssl + " ", ""))
                .trusts(RETIRED.certificateSha256()))
        .isTrue();
  }

  @Test
  void refusesToStartWithAFingerprintThatIsNotASha256() {
    assertThatThrownBy(() -> new TrustedCertificates(CURRENT, List.of("abc")))
        .isInstanceOf(IllegalStateException.class)
        .hasMessageContaining("SIGNING_TRUSTED_FINGERPRINTS");
  }
}
