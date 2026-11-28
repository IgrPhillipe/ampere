import { ExpandableText } from "@components/ExpandableText";
import { Badge } from "@components/ui/badge";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@components/ui/dialog";
import { formatDate, padCount } from "@features/shared";
import { cn } from "@lib/utils";
import type { Finding } from "@services/project-review";
import {
	type ComponentProps,
	type CSSProperties,
	type ReactNode,
	useState,
} from "react";

import {
	findingSeverityBadgeVariants,
	findingSeverityLabels,
	findingStageLabels,
	findingStatusBadgeVariants,
	findingStatusLabelOf,
} from "../../constants";

interface MetaCellProps {
	label: string;
	children: ReactNode;
	className?: string;
}

/** Same square as the project header metrics, so a finding reads like the project. */
const MetaCell = ({ label, children, className }: MetaCellProps) => (
	<div
		className={cn(
			"flex min-w-0 flex-col gap-1.5 bg-card py-3 last:odd:col-span-2 sm:last:odd:col-span-1",
			className,
		)}
	>
		<dt className="font-mono text-2xs tracking-[0.11em] text-faint-foreground uppercase">
			{label}
		</dt>
		<dd className="font-mono text-sm break-words text-foreground">
			{children}
		</dd>
	</div>
);

interface FindingSummaryProps {
	finding: Finding;
	reference: string | null;
	/** A draft has no submission yet. */
	showVersion?: boolean;
	descriptionId?: string;
	/** An adjustment the approval left unresolved. */
	reservation?: boolean;
	/** `dialog` leaves the item to the dialog header; `inline` shows it and boxes the squares. */
	variant?: "dialog" | "inline";
}

/** Badges, then what to fix, then who asked, when and in which submission. */
export const FindingSummary = ({
	finding,
	reference,
	showVersion = true,
	descriptionId,
	reservation = false,
	variant = "dialog",
}: FindingSummaryProps) => {
	const cells = [
		{
			label: "Analista",
			value: (
				<span className="font-sans">
					{finding.authorName ?? "Não informado"}
				</span>
			),
		},
		{
			label: "Registrado em",
			value: (
				<time dateTime={finding.createdAt}>
					{formatDate(finding.createdAt)}
				</time>
			),
		},
		...(showVersion
			? [{ label: "Envio", value: `${finding.version}º envio` }]
			: []),
		...(finding.standardItem
			? [{ label: "Item da norma", value: finding.standardItem }]
			: []),
	];

	return (
		<>
			<div className="flex flex-wrap items-center gap-2">
				<Badge variant={findingSeverityBadgeVariants[finding.severity]}>
					{findingSeverityLabels[finding.severity]}
				</Badge>
				<Badge variant={findingStatusBadgeVariants[finding.status]}>
					{findingStatusLabelOf(finding, { reservation })}
				</Badge>
			</div>

			<div className="flex flex-col gap-1.5">
				{variant === "inline" ? (
					<p className="text-sm text-faint-foreground">
						{findingStageLabels[finding.stage]}
						{reference ? `: ${reference}` : null}
					</p>
				) : null}
				<p
					id={descriptionId}
					className="text-base leading-snug font-medium break-words whitespace-pre-line text-foreground"
				>
					{finding.description}
				</p>
			</div>

			<dl
				style={
					{
						"--meta-columns": `repeat(${cells.length}, minmax(0, 1fr))`,
					} as CSSProperties
				}
				className={cn(
					"grid grid-cols-2 gap-px bg-border sm:grid-cols-(--meta-columns)",
					variant === "dialog"
						? "-mx-6 border-y border-border"
						: "rounded-xs border border-border",
				)}
			>
				{cells.map((cell) => (
					<MetaCell
						key={cell.label}
						label={cell.label}
						className={variant === "dialog" ? "px-6" : "px-4"}
					>
						{cell.value}
					</MetaCell>
				))}
			</dl>
		</>
	);
};

interface FindingAnswerProps {
	title: string;
	/** What the designer wrote; the fallback explains an answer without text. */
	text?: string | null;
	fallback?: string;
	respondedAt?: string | null;
	className?: string;
}

export const FindingAnswer = ({
	title,
	text,
	fallback,
	respondedAt,
	className,
}: FindingAnswerProps) => {
	const content = text || fallback;
	if (!content) return null;

	return (
		<section
			className={cn(
				"flex flex-col gap-2 rounded-xs bg-muted px-4 py-3",
				className,
			)}
		>
			<div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
				<h4 className="font-mono text-2xs tracking-[0.11em] text-faint-foreground uppercase">
					{title}
				</h4>
				{respondedAt ? (
					<time
						dateTime={respondedAt}
						className="font-mono text-xs text-muted-foreground"
					>
						{formatDate(respondedAt)}
					</time>
				) : null}
			</div>
			{text ? (
				<ExpandableText text={text} />
			) : (
				<p className="text-sm text-muted-foreground">{fallback}</p>
			)}
		</section>
	);
};

