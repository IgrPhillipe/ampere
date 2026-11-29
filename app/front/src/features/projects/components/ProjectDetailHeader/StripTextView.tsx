import { formatDate } from "@features/shared";

import type { StripText } from "./project-strip";

/** A value of the strip or the details; a date goes in a `<time>`. */
export const StripTextView = ({ text }: { text: StripText }) =>
	typeof text === "string" ? (
		text
	) : (
		<>
			{text.prefix ? `${text.prefix} ` : null}
			<time dateTime={text.date}>{formatDate(text.date)}</time>
		</>
	);
