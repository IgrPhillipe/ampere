package br.com.ampere.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.LongSupplier;
import org.springframework.http.HttpHeaders;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.util.matcher.RequestMatcher;
import org.springframework.web.filter.OncePerRequestFilter;

/** Counts per signed-in user, after the token and before the multipart parsing of the body. */
final class UserRateLimitFilter extends OncePerRequestFilter {

  private static final long WINDOW_MILLIS = Duration.ofMinutes(1).toMillis();

  private record Window(long startedAt, int requests) {}

  private final Map<String, Window> windows = new ConcurrentHashMap<>();
  private final RequestMatcher limited;
  private final int requestsPerMinute;
  private final String message;
  private final ProblemDetailAuthenticationHandler handler;
  private final LongSupplier clock;

  // Not a bean: Spring Boot would also register it as a servlet filter, outside the chain.
  UserRateLimitFilter(
      RequestMatcher limited,
      int requestsPerMinute,
      String message,
      ProblemDetailAuthenticationHandler handler,
      LongSupplier clock) {
    this.limited = limited;
    this.requestsPerMinute = requestsPerMinute;
    this.message = message;
    this.handler = handler;
    this.clock = clock;
  }

  /** Without a user, the authorization answers 401 next, so there is nothing to count. */
  @Override
  protected boolean shouldNotFilter(HttpServletRequest request) {
    return !limited.matches(request) || userOf() == null;
  }

  @Override
  protected void doFilterInternal(
      HttpServletRequest request, HttpServletResponse response, FilterChain chain)
      throws ServletException, IOException {
    long now = clock.getAsLong();
    windows.values().removeIf(window -> now - window.startedAt() >= WINDOW_MILLIS);
    Window window =
        windows.merge(
            userOf(),
            new Window(now, 1),
            (current, first) -> new Window(current.startedAt(), current.requests() + 1));
    if (window.requests() <= requestsPerMinute) {
      chain.doFilter(request, response);
      return;
    }

    long wait = (window.startedAt() + WINDOW_MILLIS - now) / 1000 + 1;
    response.setHeader(HttpHeaders.RETRY_AFTER, String.valueOf(wait));
    handler.refuseTooManyRequests(request, response, message);
  }

  private static String userOf() {
    Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

    return authentication == null || !authentication.isAuthenticated()
        ? null
        : authentication.getName();
  }
}
