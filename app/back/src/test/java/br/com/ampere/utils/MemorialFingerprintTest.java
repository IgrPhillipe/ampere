package br.com.ampere.utils;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.charset.StandardCharsets;
import java.util.HashSet;
import java.util.HexFormat;
import java.util.Set;
import org.junit.jupiter.api.Test;

class MemorialFingerprintTest {

  private static final byte[] ABC = "abc".getBytes(StandardCharsets.US_ASCII);

  @Test
  void digestIsTheSha256OfTheBytes() {
    assertThat(HexFormat.of().formatHex(MemorialFingerprint.digest(ABC)))
        .isEqualTo("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
    assertThat(MemorialFingerprint.sha256(ABC))
        .isEqualTo(HexFormat.of().formatHex(MemorialFingerprint.digest(ABC)));
  }

  @Test
  void aRandomCodeHasTheShapeOfTheFooterAndPassesTheNormalization() {
    String code = MemorialFingerprint.randomCode();

    assertThat(code).matches("[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}");
    assertThat(MemorialFingerprint.normalize(code)).contains(code);
  }

  @Test
  void randomCodesDoNotRepeat() {
    Set<String> codes = new HashSet<>();
    for (int drawn = 0; drawn < 1_000; drawn++) {
      codes.add(MemorialFingerprint.randomCode());
    }

    assertThat(codes).hasSize(1_000);
  }

  @Test
  void theVerificationCodeIsTheStartOfTheSha256() {
    assertThat(MemorialFingerprint.verificationCode(MemorialFingerprint.sha256(ABC)))
        .isEqualTo("BA78-16BF-8F01-CFEA");
  }

  @Test
  void normalizesACodeTypedAnyWayAndRefusesAnotherLength() {
    assertThat(MemorialFingerprint.normalize(" ba78 16bf.8f01/cfea "))
        .contains("BA78-16BF-8F01-CFEA");
    assertThat(MemorialFingerprint.normalize("BA78-16BF")).isEmpty();
  }
}
