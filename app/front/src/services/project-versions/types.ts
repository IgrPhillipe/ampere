export interface VersionMemorialParams {
	projectId: string;
	version: number;
	/** The memorial of the approval with reservations, not the one of the submission. */
	approval: boolean;
}

export interface VersionMemorial {
	filename: string;
	blob: Blob;
}
