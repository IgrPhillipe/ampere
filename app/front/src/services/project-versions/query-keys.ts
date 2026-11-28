export const projectVersionKeys = {
	all: () => ["project-versions"] as const,
	project: (projectId: string) =>
		[...projectVersionKeys.all(), projectId] as const,
	list: (projectId: string) =>
		[...projectVersionKeys.project(projectId), "list"] as const,
	memorial: (projectId: string, version: number, approval: boolean) =>
		[
			...projectVersionKeys.project(projectId),
			"memorial",
			version,
			approval,
		] as const,
};
