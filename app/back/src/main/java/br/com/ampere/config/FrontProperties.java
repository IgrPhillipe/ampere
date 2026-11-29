package br.com.ampere.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/** The origin of the front-end, printed in the verification link of the issued documents. */
@ConfigurationProperties(prefix = "ampere.front")
public record FrontProperties(String url) {}
