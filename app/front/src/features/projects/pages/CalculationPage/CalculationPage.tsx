import { EmptyState } from "@components/EmptyState";
import { Button } from "@components/ui/button";
import {
	useGetLatestCalculation,
	useRunCalculation,
} from "@services/calculation";
import { useGetConsumerUnitGroupValidation } from "@services/consumer-units";
import { useGetFindingList } from "@services/project-review";
import { useGetProject } from "@services/projects";
import { useNavigate } from "@tanstack/react-router";
import {
	ArrowLeft,
	ArrowRight,
	Calculator,
	CircleAlert,
	RefreshCw,
} from "lucide-react";

import {
	AutomaticVerification,
	CalculationSteps,
	DimensioningList,
	LoadComposition,
	StageFindingsNotice,
	StepFooter,
	StepLayout,
	TraceabilityPanel,
	useFindingRegistrar,
	useWorkspaceReviewing,
} from "../../components";
import { stageFindingsOf } from "../../constants";
import { useProjectPermissions } from "../../hooks";

interface CalculationPageProps {
	projectId: string;
}

export const CalculationPage = ({ projectId }: CalculationPageProps) => {
	const navigate = useNavigate();
	const projectQuery = useGetProject(projectId);
	const validationQuery = useGetConsumerUnitGroupValidation(projectId);
	const latestQuery = useGetLatestCalculation(projectId);
	const run = useRunCalculation();
	const registrar = useFindingRegistrar();
	const reviewing = useWorkspaceReviewing();
	const project = projectQuery.data?.data;
	const findingsQuery = useGetFindingList(projectId, {
		enabled: project?.status === "REJECTED",
	});
	const stageFindings = stageFindingsOf(
		findingsQuery.data?.data,
		project,
		"CALCULATION",
	);
	const validation = validationQuery.data?.data;
	const permissions = useProjectPermissions(project);
	// Whoever reviews only reads, the manager on a rejected project included.
	const isEditable = permissions.canEdit && !reviewing;
	const canRecalculate = permissions.canRecalculate && !reviewing;
	const canCalculate = validation?.canCalculate ?? false;

	const result = latestQuery.data?.data;
	const neverCalculated = latestQuery.data === null;
	const outdated = canRecalculate && result?.outdated === true;
	const isBlocked =
		isEditable && validation !== undefined && !canCalculate && !result;
	const hasError =
		projectQuery.isError || validationQuery.isError || latestQuery.isError;
	const isLoading = latestQuery.isPending && !hasError;

	const calculate = () => run.mutate(projectId);

	const backToUnits = () =>
		void navigate({ to: "/projetos/$id/unidades", params: { id: projectId } });

	const retry = () => {
		void projectQuery.refetch();
		void validationQuery.refetch();
		void latestQuery.refetch();
	};

	return (
		<div className="flex flex-1 flex-col">
			{outdated ? (
				<div
					role="status"
					className="mx-6 mt-5 flex flex-wrap items-center gap-x-3 gap-y-1.5 md:mx-10"
				>
					<span
						aria-hidden="true"
						className="size-1.5 shrink-0 rounded-full bg-attention"
					/>
					<p className="text-sm text-foreground">
						{result?.changedTables?.length
							? `Tabelas atualizadas: ${result.changedTables.join(", ")}. `
							: "Os dados do projeto mudaram depois deste cálculo. "}
						Recalcule para atualizar a memória e o memorial.
					</p>
					<Button
						type="button"
						variant="link"
						size="sm"
						className="h-auto px-0"
						disabled={!canCalculate || run.isPending}
						onClick={calculate}
					>
						<RefreshCw aria-hidden="true" />
						{run.isPending ? "Recalculando..." : "Recalcular"}
					</Button>
				</div>
			) : null}

			{/* The analyst follows the findings in their own column. */}
			{reviewing ? null : (
				<StageFindingsNotice
					projectId={projectId}
					findings={stageFindings}
					references={Object.fromEntries(
						(result?.steps ?? []).map((step) => [step.code, step.title]),
					)}
					className="my-6"
				/>
			)}

			{isBlocked ? (
				<div className="flex-1 px-6 py-8 md:px-8">
					<EmptyState
						title="Pendências impedem o cálculo"
						description="Corrija os grupos marcados na seção de unidades consumidoras para calcular a demanda."
						icon={CircleAlert}
						action={
							<Button type="button" variant="outline" onClick={backToUnits}>
								<ArrowLeft aria-hidden="true" />
								Voltar às Unidades
							</Button>
						}
					/>
				</div>
			) : hasError ? (
				<div className="flex-1 px-6 py-8 md:px-8">
					<EmptyState
						title="Não foi possível carregar o cálculo"
						description="Confira o aviso exibido e tente novamente."
						icon={CircleAlert}
						action={
							<Button type="button" variant="outline" onClick={retry}>
								Tentar Novamente
							</Button>
						}
					/>
				</div>
			) : neverCalculated ? (
				<div className="flex-1 px-6 py-8 md:px-8">
					<EmptyState
						title={
							isEditable
								? "Calcule a demanda do projeto"
								: "Este projeto não tem cálculo de demanda"
						}
						description={
							isEditable
								? "O cálculo usa os dados da edificação e as unidades cadastradas. Refaça sempre que mudar esses dados."
								: "O projeto foi enviado sem passar pela memória de cálculo."
						}
						icon={Calculator}
						action={
							isEditable ? (
								<Button
									type="button"
									disabled={!canCalculate || run.isPending}
									onClick={calculate}
								>
									<Calculator aria-hidden="true" />
									{run.isPending ? "Calculando..." : "Calcular Demanda"}
								</Button>
							) : undefined
						}
					/>
				</div>
			) : (
				<StepLayout
					stacks="after"
					wide
					panel={
						<>
							<TraceabilityPanel calculation={result} isLoading={isLoading} />
							<AutomaticVerification
								checks={result?.checks}
								isLoading={isLoading}
								onCreateFinding={registrar.onCheck}
								className="mx-6 mb-8 md:mx-9.5"
							/>
						</>
					}
				>
					<div className="flex min-w-0 flex-col gap-9.5 px-6 py-8 md:px-10">
						{/* The analyst starts at the checks; the designer has them in the panel. */}
						{reviewing ? (
							<AutomaticVerification
								checks={result?.checks}
								isLoading={isLoading}
								onCreateFinding={registrar.onCheck}
							/>
						) : null}
						<CalculationSteps
							steps={result?.steps}
							findings={stageFindings}
							isLoading={isLoading}
						/>
						{reviewing ? (
							<DimensioningList calculation={result} isLoading={isLoading} />
						) : null}
						<LoadComposition
							composition={result?.composition}
							calculatedKva={result?.totals.calculatedKva}
							isLoading={isLoading}
						/>
					</div>
				</StepLayout>
			)}

			{isEditable ? (
				<StepFooter
					previous={{ label: "Unidades Consumidoras", onClick: backToUnits }}
				>
					<Button
						type="button"
						disabled={!result || outdated}
						onClick={() =>
							void navigate({
								to: "/projetos/$id/memorial",
								params: { id: projectId },
							})
						}
					>
						Ir para o Memorial
						<ArrowRight aria-hidden="true" />
					</Button>
				</StepFooter>
			) : null}
		</div>
	);
};
