import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { cn } from "@lib/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { CircleIcon } from "lucide-react";
import { createContext, useContext, useId } from "react";

const radioGroupVariants = cva("", {
	variants: {
		variant: {
			default: "grid w-full gap-3",
			/** Joined options, one row of equal cells: a short choice that reads as a switch. */
			secondary: "grid w-full auto-cols-fr grid-flow-col",
		},
	},
	defaultVariants: { variant: "default" },
});

const radioGroupItemVariants = cva(
	"shrink-0 outline-none transition-[background-color,border-color,color,box-shadow] disabled:cursor-not-allowed disabled:opacity-50",
	{
		variants: {
			variant: {
				default:
					"relative aspect-square size-4 rounded-full border border-input bg-card shadow-sm focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 data-checked:border-primary data-invalid:border-destructive",
				secondary:
					"-ml-px flex h-9 cursor-pointer items-center justify-center border border-border text-sm font-medium text-muted-foreground first:ml-0 hover:text-foreground focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring data-checked:border-foreground data-checked:bg-foreground data-checked:text-background data-invalid:border-destructive",
			},
		},
		defaultVariants: { variant: "default" },
	},
);

type RadioGroupVariant = NonNullable<
	VariantProps<typeof radioGroupVariants>["variant"]
>;

const RadioGroupVariantContext = createContext<RadioGroupVariant>("default");

function RadioGroup({
	className,
	variant = "default",
	...props
}: RadioGroupPrimitive.Props & VariantProps<typeof radioGroupVariants>) {
	return (
		<RadioGroupVariantContext value={variant ?? "default"}>
			<RadioGroupPrimitive
				data-slot="radio-group"
				data-variant={variant}
				className={cn(radioGroupVariants({ variant }), className)}
				{...props}
			/>
		</RadioGroupVariantContext>
	);
}

/** The `secondary` variant shows its children as the option's text, with no indicator. */
function RadioGroupItem({
	className,
	children,
	...props
}: RadioPrimitive.Root.Props) {
	const variant = useContext(RadioGroupVariantContext);
	const textId = useId();
	const secondary = variant === "secondary";

	return (
		<RadioPrimitive.Root
			data-slot="radio-group-item"
			// Inside a `Field` the option would take the field's label; its own text names it.
			aria-labelledby={secondary ? textId : undefined}
			className={cn(radioGroupItemVariants({ variant }), className)}
			{...props}
		>
			{secondary ? (
				<span id={textId}>{children}</span>
			) : (
				<RadioPrimitive.Indicator
					data-slot="radio-group-indicator"
					className="flex items-center justify-center"
				>
					<CircleIcon className="absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 fill-primary text-primary" />
				</RadioPrimitive.Indicator>
			)}
		</RadioPrimitive.Root>
	);
}

export { RadioGroup, RadioGroupItem };
