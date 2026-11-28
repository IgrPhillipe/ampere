import { EmptyState } from "@components/EmptyState";
import { SectionHeading } from "@components/SectionHeading";
import { Button } from "@components/ui/button";
import { useZodForm } from "@features/shared";
import { useRunCalculation } from "@services/calculation";
import {
	type ConsumerUnitGroup,
	type ConsumerUnitGroupPayload,
	type GroupKind,
	useCreateConsumerUnitGroup,
	useGetConsumerUnitGroupList,
	useGetConsumerUnitGroupValidation,
} from "@services/consumer-units";
import { useGetFindingList } from "@services/project-review";
import { useGetProject } from "@services/projects";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, CircleAlert, Layers, Plus } from "lucide-react";
import { useCallback, useState } from "react";
import { useWatch } from "react-hook-form";

import {
	AttentionDot,
	ConsumerUnitGroupsTable,
	GroupSheet,
	type OpenedGroup,
	StageFindingsNotice,
	StepFooter,
	StepLayout,
	useFindingRegistrar,
	useSectionLayout,
	useWorkspaceReviewing,
	ValidationPanel,
} from "../../components";
import {
	GROUP_USAGE_TYPES,
	getUnitsPendingAttention,
	stageFindingsOf,
} from "../../constants";
import { useProjectDetailActions, useProjectPermissions } from "../../hooks";
import { type NewGroupFormValues, newGroupSchema } from "../../schemas";

const pendingCounterId = "unidades-pendencias";

const newGroupLoad: Record<
	GroupKind,
	(values: NewGroupFormValues) => Partial<ConsumerUnitGroupPayload>
> = {
	RESIDENTIAL: ({ load, connectionType }) => ({
		unitLoadKw: load,
		connectionType,
	}),
	LOAD: () => ({ items: [] }),
	EV_CHARGING: ({ load }) => ({ powerPerPointKw: load }),
};

/** The back refuses a three-phase apartment without loads, so it opens unsaved. */
const threePhaseDraft = (values: NewGroupFormValues): ConsumerUnitGroup => ({
	id: "novo",
	kind: "RESIDENTIAL",
	name: values.name,
	quantity: values.quantity,
	status: "MISSING_DATA",
	issues: [],
	summary: "Apartamento trifásico: detalhe as cargas de uma unidade.",
	declaredLoadKw: 0,
	connectionType: "THREE_PHASE",
	loads: [],
});

interface ConsumerUnitsPageProps {
	projectId: string;
}

