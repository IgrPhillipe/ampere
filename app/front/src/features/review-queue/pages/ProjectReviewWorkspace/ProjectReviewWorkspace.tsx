import { ConclusionField } from "@components/ConclusionField";
import { Skeleton } from "@components/ui/skeleton";
import {
	buildFindingReferenceOptions,
	type ProjectSectionKey,
	ProjectWorkspace,
	projectStatusLabels,
	sectionStage,
	useProjectDetailActions,
} from "@features/projects";
import { padCount, useAuthStore } from "@features/shared";
import { getHttpStatus } from "@lib/api-error";
import { useGetLatestCalculation } from "@services/calculation";
import { useGetConsumerUnitGroupList } from "@services/consumer-units";
import {
	type Finding,
	type FindingResolution,
	type ReviewDecision,
	useCreateFinding,
	useDecideProjectReview,
	useDeleteFinding,
	useGetFindingList,
	useOpenProjectReview,
	useResolveFinding,
	useUpdateFinding,
} from "@services/project-review";
import { useGetProject } from "@services/projects";
import { useGetSubmission } from "@services/submission";
import { useNavigate } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
	DecisionDialog,
	DecisionFooter,
	FindingsPanel,
	getDecisionAvailability,
	isDraftFinding,
	toFindingPayload,
} from "../../components";
import { checkToFindingValues } from "../../constants";
import { useFindingEditor } from "../../hooks";
import type { FindingFormValues } from "../../schemas";
import type { FindingOutcome } from "../../types";

/** Sections without a conclusion of their own, where the triage takes the green field. */
const TRIAGE_SECTIONS: ProjectSectionKey[] = ["overview"];

interface ProjectReviewWorkspaceProps {
	projectId: string;
}

