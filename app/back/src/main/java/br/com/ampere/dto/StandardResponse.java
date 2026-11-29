package br.com.ampere.dto;

import br.com.ampere.domain.Standard;
import br.com.ampere.domain.StandardRevision;

public record StandardResponse(String name, String revision) {

  public static StandardResponse from(Standard standard) {
    return new StandardResponse(standard.getName(), standard.getRevision());
  }

  public static StandardResponse from(StandardRevision standard) {
    return new StandardResponse(standard.name(), standard.revision());
  }

  public String label() {
    return name + " " + revision;
  }
}
