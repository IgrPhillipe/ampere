package br.com.ampere.domain;

/** The signature of an uploaded PDF; null when checking a code or a spreadsheet. */
public enum SignatureStatus {
  /** Intact and made with a certificate the AMPERE trusts. */
  VALID,
  /** Changed after the signature, or not covering the whole file. */
  INVALID,
  /** Intact, but made with a certificate the AMPERE does not trust. */
  UNTRUSTED,
  /** No signature, as in the memorials issued before it. */
  ABSENT
}
