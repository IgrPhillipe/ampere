import { Badge } from "@components/ui/badge";

import {
	pendingRevisionBadgeVariant,
	pendingRevisionLabel,
} from "../../constants";

export const PendingRevisionBadge = () => (
	<Badge variant={pendingRevisionBadgeVariant}>{pendingRevisionLabel}</Badge>
);
