import { ConclusionField } from "@components/ConclusionField";
import { EmptyState } from "@components/EmptyState";
import { Button } from "@components/ui/button";
import { Skeleton } from "@components/ui/skeleton";
import { padCount } from "@features/shared";
import { cn } from "@lib/utils";
import { calculationKeys } from "@services/calculation";
import { useGetConsumerUnitGroupList } from "@services/consumer-units";
import {
	type Finding,
	projectReviewKeys,
	useRespondFinding,
} from "@services/project-review";
import { useSubmitProject } from "@services/submission";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { CircleAlert } from "lucide-react";
import { useState } from "react";

import {
	NextStepsPanel,
	ProjectFindingsOverview,
	ProjectSummary,
	ResubmissionPanel,
	ReviewOpinion,
	SubmissionChecks,
	useWorkspaceReviewing,
} from "../../components";
import {
	buildFindingReferenceOptions,
	findingTarget,
	isReservation,
	projectVersion,
	sectionPath,
	stageSections,
} from "../../constants";
import { useProjectDetailActions, useProjectWorkspace } from "../../hooks";
import type { FindingResponseValues, ResubmissionValues } from "../../schemas";

interface ProjectOverviewPageProps {
	projectId: string;
}

export const ProjectOverviewPage = ({
	projectId,
}: ProjectOverviewPageProps) => {
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const reviewing = useWorkspaceReviewing();
	const workspace = useProjectWorkspace(projectId);
	const { project, findings, checklist, calculation, permissions } = workspace;
	const groupsQuery = useGetConsumerUnitGroupList(projectId);
	const respondMutation = useRespondFinding();
	const submitMutation = useSubmitProject();
	const [responseEditor, setResponseEditor] = useState<{
		findingId: string;
		status: FindingResponseValues["status"];
	} | null>(null);
	const actions = useProjectDetailActions({
		status: project?.status,
		ownerId: project?.ownerId,
	});

	// Findings only wait on the designer while the project is rejected.
	const showFindings = !reviewing && project?.status === "REJECTED";
	const referenceOptions = buildFindingReferenceOptions({
		groups: groupsQuery.data?.data ?? [],
		steps: calculation?.steps ?? [],
		checklistItems: checklist?.items ?? [],
	});

	const reservations =
		project && findings
			? findings.filter((finding) => isReservation(finding, project))
			: [];

	const openSection = (finding: Finding) =>
		void navigate({
			to: sectionPath(stageSections[finding.stage]),
			params: { id: projectId },
			hash: findingTarget(finding),
		});

	const submitResponse = (values: FindingResponseValues) => {
		if (!responseEditor) return;

		respondMutation.mutate(
			{
				projectId,
				findingId: responseEditor.findingId,
				status: values.status,
				response: values.response || undefined,
			},
			{ onSuccess: () => setResponseEditor(null) },
		);
	};

	const resubmit = ({ changeSummary }: ResubmissionValues) =>
		submitMutation.mutate(
			{ projectId, changeSummary },
			{
				onSuccess: async () => {
					setResponseEditor(null);
					await Promise.all([
						queryClient.invalidateQueries({
							queryKey: projectReviewKeys.findings(projectId),
						}),
						queryClient.invalidateQueries({
							queryKey: calculationKeys.all(),
						}),
					]);
					void navigate({
						to: "/projetos/$id/envio",
						params: { id: projectId },
					});
				},
			},
		);

	const panel = reviewing ? null : actions.resubmit ? (
		checklist?.requiresChangeSummary && project ? (
			<div className="flex flex-col gap-9.5 px-6 py-8 md:px-10">
				<ConclusionField
					label="Apontamentos do analista"
					value={padCount(checklist.unansweredBlocking)}
					caption={
						checklist.unansweredBlocking === 1
							? "Bloqueante sem tratamento"
							: "Bloqueantes sem tratamento"
					}
				/>
				<ResubmissionPanel
					nextVersion={projectVersion(project)}
					unansweredBlocking={checklist.unansweredBlocking}
					canSubmit={checklist.canSubmit}
					isPending={submitMutation.isPending}
					onSubmit={resubmit}
				/>
			</div>
		) : checklist ? null : (
			<div
				role="status"
				aria-label="Carregando o reenvio"
				className="space-y-3 px-6 py-8 md:px-10"
			>
				<Skeleton className="h-5 w-40" />
				<Skeleton className="h-24 w-full" />
				<Skeleton className="h-9 w-full" />
			</div>
		)
	) : project?.status === "UNDER_REVIEW" && project.submittedAt ? (
		<NextStepsPanel project={project} />
	) : null;

	return (
		<div
			className={cn(
				"grid flex-1 content-start",
				panel && "@5xl:grid-cols-[minmax(0,1fr)_400px]",
			)}
		>
			<div className="@container flex min-w-0 flex-col gap-9.5 px-6 py-8 md:px-10">
				{project ? (
					<ReviewOpinion
						project={project}
						reservations={reservations}
						referenceOptions={referenceOptions}
					/>
				) : null}

				{reviewing ? (
					<SubmissionChecks
						projectId={projectId}
						checklist={checklist}
						validation={workspace.validation}
						calculation={calculation}
						isLoading={
							workspace.submissionQuery.isPending ||
							workspace.validationQuery.isPending ||
							workspace.calculationQuery.isPending
						}
						errors={{
							checklist: workspace.submissionQuery.isError,
							validation: workspace.validationQuery.isError,
							calculation: workspace.calculationQuery.isError,
						}}
					/>
				) : null}

				<ProjectSummary
					projectId={projectId}
					project={project}
					validation={workspace.validation}
					calculation={calculation}
					checklist={checklist}
					sections={workspace.sections}
					editing={permissions.canEdit}
				/>

				{showFindings && workspace.findingsQuery.isError ? (
					<EmptyState
						title="Não foi possível carregar os apontamentos"
						description="Confira o aviso exibido e tente novamente."
						icon={CircleAlert}
						action={
							<Button
								type="button"
								variant="outline"
								onClick={() => void workspace.findingsQuery.refetch()}
							>
								Tentar Novamente
							</Button>
						}
					/>
				) : showFindings ? (
					<ProjectFindingsOverview
						findings={findings}
						project={project}
						referenceOptions={referenceOptions}
						canRespond={actions.respondFindings}
						responseEditor={responseEditor ?? undefined}
						isResponding={respondMutation.isPending}
						onOpenStage={permissions.canEdit ? openSection : undefined}
						onStartResponse={(finding, status) =>
							setResponseEditor({ findingId: finding.id, status })
						}
						onSubmitResponse={submitResponse}
						onCancelResponse={() => setResponseEditor(null)}
						className="p-0 md:p-0"
					/>
				) : null}
			</div>

			{panel ? (
				<aside
					id="reenvio"
					className="border-t border-border @5xl:border-t-0 @5xl:border-l"
				>
					{panel}
				</aside>
			) : null}
		</div>
	);
};