interface FindingRowProps {
	finding: Finding;
	reference: string | null;
	/** Position in the list, shown in mono like the Figma's numbered findings. */
	index?: number;
	/** A draft has no submission yet. */
	showVersion?: boolean;
	/** An adjustment the approval left unresolved. */
	reservation?: boolean;
	isSelected?: boolean;
	onOpen: (finding: Finding) => void;
	/** Text links under the finding, outside the button that opens it. */
	actions?: ReactNode;
	/** Lets the list move focus to the row, as after registering it. */
	id?: string;
}

/** One line per finding in a list; the details and the actions open in a dialog. */
export const FindingRow = ({
	finding,
	reference,
	index,
	showVersion = true,
	reservation = false,
	isSelected = false,
	onOpen,
	actions,
	id,
}: FindingRowProps) => (
	<li
		id={id}
		tabIndex={id ? -1 : undefined}
		className="flex gap-3 border-b border-border py-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
	>
		{index === undefined ? null : (
			<span
				aria-hidden="true"
				className="w-6 shrink-0 pt-px font-mono text-sm text-foreground"
			>
				{padCount(index)}
			</span>
		)}
		<div className="flex min-w-0 flex-1 flex-col gap-3">
			<button
				type="button"
				onClick={() => onOpen(finding)}
				className={cn(
					"group/finding -mx-2 -my-1 flex flex-col gap-2 px-2 py-1 text-left transition-colors hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
					isSelected && "bg-surface-hover",
				)}
			>
				<span className="flex w-full items-center justify-between gap-3">
					<span className="flex flex-wrap items-center gap-x-3 gap-y-1">
						<Badge variant={findingSeverityBadgeVariants[finding.severity]}>
							{findingSeverityLabels[finding.severity]}
						</Badge>
						<Badge variant="neutral">
							{findingStatusLabelOf(finding, { reservation })}
						</Badge>
					</span>
					{showVersion ? (
						<span className="shrink-0 font-mono text-2xs tracking-[0.11em] text-faint-foreground uppercase">
							{finding.version}º envio
						</span>
					) : null}
				</span>
				<span className="line-clamp-3 text-sm text-foreground group-hover/finding:underline group-hover/finding:decoration-current/40 group-hover/finding:underline-offset-4">
					{finding.description}
				</span>
				<span className="text-xs text-faint-foreground">
					{findingStageLabels[finding.stage]}
					{reference ? `: ${reference}` : null}
				</span>
			</button>
			{actions ? (
				<div className="flex flex-wrap items-center gap-x-5 gap-y-2">
					{actions}
				</div>
			) : null}
		</div>
	</li>
);

interface FindingDialogProps {
	finding: Finding | undefined;
	referenceOf: (finding: Finding) => string | null;
	/** Where the focus goes on close; see the Base UI dialog popup. */
	finalFocus?: ComponentProps<typeof DialogContent>["finalFocus"];
	onClose: () => void;
	children: (finding: Finding) => ReactNode;
}

export const FindingDialog = ({
	finding,
	referenceOf,
	finalFocus,
	onClose,
	children,
}: FindingDialogProps) => {
	// Keeps the last finding on screen while the dialog fades out.
	const [shown, setShown] = useState(finding);
	if (finding && finding !== shown) setShown(finding);

	const reference = shown ? referenceOf(shown) : null;

	return (
		<Dialog
			open={finding !== undefined}
			onOpenChange={(open) => {
				if (!open) onClose();
			}}
		>
			<DialogContent
				finalFocus={finalFocus}
				className="max-h-[85vh] gap-0 overflow-y-auto bg-card p-0 sm:max-w-xl"
			>
				<DialogHeader className="border-b border-border px-6 py-5 pr-12 text-left">
					<DialogTitle className="font-heading text-lg">
						Apontamento
					</DialogTitle>
					<DialogDescription>
						{shown
							? `${findingStageLabels[shown.stage]}${reference ? `: ${reference}` : ""}`
							: null}
					</DialogDescription>
				</DialogHeader>
				<div className="px-6 py-5">{shown ? children(shown) : null}</div>
			</DialogContent>
		</Dialog>
	);
};
