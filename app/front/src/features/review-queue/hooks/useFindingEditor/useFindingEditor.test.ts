import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useFindingEditor } from "./useFindingEditor";

describe("useFindingEditor", () => {
	it("opens a blank composer from a click without linking it", () => {
		const { result } = renderHook(() => useFindingEditor());
		const onClick: (event: unknown) => void = result.current.start;

		act(() => onClick(new MouseEvent("click")));

		expect(result.current.editor).toMatchObject({
			mode: "create",
			values: {},
			linked: false,
		});
	});

	it("keeps what was typed until the composer resets", () => {
		const { result } = renderHook(() => useFindingEditor());
		act(() => result.current.start());

		act(() => result.current.change({ description: "Rever a planta." }));

		expect(result.current.hasDraft).toBe(true);
		expect(result.current.editor).toMatchObject({
			values: { description: "Rever a planta." },
		});

		act(() => result.current.reset());

		expect(result.current.hasDraft).toBe(false);
	});

	it("links the composer a shortcut fills in", () => {
		const { result } = renderHook(() => useFindingEditor());

		act(() => result.current.startLinked({ stage: "DOCUMENTS" }));

		expect(result.current.editor).toMatchObject({
			mode: "create",
			values: { stage: "DOCUMENTS" },
			linked: true,
		});
	});
});
