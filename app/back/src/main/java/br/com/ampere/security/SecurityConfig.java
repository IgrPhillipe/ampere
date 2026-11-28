package br.com.ampere.security;

import br.com.ampere.domain.UserRole;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import java.time.Duration;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import javax.crypto.SecretKey;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.Environment;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.web.BearerTokenResolver;
import org.springframework.security.oauth2.server.resource.web.DefaultBearerTokenResolver;
import org.springframework.security.oauth2.server.resource.web.authentication.BearerTokenAuthenticationFilter;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
@EnableConfigurationProperties({JwtProperties.class, CorsProperties.class})
public class SecurityConfig {

  private static final String[] PUBLIC_AUTH_PATHS = {"/auth/login", "/auth/register"};

  private static final String VERIFICATION_PATH = "/memorial-verifications";

  private static final int VERIFICATIONS_PER_MINUTE = 20;

  /** Each download registers a row in issued_document, so a GET loop must not grow it freely. */
  private static final String CALCULATION_EXPORT_PATH = "/projects/*/calculation.xlsx";

  private static final int CALCULATION_EXPORTS_PER_MINUTE = 10;

  private static final String ADMIN = UserRole.ADMIN.name();

  private static final String DESIGNER = UserRole.USER.name();

  private static final String[] REVIEWING_ROLES =
      Arrays.stream(UserRole.values())
          .filter(UserRole::canReview)
          .map(UserRole::name)
          .toArray(String[]::new);

  /** No session and no CSRF: the client is a SPA that sends the token on every request. */
  @Bean
  public SecurityFilterChain filterChain(
      HttpSecurity http,
      ProblemDetailAuthenticationHandler handler,
      CorsConfigurationSource corsConfigurationSource,
      ActiveAccountConverter activeAccountConverter)
      throws Exception {
    return http.csrf(csrf -> csrf.disable())
        .cors(cors -> cors.configurationSource(corsConfigurationSource))
        .sessionManagement(
            session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .authorizeHttpRequests(
            auth ->
                auth.requestMatchers(HttpMethod.POST, PUBLIC_AUTH_PATHS)
                    .permitAll()
                    .requestMatchers(VERIFICATION_PATH, VERIFICATION_PATH + "/*")
                    .hasAnyRole(REVIEWING_ROLES)
                    .requestMatchers("/docs/**", "/swagger-ui/**", "/v3/api-docs/**")
                    .permitAll()
                    // Before "/users/**": the own profile belongs to every role.
                    .requestMatchers("/users/me", "/users/me/**")
                    .authenticated()
                    // Reviewer and admin write the tables; the service keeps the two-person rule.
                    .requestMatchers("/normative-tables", "/normative-tables/**")
                    .hasAnyRole(REVIEWING_ROLES)
                    .requestMatchers(
                        "/users",
                        "/users/**",
                        "/review-queue/assignment",
                        "/review-queue/reviewers",
                        "/dashboard/admin")
                    .hasRole(ADMIN)
                    .requestMatchers(
                        "/review-queue",
                        "/review-queue/**",
                        "/dashboard/review",
                        "/projects/*/review",
                        "/projects/*/decision",
                        "/projects/*/findings/*/resolution")
                    .hasAnyRole(REVIEWING_ROLES)
                    .requestMatchers("/dashboard/designer")
                    .hasRole(DESIGNER)
                    .requestMatchers(HttpMethod.POST, "/projects/*/findings")
                    .hasAnyRole(REVIEWING_ROLES)
                    .requestMatchers(HttpMethod.PUT, "/projects/*/findings/*")
                    .hasAnyRole(REVIEWING_ROLES)
                    .requestMatchers(HttpMethod.DELETE, "/projects/*/findings/*")
                    .hasAnyRole(REVIEWING_ROLES)
                    .anyRequest()
                    .authenticated())
        .oauth2ResourceServer(
            oauth2 ->
                oauth2
                    .jwt(jwt -> jwt.jwtAuthenticationConverter(activeAccountConverter))
                    .authenticationEntryPoint(handler)
                    .accessDeniedHandler(handler)
                    .bearerTokenResolver(ignoringPublicAuthPaths()))
        .addFilterAfter(
            new PendingPasswordChangeFilter(handler), BearerTokenAuthenticationFilter.class)
        .addFilterAfter(
            new UserRateLimitFilter(
                PathPatternRequestMatcher.withDefaults()
                    .matcher(HttpMethod.POST, VERIFICATION_PATH),
                VERIFICATIONS_PER_MINUTE,
                ProblemDetailAuthenticationHandler.TOO_MANY_VERIFICATIONS_MESSAGE,
                handler,
                System::currentTimeMillis),
            BearerTokenAuthenticationFilter.class)
        .addFilterAfter(
            new UserRateLimitFilter(
                PathPatternRequestMatcher.withDefaults()
                    .matcher(HttpMethod.GET, CALCULATION_EXPORT_PATH),
                CALCULATION_EXPORTS_PER_MINUTE,
                ProblemDetailAuthenticationHandler.TOO_MANY_EXPORTS_MESSAGE,
                handler,
                System::currentTimeMillis),
            BearerTokenAuthenticationFilter.class)
        .exceptionHandling(
            exceptions -> exceptions.authenticationEntryPoint(handler).accessDeniedHandler(handler))
        .build();
  }

  /**
   * A stale token saved in the browser would refuse the sign-in before it runs, so it is ignored.
   */
  private static BearerTokenResolver ignoringPublicAuthPaths() {
    DefaultBearerTokenResolver resolver = new DefaultBearerTokenResolver();
    return request -> {
      String path = request.getRequestURI().substring(request.getContextPath().length());
      return Arrays.asList(PUBLIC_AUTH_PATHS).contains(path) ? null : resolver.resolve(request);
    };
  }

  /** The "role" claim written by {@link TokenService} becomes the ROLE_ authority. */
  @Bean
  public JwtAuthenticationConverter jwtAuthenticationConverter() {
    JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
    converter.setJwtGrantedAuthoritiesConverter(
        jwt -> {
          String role = jwt.getClaimAsString("role");
          return role == null
              ? List.of()
              : List.of(new SimpleGrantedAuthority("ROLE_" + role.toUpperCase(Locale.ROOT)));
        });
    return converter;
  }

  @Bean
  public CorsConfigurationSource corsConfigurationSource(CorsProperties properties) {
    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();

    if (!properties.isEnabled()) {
      return source;
    }

    CorsConfiguration configuration = new CorsConfiguration();
    configuration.setAllowedOriginPatterns(properties.origins());
    configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
    configuration.setAllowedHeaders(List.of("Authorization", "Content-Type"));
    configuration.setExposedHeaders(List.of(HttpHeaders.CONTENT_DISPOSITION));
    configuration.setMaxAge(Duration.ofHours(1));
    source.registerCorsConfiguration("/**", configuration);

    return source;
  }

  @Bean
  public PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder();
  }

  /** One key: resolved twice, the encoder and the decoder would get different ones. */
  @Bean
  public SecretKey jwtSigningKey(JwtProperties properties, Environment environment) {
    return JwtSecret.resolve(properties.secret(), environment.matchesProfiles("prod"));
  }

  @Bean
  public JwtEncoder jwtEncoder(SecretKey jwtSigningKey) {
    return new NimbusJwtEncoder(new ImmutableSecret<>(jwtSigningKey));
  }

  @Bean
  public JwtDecoder jwtDecoder(SecretKey jwtSigningKey) {
    return NimbusJwtDecoder.withSecretKey(jwtSigningKey).macAlgorithm(MacAlgorithm.HS256).build();
  }
}
