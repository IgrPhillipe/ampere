import { SectionHeading } from "@components/SectionHeading";
import { Skeleton } from "@components/ui/skeleton";
import { padCount } from "@features/shared";
import type { Calculation } from "@services/calculation";
import type { GroupValidation } from "@services/consumer-units";
import type { SubmissionChecklist } from "@services/submission";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import type { ReactNode } from "react";

import { AttentionDot } from "../ProjectSectionNav";

const Line = ({ done, children }: { done: boolean; children: ReactNode }) => (
	<li className="flex items-center gap-3 border-b border-border-soft py-2.5 text-sm text-foreground">
		{done ? (
			<Check aria-hidden="true" className="size-4 shrink-0" />
		) : (
			// Centered in the check's box, so the text of every line starts at the same place.
			<span className="flex size-4 shrink-0 items-center justify-center">
				<AttentionDot />
			</span>
		)}
		{children}
	</li>
);

interface SubmissionChecksProps {
	projectId: string;
	checklist?: SubmissionChecklist;
	validation?: GroupValidation;
	calculation?: Calculation | null;
	/** While any of the three queries is still on its way. */
	isLoading?: boolean;
}

/** What the automatic checks already settled about the submission, for the analyst's first look. */
export const SubmissionChecks = ({
	projectId,
	checklist,
	validation,
	calculation,
	isLoading = false,
}: SubmissionChecksProps) => {
	const missing = checklist?.items.filter((item) => !item.completed).length;
	const pending = validation?.pendingCount;
	const warnings = calculation?.warningsCount;

	const unavailable =
		!isLoading &&
		missing === undefined &&
		pending === undefined &&
		warnings === undefined;

	return (
		<section aria-labelledby="conferencias-envio-titulo">
			<SectionHeading id="conferencias-envio-titulo">
				Conferências do Envio
			</SectionHeading>
			{isLoading ? (
				<div aria-busy="true" className="mt-2 flex flex-col gap-2 py-2.5">
					<Skeleton className="h-5 w-48" />
					<Skeleton className="h-5 w-56" />
				</div>
			) : null}
			{unavailable ? (
				<p className="mt-2 py-2.5 text-sm text-muted-foreground">
					Não foi possível carregar as conferências do envio.
				</p>
			) : null}
			<ul className="mt-2 flex flex-col">
				{missing === undefined ? null : (
					<Line done={missing === 0}>
						{missing === 0
							? "Checklist completo"
							: `${padCount(missing)} ${missing === 1 ? "item do checklist pendente" : "itens do checklist pendentes"}`}
					</Line>
				)}
				{pending === undefined ? null : (
					<Line done={pending === 0}>
						{pending === 0
							? "Sem pendências de unidades"
							: `${padCount(pending)} ${pending === 1 ? "pendência nas unidades" : "pendências nas unidades"}`}
					</Line>
				)}
				{warnings === 0 ? (
					<Line done>Verificação automática sem alertas</Line>
				) : warnings ? (
					<Line done={false}>
						<Link
							to="/projetos/$id/calculo"
							params={{ id: projectId }}
							className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
						>
							{padCount(warnings)}{" "}
							{warnings === 1
								? "alerta da verificação automática"
								: "alertas da verificação automática"}
							<ArrowRight aria-hidden="true" className="size-3.5" />
						</Link>
					</Line>
				) : null}
			</ul>
		</section>
	);
};
