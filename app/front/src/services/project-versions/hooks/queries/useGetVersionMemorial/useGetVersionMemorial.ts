import { useQuery } from "@tanstack/react-query";

import { projectVersionKeys } from "../../../query-keys";
import { getVersionMemorial } from "../../../requests";

interface VersionMemorialParams {
	projectId: string;
	version: number;
	approval: boolean;
}

/** Stored PDFs never change, so a fetched one is kept. */
export const useGetVersionMemorial = (params: VersionMemorialParams | null) =>
	useQuery({
		queryKey: params
			? projectVersionKeys.memorial(
					params.projectId,
					params.version,
					params.approval,
				)
			: projectVersionKeys.all(),
		queryFn: () =>
			params
				? getVersionMemorial(params.projectId, params.version, params.approval)
				: Promise.reject(new Error("Sem memorial")),
		enabled: params !== null,
		retry: false,
		staleTime: Number.POSITIVE_INFINITY,
	});
