import { useEffect, useMemo } from "react";

const pendingRevocations = new Map<string, number>();

/** A `blob:` URL for the blob, revoked when it changes or the component unmounts. */
export const useObjectUrl = (blob: Blob | undefined) => {
	const url = useMemo(
		() => (blob ? URL.createObjectURL(blob) : undefined),
		[blob],
	);

	useEffect(() => {
		if (!url) return;

		window.clearTimeout(pendingRevocations.get(url));
		pendingRevocations.delete(url);

		// Deferred, so the remount of strict mode finds the URL still alive.
		return () => {
			pendingRevocations.set(
				url,
				window.setTimeout(() => {
					pendingRevocations.delete(url);
					URL.revokeObjectURL(url);
				}),
			);
		};
	}, [url]);

	return url;
};
