package br.com.ampere.service;

import static org.assertj.core.api.Assertions.assertThatThrownBy;

import br.com.ampere.error.BusinessException;
import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

/** The role rule of the SecurityConfig, repeated so a misplaced matcher does not open it. */
class MemorialVerificationServiceTest {

  private static final AuthenticatedUser DESIGNER = AuthenticatedUser.of("7", "user");

  private final MemorialVerificationService service =
      new MemorialVerificationService(null, null, null, null, null, null);

  @Test
  void refusesTheDesignerACodeCheck() {
    assertThatThrownBy(() -> service.byCode("7F3A-91C2-04BD-2E77", DESIGNER))
        .isInstanceOf(BusinessException.class)
        .hasFieldOrPropertyWithValue("status", HttpStatus.FORBIDDEN);
  }

  @Test
  void refusesTheDesignerAFileCheck() {
    byte[] pdf = "%PDF-1.7".getBytes(StandardCharsets.US_ASCII);

    assertThatThrownBy(() -> service.byFile(pdf, DESIGNER))
        .isInstanceOf(BusinessException.class)
        .hasFieldOrPropertyWithValue("status", HttpStatus.FORBIDDEN);
  }
}
