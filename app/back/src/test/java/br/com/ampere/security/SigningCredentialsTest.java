package br.com.ampere.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.io.ByteArrayOutputStream;
import java.security.KeyStore;
import java.security.cert.Certificate;
import java.util.Base64;
import org.junit.jupiter.api.Test;

class SigningCredentialsTest {

  private static final SigningCredentials AMPERE = SigningCredentials.selfSigned("CN=AMPERE");

  @Test
  void aKeystoreInBase64LoadsTheSameCertificate() throws Exception {
    SigningCredentials loaded =
        SigningCredentials.resolve(new SigningProperties(keystore(AMPERE, "senha"), "senha"), true);

    assertThat(loaded.certificateSha256()).isEqualTo(AMPERE.certificateSha256());
  }

  @Test
  void productionRefusesToStartWithoutTheKeystore() {
    assertThatThrownBy(() -> SigningCredentials.resolve(new SigningProperties("", ""), true))
        .isInstanceOf(IllegalStateException.class)
        .hasMessageContaining("SIGNING_KEYSTORE");
    assertThat(SigningCredentials.resolve(new SigningProperties(null, null), false).certificate())
        .isNotNull();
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
