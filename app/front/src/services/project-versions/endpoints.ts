export const ProjectVersionEndpoints = {
	list: (projectId: string) => `projects/${projectId}/versions`,
	memorial: (projectId: string, version: number) =>
		`projects/${projectId}/versions/${version}/memorial`,
	approvalMemorial: (projectId: string, version: number) =>
		`projects/${projectId}/versions/${version}/approval-memorial`,
	/** Analyst and admin only. */
	verifyCode: (code: string) =>
		`memorial-verifications/${encodeURIComponent(code)}`,
	verifyFile: "memorial-verifications",
} as const;
