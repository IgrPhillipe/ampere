import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useObjectUrl } from "./useObjectUrl";

describe("useObjectUrl", () => {
	let created = 0;

	beforeEach(() => {
		vi.useFakeTimers();
		created = 0;
		URL.createObjectURL = vi.fn(() => `blob:${++created}`);
		URL.revokeObjectURL = vi.fn();
	});

	afterEach(() => {
		vi.useRealTimers();
		Reflect.deleteProperty(URL, "createObjectURL");
		Reflect.deleteProperty(URL, "revokeObjectURL");
	});

	it("has no URL without a blob", () => {
		const { result } = renderHook(() => useObjectUrl(undefined));

		expect(result.current).toBeUndefined();
		expect(URL.createObjectURL).not.toHaveBeenCalled();
	});

	it("revokes the URL of a replaced blob and the last one on unmount", () => {
		const { result, rerender, unmount } = renderHook(
			({ blob }) => useObjectUrl(blob),
			{ initialProps: { blob: new Blob(["a"]) } },
		);
		const first = result.current;

		rerender({ blob: new Blob(["b"]) });
		const second = result.current;
		vi.runAllTimers();
		expect(second).not.toBe(first);
		expect(URL.revokeObjectURL).toHaveBeenCalledWith(first);
		expect(URL.revokeObjectURL).not.toHaveBeenCalledWith(second);

		unmount();
		vi.runAllTimers();
		expect(URL.revokeObjectURL).toHaveBeenCalledWith(second);
	});

	it("keeps the URL alive through the remount of strict mode", () => {
		const { result } = renderHook(() => useObjectUrl(BLOB), {
			reactStrictMode: true,
		});

		vi.runAllTimers();

		expect(result.current).toBeDefined();
		expect(URL.revokeObjectURL).not.toHaveBeenCalledWith(result.current);
	});
});

const BLOB = new Blob(["c"]);
