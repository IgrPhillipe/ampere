package br.com.ampere.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.io.ByteArrayOutputStream;
import java.security.KeyStore;
import java.security.cert.Certificate;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.List;
import org.junit.jupiter.api.Test;

class SigningCredentialsTest {

  private static final SigningCredentials AMPERE = SigningCredentials.selfSigned("CN=AMPERE");

  @Test
  void aKeystoreInBase64LoadsTheSameCertificate() throws Exception {
    SigningCredentials loaded =
        SigningCredentials.resolve(
            new SigningProperties(keystore(AMPERE, "senha"), "senha", List.of()), true);

    assertThat(loaded.certificateSha256()).isEqualTo(AMPERE.certificateSha256());
  }

  @Test
  void productionRefusesToStartWithoutTheKeystore() {
    assertThatThrownBy(
            () -> SigningCredentials.resolve(new SigningProperties("", "", List.of()), true))
        .isInstanceOf(IllegalStateException.class)
        .hasMessageContaining("SIGNING_KEYSTORE");
    assertThat(
            SigningCredentials.resolve(new SigningProperties(null, null, List.of()), false)
                .certificate())
        .isNotNull();
  }

  @Test
  void productionRefusesAKeyThatDoesNotMatchTheCertificate() throws Exception {
    SigningCredentials other = SigningCredentials.selfSigned("CN=Outro");
    String mismatched = keystore(new SigningCredentials(other.key(), AMPERE.chain()), "senha");

    assertThatThrownBy(
            () ->
                SigningCredentials.resolve(
                    new SigningProperties(mismatched, "senha", List.of()), true))
        .isInstanceOf(IllegalStateException.class)
        .hasMessageContaining("não corresponde ao certificado");
  }

  @Test
  void productionRefusesAnExpiredCertificate() throws Exception {
    Instant now = Instant.now();
    String expired =
        keystore(
            SigningCredentials.selfSigned(
                "CN=AMPERE", now.minus(Duration.ofDays(400)), now.minus(Duration.ofDays(1))),
            "senha");

    assertThatThrownBy(
            () ->
                SigningCredentials.resolve(
                    new SigningProperties(expired, "senha", List.of()), true))
        .isInstanceOf(IllegalStateException.class)
        .hasMessageContaining("venceu");
  }

  @Test
  void productionRefusesACertificateNotYetInForce() throws Exception {
    Instant now = Instant.now();
    String early =
        keystore(
            SigningCredentials.selfSigned(
                "CN=AMPERE", now.plus(Duration.ofDays(1)), now.plus(Duration.ofDays(400))),
            "senha");

    assertThatThrownBy(
            () ->
                SigningCredentials.resolve(new SigningProperties(early, "senha", List.of()), true))
        .isInstanceOf(IllegalStateException.class)
        .hasMessageContaining("só vale a partir");
  }

  @Test
  void outsideProductionABrokenKeystoreOnlyWarns() throws Exception {
    SigningCredentials other = SigningCredentials.selfSigned("CN=Outro");
    String mismatched = keystore(new SigningCredentials(other.key(), AMPERE.chain()), "senha");

    assertThat(
            SigningCredentials.resolve(new SigningProperties(mismatched, "senha", List.of()), false)
                .certificateSha256())
        .isEqualTo(AMPERE.certificateSha256());
  }

  static String keystore(SigningCredentials credentials, String password) throws Exception {
    KeyStore store = KeyStore.getInstance("PKCS12");
    store.load(null, null);
    store.setKeyEntry(
        "ampere",
        credentials.key(),
        password.toCharArray(),
        credentials.chain().toArray(Certificate[]::new));
    ByteArrayOutputStream output = new ByteArrayOutputStream();
    store.store(output, password.toCharArray());

    return Base64.getEncoder().encodeToString(output.toByteArray());
  }
}
