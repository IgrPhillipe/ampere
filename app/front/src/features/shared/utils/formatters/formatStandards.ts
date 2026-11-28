import { formatDate } from "./formatDate";

interface StandardRevision {
	name: string;
	revision: string;
}

export interface FormattedStandards {
	/** Every standard in one line, as "DIS-NOR-053 REV 06 e DIS-NOR-030 REV 07". */
	label: string;
	/** The main standard alone, for a value cut to fit. */
	main?: string;
	/** The main standard's name and revision apart, for a screen that sets them in two sizes. */
	mainName?: string;
	mainRevision?: string;
	/** The others after the main one, as "e DIS-NOR-030 REV 07". */
	others?: string;
	/** "vigente" on a draft; "fixada em dd/mm/aaaa" once the first submission fixed it. */
	status: string;
}

/** The single wording of a project's standards, wherever the screen shows them. */
export const formatStandards = (
	standards: StandardRevision[],
	fixedAt?: string | null,
): FormattedStandards => {
	const [main, ...others] = standards.map(
		({ name, revision }) => `${name} ${revision}`,
	);

	return {
		label: [main, ...others].filter(Boolean).join(" e "),
		main,
		mainName: standards[0]?.name,
		mainRevision: standards[0]?.revision,
		others: others.length > 0 ? `e ${others.join(" e ")}` : undefined,
		status: fixedAt ? `fixada em ${formatDate(fixedAt)}` : "vigente",
	};
};
