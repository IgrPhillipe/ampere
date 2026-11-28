import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import {
	ControlledInput,
	ControlledSelect,
	ControlledTextarea,
} from "@components/form";
import { Button } from "@components/ui/button";
import {
	type FindingReferenceOptions,
	findingReferenceLabels,
	findingSeverityLabels,
	findingStageLabels,
} from "@features/projects";
import { useZodForm } from "@features/shared";
import { cn } from "@lib/utils";
import type { FindingSeverity, FindingStage } from "@services/project-review";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Controller, useWatch } from "react-hook-form";

import { type FindingFormValues, findingFormSchema } from "../../schemas";

const EMPTY_VALUES: Partial<FindingFormValues> = {
	reference: "",
	description: "",
	standardItem: "",
};

const BLANK_STAGE = "" as FindingStage;

const SEVERITIES = Object.entries(findingSeverityLabels) as [
	FindingSeverity,
	string,
][];

interface FindingFormProps {
	/** Values the form opens with: a shortcut's link or the finding being edited. */
	values: Partial<FindingFormValues>;
	isEditing: boolean;
	/** A blank form moves with the open tab; a shortcut's or an edit's keeps its section. */
	followsTab: boolean;
	currentStage?: FindingStage;
	referenceOptions: FindingReferenceOptions;
	isPending: boolean;
	autoFocus?: boolean;
	onSubmit: (values: FindingFormValues) => void;
	onCancel: () => void;
	/** Every change, so the editor keeps the draft across a remount. */
	onChange?: (values: Partial<FindingFormValues>) => void;
}

export const FindingForm = ({
	values,
	isEditing,
	followsTab,
	currentStage,
	referenceOptions,
	isPending,
	autoFocus = false,
	onSubmit,
	onCancel,
	onChange,
}: FindingFormProps) => {
	const form = useZodForm(findingFormSchema, {
		...EMPTY_VALUES,
		stage: currentStage,
		...values,
	});
	const stage = useWatch({ control: form.control, name: "stage" });
	const reference = useWatch({ control: form.control, name: "reference" });
	const description = useWatch({ control: form.control, name: "description" });
	const referenceLabel = stage ? findingReferenceLabels[stage] : null;
	const references = stage ? referenceOptions[stage] : {};
	const hasReferences = Object.keys(references).length > 0;
	const previousStage = useRef(stage);
	const syncedStage = useRef(currentStage);
	// Opened without a section, the form starts on the selects.
	const [changingLink, setChangingLink] = useState(!stage);
	const showsLink = Boolean(stage) && !changingLink;
	const focusesStage = useRef(false);

	// "Alterar" unmounts with the chip; the focus moves on to the section it opened.
	useEffect(() => {
		if (!changingLink || !focusesStage.current) return;

		focusesStage.current = false;
		form.setFocus("stage");
	}, [changingLink, form]);

	useEffect(() => {
		if (autoFocus) form.setFocus("description");
	}, [autoFocus, form]);

	useEffect(() => {
		if (!onChange) return;

		const subscription = form.watch((current) =>
			onChange(current as Partial<FindingFormValues>),
		);
		return () => subscription.unsubscribe();
	}, [form, onChange]);

	useEffect(() => {
		if (previousStage.current === stage) return;

		previousStage.current = stage;
		form.setValue("reference", "");
	}, [form, stage]);

	useEffect(() => {
		if (syncedStage.current === currentStage) return;
		if (!followsTab || description.trim() !== "") return;

		syncedStage.current = currentStage;
		// An undefined value would fall back to the stage the field mounted with.
		form.reset({ ...form.getValues(), stage: currentStage ?? BLANK_STAGE });
	}, [currentStage, description, followsTab, form]);

	const link =
		stage && reference && referenceLabel
			? `${referenceLabel} ${references[reference] ?? reference}`
			: stage
				? findingStageLabels[stage]
				: null;

	return (
		<form
			noValidate
			aria-label={isEditing ? "Editar apontamento" : "Novo apontamento"}
			onSubmit={form.handleSubmit(onSubmit)}
			onKeyDown={(event) => {
				if (event.key !== "Escape" || event.defaultPrevented) return;
				// An open select closes on its own Escape.
				const target = event.target as HTMLElement;
				if (
					target.closest('[role="listbox"]') ||
					target.getAttribute("aria-expanded") === "true"
				)
					return;

				event.preventDefault();
				onCancel();
			}}
			className="flex flex-col gap-4"
		>
			<Controller
				control={form.control}
				name="severity"
				render={({ field, fieldState }) => (
					<div className="flex flex-col gap-2">
						<span
							id="gravidade-titulo"
							className="font-mono text-2xs tracking-[0.11em] text-faint-foreground uppercase"
						>
							Gravidade
							<span aria-hidden="true" className="ml-0.5">
								*
							</span>
						</span>
						<RadioGroup
							aria-labelledby="gravidade-titulo"
							aria-required="true"
							aria-invalid={Boolean(fieldState.error)}
							value={field.value ?? null}
							onValueChange={(value) => field.onChange(value)}
							inputRef={field.ref}
							className="grid grid-cols-2"
						>
							{SEVERITIES.map(([value, label], position) => (
								<Radio.Root
									key={value}
									value={value}
									className={cn(
										"flex h-9 cursor-pointer items-center justify-center border border-border text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none data-checked:border-foreground data-checked:bg-foreground data-checked:text-background",
										position > 0 && "-ml-px",
									)}
								>
									{label}
								</Radio.Root>
							))}
						</RadioGroup>
						{fieldState.error ? (
							<p role="alert" className="text-sm text-destructive">
								{fieldState.error.message}
							</p>
						) : null}
					</div>
				)}
			/>

			{showsLink ? (
				<div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
					<span className="inline-flex min-w-0 items-center gap-1.5 border border-border py-1 pr-1.5 pl-2.5">
						<span className="truncate">Vinculado a: {link}</span>
						{reference ? (
							<button
								type="button"
								aria-label="Remover vínculo"
								onClick={() => {
									form.setValue("reference", "");
									form.setFocus("description");
								}}
								className="shrink-0 text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
							>
								<X aria-hidden="true" className="size-3.5" />
							</button>
						) : null}
					</span>
					<Button
						type="button"
						variant="link"
						size="sm"
						className="h-auto px-0"
						onClick={() => {
							focusesStage.current = true;
							setChangingLink(true);
						}}
					>
						Alterar
					</Button>
				</div>
			) : (
				<>
					<ControlledSelect
						control={form.control}
						name="stage"
						label="Seção"
						items={findingStageLabels}
						required
					/>

					{referenceLabel ? (
						<ControlledSelect
							control={form.control}
							name="reference"
							label={referenceLabel}
							items={references}
							placeholder={hasReferences ? "Seção inteira" : "Nada a vincular"}
							disabled={!hasReferences}
						/>
					) : null}
				</>
			)}

			<ControlledTextarea
				control={form.control}
				name="description"
				label="Descrição"
				placeholder="O que o projetista precisa corrigir"
				maxLength={2000}
				required
			/>

			<ControlledInput
				control={form.control}
				name="standardItem"
				label="Item da norma"
				placeholder="DIS-NOR-053, item 6.27.3"
				maxLength={255}
			/>

			<div className="flex justify-end gap-2">
				<Button type="button" variant="ghost" onClick={onCancel}>
					Cancelar
				</Button>

				<Button type="submit" variant="outline" disabled={isPending}>
					{isEditing ? "Salvar Apontamento" : "Registrar Apontamento"}
				</Button>
			</div>
		</form>
	);
};
