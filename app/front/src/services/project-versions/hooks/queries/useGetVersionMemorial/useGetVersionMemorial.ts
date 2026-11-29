import { skipToken, useQuery } from "@tanstack/react-query";

import { projectVersionKeys } from "../../../query-keys";
import { getVersionMemorial } from "../../../requests";
import type { VersionMemorialParams } from "../../../types";

/** Stored PDFs never change, so a fetched one is kept. Null params skip the request. */
export const useGetVersionMemorial = (params: VersionMemorialParams | null) =>
	useQuery({
		queryKey: projectVersionKeys.memorial(
			params?.projectId ?? "",
			params?.version ?? 0,
			params?.approval ?? false,
		),
		queryFn: params
			? () =>
					getVersionMemorial(params.projectId, params.version, params.approval)
			: skipToken,
		retry: false,
		staleTime: Number.POSITIVE_INFINITY,
	});
