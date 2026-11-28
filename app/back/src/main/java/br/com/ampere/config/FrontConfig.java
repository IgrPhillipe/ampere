package br.com.ampere.config;

import br.com.ampere.service.VerificationLinks;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.Environment;

@Configuration
@EnableConfigurationProperties(FrontProperties.class)
public class FrontConfig {

  @Bean
  public VerificationLinks verificationLinks(FrontProperties properties, Environment environment) {
    return new VerificationLinks(
        VerificationLinks.resolve(properties.url(), environment.matchesProfiles("prod")));
  }
}
