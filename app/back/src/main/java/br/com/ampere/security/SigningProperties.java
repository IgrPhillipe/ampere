package br.com.ampere.security;

import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * The PKCS12 that signs the official documents, in base64, its password, and the SHA-256 of the
 * retired certificates whose documents still verify.
 */
@ConfigurationProperties(prefix = "ampere.signing")
public record SigningProperties(
    String keystore, String password, List<String> trustedFingerprints) {}
