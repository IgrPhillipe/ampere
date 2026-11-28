package br.com.ampere.service;

import br.com.ampere.domain.NormativeTable;

/** A listing line: the revision shown, the draft waiting behind a published one, the count. */
public record NormativeTableEntry(
    NormativeTable table, NormativeTable pendingRevision, int revisionCount) {}