/** The project page as the analyst sees it: the sections, plus the findings and the decision. */
export const ProjectReviewWorkspace = ({
	projectId,
}: ProjectReviewWorkspaceProps) => {
	const navigate = useNavigate();
	const project = useGetProject(projectId).data?.data;
	const isUnderReview = project?.status === "UNDER_REVIEW";
	const userId = useAuthStore((state) => state.user?.id);
	const holdsProject =
		isUnderReview && !!project?.reviewerId && project.reviewerId === userId;

	const review = useOpenProjectReview();
	const { mutate: openReview } = review;

	// Only the responsible analyst opens the review; the API refuses everybody else.
	useEffect(() => {
		if (holdsProject) openReview(projectId);
	}, [openReview, holdsProject, projectId]);

	const isConsulting =
		(isUnderReview && !holdsProject) || getHttpStatus(review.error) === 403;
	const actions = useProjectDetailActions({
		status: project?.status,
		ownerId: project?.ownerId,
		holdsReview: review.isSuccess,
	});

	const findingsQuery = useGetFindingList(projectId);
	const calculationQuery = useGetLatestCalculation(projectId);
	const groupsQuery = useGetConsumerUnitGroupList(projectId);
	const submissionQuery = useGetSubmission(projectId);

	const findings = findingsQuery.data?.data;
	const calculation = calculationQuery.data?.data;

	const createMutation = useCreateFinding();
	const updateMutation = useUpdateFinding();
	const deleteMutation = useDeleteFinding();
	const resolveMutation = useResolveFinding();
	const decideMutation = useDecideProjectReview();

	const findingEditor = useFindingEditor();
	const { editor } = findingEditor;
	const [decision, setDecision] = useState<ReviewDecision | null>(null);
	const [outcome, setOutcome] = useState<FindingOutcome>();
	const report = (kind: FindingOutcome["kind"], findingId: string) =>
		setOutcome((current) => ({
			kind,
			findingId,
			key: (current?.key ?? 0) + 1,
		}));

	const referenceOptions = buildFindingReferenceOptions({
		groups: groupsQuery.data?.data ?? [],
		steps: calculation?.steps ?? [],
		checklistItems: submissionQuery.data?.data.items ?? [],
	});

	const availability = getDecisionAvailability(findings ?? []);
	const attention = (findings ?? [])
		.filter(isDraftFinding)
		.reduce<Partial<Record<Finding["stage"], number>>>((counts, finding) => {
			counts[finding.stage] = (counts[finding.stage] ?? 0) + 1;

			return counts;
		}, {});

	const saveFinding = (values: FindingFormValues) => {
		const payload = toFindingPayload(values, referenceOptions);

		if (editor.mode === "edit") {
			updateMutation.mutate(
				{ projectId, findingId: editor.findingId, payload },
				{ onSuccess: findingEditor.reset },
			);
		} else {
			createMutation.mutate(
				{ projectId, payload },
				{
					onSuccess: (response) => {
						findingEditor.reset();
						if (response) report("created", response.data.id);
					},
				},
			);
		}
	};

	// Nothing typed is thrown away: an edit, or a new finding filled in, has to be saved or canceled first.
	const holdsWork = editor.mode === "edit" || findingEditor.hasDraft;
	const keepWork = () => {
		toast.info(
			"Salve ou cancele o apontamento em andamento antes de abrir outro.",
		);
	};

	const startLinked = (values: Partial<FindingFormValues>) => {
		if (holdsWork) return keepWork();
		findingEditor.startLinked(values);
	};

	const editFinding = (finding: Finding) => {
		const isOpen = editor.mode === "edit" && editor.findingId === finding.id;
		if (holdsWork && !isOpen) return keepWork();
		findingEditor.edit(finding);
	};

	const removeFinding = (finding: Finding) =>
		deleteMutation.mutate(
			{ projectId, findingId: finding.id },
			{
				onSuccess: () => {
					if (editor.mode === "edit" && editor.findingId === finding.id) {
						findingEditor.reset();
					}
					report("deleted", finding.id);
				},
			},
		);

	const resolveFinding = (finding: Finding, resolution: FindingResolution) =>
		resolveMutation.mutate(
			{ projectId, findingId: finding.id, resolution },
			{
				onSuccess: () =>
					report(resolution === "ACCEPT" ? "accepted" : "reopened", finding.id),
			},
		);

	const confirmDecision = (chosen: ReviewDecision, opinion: string) =>
		decideMutation.mutate(
			{ projectId, decision: chosen, opinion },
			{
				onSuccess: () => {
					setDecision(null);
					void navigate({ to: "/projetos" });
				},
			},
		);

	const pendingId = deleteMutation.isPending
		? deleteMutation.variables?.findingId
		: resolveMutation.isPending
			? resolveMutation.variables?.findingId
			: undefined;

	const closedMessage =
		project && !isUnderReview
			? `Análise Concluída: Projeto ${projectStatusLabels[project.status]}`
			: undefined;

	return (
		<ProjectWorkspace
			projectId={projectId}
			reviewing
			breadcrumbRoot={{ label: "Projetos", to: "/projetos" }}
			metrics={[
				{
					label: "Apontamentos",
					// Without the list the figure is unknown, and the column offers the retry.
					value: findingsQuery.isError ? undefined : findings ? (
						`${padCount(availability.blockingCount)} ${availability.blockingCount === 1 ? "bloqueante" : "bloqueantes"}`
					) : (
						<Skeleton className="h-5 w-24" />
					),
					caption: findings
						? `${padCount(availability.pendingCount)} ${availability.pendingCount === 1 ? "pendente" : "pendentes"}`
						: undefined,
				},
			]}
			attention={{
				data: attention.PROJECT_DATA,
				units: attention.CONSUMER_UNITS,
				calculation: attention.CALCULATION,
				documents: attention.DOCUMENTS,
			}}
			notices={
				isConsulting ? (
					<p
						role="status"
						className="flex items-center gap-3 border-b border-border px-6 py-3 text-sm md:px-10"
					>
						<Lock
							aria-hidden="true"
							className="size-4 shrink-0 text-faint-foreground"
						/>
						<span>
							{project?.reviewerName
								? `Em análise por ${project.reviewerName}.`
								: "Projeto sem analista responsável."}{" "}
							Você pode consultar o projeto, mas só o responsável registra
							apontamentos e decide.
						</span>
					</p>
				) : null
			}
			aside={(section, placement) => (
				<FindingsPanel
					placement={placement}
					conclusion={
						placement === "side" &&
						TRIAGE_SECTIONS.includes(section) &&
						calculation ? (
							<ConclusionField
								label="Triagem automática"
								value={padCount(calculation.warningsCount)}
								caption={
									calculation.warningsCount === 1
										? "Alerta para conferência humana"
										: "Alertas para conferência humana"
								}
							/>
						) : undefined
					}
					findings={findings}
					isLoading={findingsQuery.isPending}
					isError={findingsQuery.isError}
					onRetry={() => void findingsQuery.refetch()}
					editable={actions.createFindings}
					project={project}
					editor={editor}
					currentStage={sectionStage(section)}
					autoFocusForm={findingEditor.autoFocus}
					outcome={outcome}
					onStart={findingEditor.start}
					referenceOptions={referenceOptions}
					isSaving={createMutation.isPending || updateMutation.isPending}
					pendingId={pendingId}
					onSubmit={saveFinding}
					onCancelEdit={findingEditor.reset}
					onEdit={editFinding}
					onDraftChange={findingEditor.change}
					onDelete={removeFinding}
					onResolve={resolveFinding}
				/>
			)}
			footer={
				<DecisionFooter
					availability={availability}
					canDecide={actions.decide && findings !== undefined}
					closedMessage={closedMessage}
					onDecide={setDecision}
					className="border-t border-border"
				/>
			}
			registrar={
				actions.createFindings
					? {
							onCheck: (check) => startLinked(checkToFindingValues(check)),
							onGroup: (group) =>
								startLinked({
									stage: "CONSUMER_UNITS",
									reference: group.id,
								}),
							onDocument: (document) =>
								startLinked({
									stage: "DOCUMENTS",
									reference: document.type,
								}),
						}
					: undefined
			}
		>
			<DecisionDialog
				decision={decision}
				pendingCount={availability.pendingCount}
				reservations={availability.reservations}
				referenceOptions={referenceOptions}
				isPending={decideMutation.isPending}
				onOpenChange={(open) => {
					if (!open) setDecision(null);
				}}
				onConfirm={confirmDecision}
			/>
		</ProjectWorkspace>
	);
};
