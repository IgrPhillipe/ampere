package br.com.ampere.security;

import static org.assertj.core.api.Assertions.assertThat;

import jakarta.servlet.ServletException;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicLong;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.authentication.TestingAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;
import tools.jackson.databind.json.JsonMapper;

class UserRateLimitFilterTest {

  private static final String PATH = "/memorial-verifications";
  private static final int LIMIT = 3;
  private static final String MESSAGE = "Muitas verificações. Aguarde um minuto.";

  private final AtomicLong now = new AtomicLong(1_000_000);
  private final UserRateLimitFilter filter =
      new UserRateLimitFilter(
          PathPatternRequestMatcher.withDefaults().matcher(HttpMethod.POST, PATH),
          LIMIT,
          MESSAGE,
          new ProblemDetailAuthenticationHandler(JsonMapper.builder().build()),
          now::get);

  @AfterEach
  void signOut() {
    SecurityContextHolder.clearContext();
  }

  @Test
  void refusesTheRequestsAboveTheLimitWithTheMessageOfTheRoute() throws Exception {
    send("POST", PATH, "7", LIMIT);

    MockHttpServletResponse refused = post("7");

    assertThat(refused.getStatus()).isEqualTo(429);
    assertThat(refused.getContentType()).startsWith(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
    assertThat(refused.getContentAsString(StandardCharsets.UTF_8)).contains(MESSAGE);
    assertThat(refused.getHeader(HttpHeaders.RETRY_AFTER)).isEqualTo("61");
  }

  @Test
  void countsEachUserApartEvenFromTheSameAddress() throws Exception {
    send("POST", PATH, "7", LIMIT + 1);

    assertThat(post("8").getStatus()).isEqualTo(200);
  }

  @Test
  void ignoresTheAddressAUserSendsFrom() throws Exception {
    send("POST", PATH, "7", LIMIT);
    MockHttpServletRequest elsewhere = request("POST", PATH, "7");
    elsewhere.setRemoteAddr("10.0.0.9");
    elsewhere.addHeader("X-Forwarded-For", "1.2.3.4");
    MockHttpServletResponse response = new MockHttpServletResponse();

    filter.doFilter(elsewhere, response, new MockFilterChain());

    assertThat(response.getStatus()).isEqualTo(429);
  }

  @Test
  void opensAgainWhenTheMinutePasses() throws Exception {
    send("POST", PATH, "7", LIMIT + 1);

    now.addAndGet(60_000);

    assertThat(post("7").getStatus()).isEqualTo(200);
  }

  @Test
  void leavesTheOtherRoutesAlone() throws Exception {
    send("GET", PATH + "/0000-0000-0000-0000", "7", LIMIT + 5);
    send("GET", PATH, "7", LIMIT + 5);

    assertThat(post("7").getStatus()).isEqualTo(200);
  }

  @Test
  void leavesARequestWithoutUserToTheAuthorization() throws Exception {
    for (int sent = 0; sent < LIMIT + 5; sent++) {
      SecurityContextHolder.clearContext();
      MockHttpServletResponse response = new MockHttpServletResponse();
      filter.doFilter(new MockHttpServletRequest("POST", PATH), response, new MockFilterChain());

      assertThat(response.getStatus()).isEqualTo(200);
    }
  }

  private void send(String method, String path, String user, int times)
      throws ServletException, IOException {
    for (int sent = 0; sent < times; sent++) {
      filter.doFilter(
          request(method, path, user), new MockHttpServletResponse(), new MockFilterChain());
    }
  }

  private MockHttpServletResponse post(String user) throws ServletException, IOException {
    MockHttpServletResponse response = new MockHttpServletResponse();
    filter.doFilter(request("POST", PATH, user), response, new MockFilterChain());

    return response;
  }

  private static MockHttpServletRequest request(String method, String path, String user) {
    TestingAuthenticationToken authentication = new TestingAuthenticationToken(user, null);
    authentication.setAuthenticated(true);
    SecurityContextHolder.getContext().setAuthentication(authentication);
    MockHttpServletRequest request = new MockHttpServletRequest(method, path);
    request.setRemoteAddr("10.0.0.1");

    return request;
  }
}