export const ConsumerUnitsPage = ({ projectId }: ConsumerUnitsPageProps) => {
	const navigate = useNavigate();
	const projectQuery = useGetProject(projectId);
	const groupsQuery = useGetConsumerUnitGroupList(projectId);
	const validationQuery = useGetConsumerUnitGroupValidation(projectId);
	const createGroup = useCreateConsumerUnitGroup(projectId);
	const run = useRunCalculation();
	const registrar = useFindingRegistrar();
	const reviewing = useWorkspaceReviewing();
	const layout = useSectionLayout();

	const [isAdding, setIsAdding] = useState(false);
	const [opened, setOpened] = useState<OpenedGroup | null>(null);

	const form = useZodForm(newGroupSchema, {
		name: "",
		usageType: undefined,
		quantity: undefined,
		load: null,
		connectionType: "SINGLE_PHASE",
	});

	// `form.watch` is memoized by the React Compiler.
	const usageType = useWatch({ control: form.control, name: "usageType" });
	const [newName, newQuantity] = useWatch({
		control: form.control,
		name: ["name", "quantity"],
	});
	const isNewGroupFilled =
		newName.trim() !== "" && usageType !== undefined && Boolean(newQuantity);
	const project = projectQuery.data?.data;
	const findingsQuery = useGetFindingList(projectId, {
		enabled: project?.status === "REJECTED",
	});
	const stageFindings = stageFindingsOf(
		findingsQuery.data?.data,
		project,
		"CONSUMER_UNITS",
	);
	const groups = groupsQuery.data?.data ?? [];
	const validation = validationQuery.data?.data;
	const canCalculate = validation?.canCalculate ?? false;
	const pendingAttention = getUnitsPendingAttention(validation);
	const { canEdit } = useProjectPermissions(project);
	// Whoever reviews only reads, the manager on a rejected project included.
	const isEditable = canEdit && !reviewing;
	const { respondFindings: canRespond } = useProjectDetailActions({
		status: project?.status,
		ownerId: project?.ownerId,
	});
	const hasError =
		projectQuery.isError || groupsQuery.isError || validationQuery.isError;

	const openGroup = useCallback(
		(group: ConsumerUnitGroup) => setOpened({ group }),
		[],
	);

	const startAdding = () => {
		form.reset();
		setIsAdding(true);
	};

	const cancelAdding = () => {
		form.reset();
		setIsAdding(false);
	};

	const saveNewGroup = (values: NewGroupFormValues) => {
		const { kind, usage } = GROUP_USAGE_TYPES[values.usageType];

		// The row keeps the name and quantity until the draft is saved.
		if (kind === "RESIDENTIAL" && values.connectionType === "THREE_PHASE") {
			setOpened({
				group: threePhaseDraft(values),
				focusField: "loads[0].description",
				draft: true,
			});
			return;
		}

		createGroup.mutate(
			{
				projectId,
				payload: {
					kind,
					usage,
					name: values.name,
					quantity: values.quantity,
					...newGroupLoad[kind](values),
				},
			},
			{
				onSuccess: ({ data: group }) => {
					cancelAdding();
					setOpened({ group, focusField: group.issues[0]?.field });
				},
			},
		);
	};

	return (
		<>
			{/* The analyst follows the findings in their own column. */}
			{reviewing ? null : (
				<StageFindingsNotice
					projectId={projectId}
					findings={stageFindings}
					references={Object.fromEntries(
						groups.map((group) => [group.id, group.name]),
					)}
					className="my-6"
				/>
			)}

			<form
				noValidate
				onSubmit={form.handleSubmit(saveNewGroup)}
				className="flex flex-1 flex-col"
			>
				{hasError ? (
					<div className="flex-1 px-6 py-8 md:px-8">
						<EmptyState
							title="Não foi possível carregar as unidades do projeto"
							description="Verifique sua conexão e tente novamente."
							icon={CircleAlert}
							action={
								<Button
									type="button"
									variant="outline"
									onClick={() => {
										void projectQuery.refetch();
										void groupsQuery.refetch();
										void validationQuery.refetch();
									}}
								>
									Tentar Novamente
								</Button>
							}
						/>
					</div>
				) : (
					<StepLayout
						layout={layout}
						panelOrder="before"
						context={
							pendingAttention ? (
								<div className="flex items-start gap-2 text-sm">
									<AttentionDot className="mt-1.5" />
									<p className="flex flex-col">
										<span className="text-foreground">
											{pendingAttention.title}
										</span>
										{(pendingAttention.details ?? []).map((detail) => (
											<span key={detail} className="text-muted-foreground">
												{detail}
											</span>
										))}
									</p>
								</div>
							) : undefined
						}
						panel={
							<ValidationPanel
								groups={groups}
								validation={validation}
								isLoading={validationQuery.isPending || groupsQuery.isPending}
								counterId={pendingCounterId}
								onOpenIssue={(group, issue) =>
									setOpened({ group, focusField: issue.field })
								}
							/>
						}
					>
						<section
							aria-labelledby="grupos-titulo"
							className="min-w-0 px-6 py-8 md:px-10"
						>
							<SectionHeading
								id="grupos-titulo"
								actions={
									isEditable ? (
										<Button
											type="button"
											variant="link"
											size="sm"
											className="h-auto px-0"
											onClick={startAdding}
											disabled={isAdding}
										>
											<Plus aria-hidden="true" />
											Adicionar Grupo
										</Button>
									) : null
								}
							>
								Grupos de Unidades
							</SectionHeading>

							{registrar.onGroup && groups.length > 0 ? (
								<p className="mt-3 text-sm text-muted-foreground">
									Selecione um grupo para ver os dados e registrar um
									apontamento vinculado a ele.
								</p>
							) : null}

							<ConsumerUnitGroupsTable
								groups={groups}
								findings={stageFindings}
								totalLoadKw={validation?.totalDeclaredLoadKw ?? 0}
								isLoading={groupsQuery.isPending}
								onOpenGroup={openGroup}
								newGroupControl={isAdding ? form.control : undefined}
								newGroupUsageType={usageType}
								empty={
									<div className="mt-5">
										<EmptyState
											title="Nenhum grupo cadastrado"
											description={
												isEditable
													? "Cadastre os apartamentos, as áreas comuns e a recarga de veículos do projeto."
													: "O projeto foi enviado sem grupos de unidades."
											}
											icon={Layers}
											action={
												isEditable ? (
													<Button
														type="button"
														variant="outline"
														onClick={startAdding}
													>
														<Plus aria-hidden="true" />
														Adicionar Grupo
													</Button>
												) : undefined
											}
										/>
									</div>
								}
							/>
						</section>
					</StepLayout>
				)}

				{isEditable ? (
					<StepFooter
						previous={{
							label: "Dados da Edificação",
							onClick: () =>
								void navigate({
									to: "/projetos/$id/dados",
									params: { id: projectId },
								}),
						}}
					>
						{isAdding ? (
							<>
								<Button type="button" variant="link" onClick={cancelAdding}>
									Cancelar
								</Button>

								<Button
									type="submit"
									disabled={!isNewGroupFilled || createGroup.isPending}
								>
									{createGroup.isPending ? "Salvando..." : "Salvar Grupo"}
									<ArrowRight aria-hidden="true" />
								</Button>
							</>
						) : (
							<Button
								type="button"
								disabled={!canCalculate || run.isPending}
								aria-describedby={canCalculate ? undefined : pendingCounterId}
								onClick={() =>
									run.mutate(projectId, {
										onSuccess: () =>
											void navigate({
												to: "/projetos/$id/calculo",
												params: { id: projectId },
											}),
									})
								}
							>
								{run.isPending ? "Calculando..." : "Calcular Demanda"}
								<ArrowRight aria-hidden="true" />
							</Button>
						)}
					</StepFooter>
				) : null}
			</form>

			<GroupSheet
				projectId={projectId}
				readOnly={!isEditable}
				opened={opened}
				onClose={() => setOpened(null)}
				onCreated={cancelAdding}
				onCreateFinding={registrar.onGroup}
				respondableFindings={canRespond ? stageFindings : undefined}
			/>
		</>
	);
};
