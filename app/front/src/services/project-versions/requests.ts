import { filenameOf, http } from "@lib/http";

import { ProjectVersionEndpoints as e } from "./endpoints";
import {
	memorialVerificationResponseSchema,
	projectVersionListResponseSchema,
} from "./schemas";
import type { VersionMemorial } from "./types";

export const getProjectVersionList = async (projectId: string) => {
	const response = await http.get(e.list(projectId)).json<unknown>();

	return projectVersionListResponseSchema.parse(response);
};

/** The PDF stored at the submission, or at the approval with reservations. */
export const getVersionMemorial = async (
	projectId: string,
	version: number,
	approval: boolean,
): Promise<VersionMemorial> => {
	const response = await http.get(
		approval
			? e.approvalMemorial(projectId, version)
			: e.memorial(projectId, version),
	);

	return {
		filename: filenameOf(response, "memorial.pdf"),
		blob: new Blob([await response.blob()], { type: "application/pdf" }),
	};
};

export const verifyMemorialByCode = async (code: string) => {
	const response = await http.get(e.verifyCode(code)).json<unknown>();

	return memorialVerificationResponseSchema.parse(response);
};

export const verifyMemorialByFile = async (file: File) => {
	const body = new FormData();
	body.append("file", file);
	const response = await http.post(e.verifyFile, { body }).json<unknown>();

	return memorialVerificationResponseSchema.parse(response);
};
