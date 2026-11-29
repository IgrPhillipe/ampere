package br.com.ampere.domain;

/** A standard and the revision a calculation runs under. */
public record StandardRevision(String name, String revision) {

  public static StandardRevision of(Standard standard) {
    return new StandardRevision(standard.getName(), standard.getRevision());
  }
}
