package br.com.ampere.dto;

import br.com.ampere.service.NormativeTableEntry;
import br.com.ampere.service.PersonNames;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonUnwrapped;
import io.swagger.v3.oas.annotations.media.Schema;

/** A listing line: the revision it shows, with the count and the draft behind it alongside. */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record NormativeTableListItemResponse(
    @JsonUnwrapped NormativeTableResponse table,
    @Schema(description = "Revisões do código") int revisionCount,
    @Schema(description = "Revisão aguardando aprovação atrás da vigente")
        NormativeTableResponse pendingRevision) {

  public static NormativeTableListItemResponse from(NormativeTableEntry entry, PersonNames names) {
    return new NormativeTableListItemResponse(
        NormativeTableResponse.summary(entry.table(), names),
        entry.revisionCount(),
        entry.pendingRevision() == null
            ? null
            : NormativeTableResponse.summary(entry.pendingRevision(), names));
  }
}
