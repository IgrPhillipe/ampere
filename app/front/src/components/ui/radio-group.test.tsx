import { FormField } from "@components/form";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { RadioGroup, RadioGroupItem } from "./radio-group";

describe("RadioGroup", () => {
	it("names the group by the field and each option by its own text", () => {
		render(
			<FormField label="Gravidade">
				<RadioGroup variant="secondary">
					<RadioGroupItem value="BLOCKING">Bloqueante</RadioGroupItem>
					<RadioGroupItem value="ADJUSTMENT">Ajuste</RadioGroupItem>
				</RadioGroup>
			</FormField>,
		);

		expect(
			screen.getByRole("radiogroup", { name: "Gravidade" }),
		).toBeInTheDocument();
		expect(screen.getByRole("radio", { name: "Bloqueante" })).toBeVisible();
		expect(screen.getByRole("radio", { name: "Ajuste" })).toBeVisible();
	});

	it("checks the option clicked", () => {
		const onValueChange = vi.fn();
		render(
			<RadioGroup aria-label="Gravidade" onValueChange={onValueChange}>
				<RadioGroupItem value="BLOCKING" aria-label="Bloqueante" />
				<RadioGroupItem value="ADJUSTMENT" aria-label="Ajuste" />
			</RadioGroup>,
		);

		fireEvent.click(screen.getByRole("radio", { name: "Ajuste" }));

		expect(onValueChange).toHaveBeenCalledWith("ADJUSTMENT", expect.anything());
		expect(screen.getByRole("radio", { name: "Ajuste" })).toBeChecked();
	});
});
