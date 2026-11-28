import type { UserRole } from "@features/shared";
import { useAuthStore, waitForAuthHydration } from "@features/shared";
import { type ParsedLocation, redirect } from "@tanstack/react-router";
import { toast } from "sonner";

declare module "@tanstack/react-router" {
	interface HistoryState {
		/** Set by the logout, which leaves the page before it clears the session. */
		signingOut?: boolean;
	}
}

/** Who reaches each area: the same split the back enforces. */
export const ROLE_ACCESS = {
	/** The designer's panel, the analyst's indicators or the manager's numbers. */
	dashboard: ["user", "reviewer", "admin"],
	/** The designer's own, the analyst's assigned ones or every project for the manager. */
	projects: ["user", "reviewer", "admin"],
	/** The project page itself: the analyst reads and reviews it there. */
	projectWorkspace: ["user", "reviewer", "admin"],
	normativeTables: ["reviewer", "admin"],
	/** Checks an issued memorial or spreadsheet against the registry. */
	verification: ["reviewer", "admin"],
	users: ["admin"],
} as const satisfies Record<string, readonly UserRole[]>;

/** Where to send each role when it lands on a route it cannot see. */
const ROLE_FALLBACK: Record<UserRole, string> = {
	user: "/painel",
	reviewer: "/projetos",
	admin: "/painel",
};

export const getRoleHomePath = (role: UserRole) => ROLE_FALLBACK[role];

/** A temporary password keeps the user here until they replace it. */
export const PASSWORD_CHANGE_PATH = "/trocar-senha";

const ORIGIN_PROBE = "https://ampere.invalid";

/** A `?redirect=` that stays in the app: never `//host`, `/\\host` or a control character. */
export const internalRedirect = (value: unknown): string | undefined => {
	if (typeof value !== "string" || !value.startsWith("/")) return undefined;
	if (value.includes("\\")) return undefined;
	if ([...value].some((character) => character.charCodeAt(0) < 0x20)) {
		return undefined;
	}

	return new URL(value, ORIGIN_PROBE).origin === ORIGIN_PROBE
		? value
		: undefined;
};

/** Routes that need no session. Everything else goes through the guard. */
const PUBLIC_PATHS = ["/criar-conta", "/entrar"];

/** Rendered without the app shell; each one guards itself. */
const STANDALONE_PATHS = [...PUBLIC_PATHS, PASSWORD_CHANGE_PATH];

/** A trailing slash, as in a typed link, still names the same page. */
export const isStandalonePath = (pathname: string) =>
	STANDALONE_PATHS.includes(pathname.replace(/\/+$/, "") || "/");

interface GuardContext {
	/** The route being opened, which `window.location` still lags behind. */
	location: { pathname: string; href?: string };
}

/** Use in the `beforeLoad` of a route that requires a session. */
export const requireAuth = () => async (context?: GuardContext) => {
	await waitForAuthHydration();

	const { isAuthenticated, user } = useAuthStore.getState();
	// The search goes along, so a QR code link keeps its code through the sign-in.
	const pathname =
		context?.location.href ??
		context?.location.pathname ??
		location.pathname + location.search;

	if (!isAuthenticated || !user) {
		throw redirect({ to: "/entrar", search: { redirect: pathname } });
	}

	if (user.mustChangePassword) {
		throw redirect({
			to: PASSWORD_CHANGE_PATH,
			search: { redirect: pathname },
		});
	}
};

/** Use in the `beforeLoad` of `/trocar-senha`: only a pending change gets in. */
export const requirePendingPasswordChange = () => async () => {
	await waitForAuthHydration();

	const { isAuthenticated, user } = useAuthStore.getState();

	if (!isAuthenticated || !user) throw redirect({ to: "/entrar" });

	if (!user.mustChangePassword) {
		throw redirect({ to: getRoleHomePath(user.role) });
	}
};

/** Use in the `beforeLoad` of `/entrar` and `/criar-conta`: whoever is signed in goes home. */
export const redirectSignedIn =
	() =>
	async ({ location }: { location: ParsedLocation }) => {
		if (location.state.signingOut) return;

		await waitForAuthHydration();

		const { isAuthenticated, user } = useAuthStore.getState();

		if (isAuthenticated && user) {
			throw redirect({
				to: user.mustChangePassword
					? PASSWORD_CHANGE_PATH
					: getRoleHomePath(user.role),
			});
		}
	};

/** `/` has no page of its own: it sends each role to its home. */
export const redirectToRoleHome = () => async () => {
	await waitForAuthHydration();

	const { user } = useAuthStore.getState();

	if (!user) throw redirect({ to: "/entrar" });

	throw redirect({
		to: user.mustChangePassword
			? PASSWORD_CHANGE_PATH
			: getRoleHomePath(user.role),
	});
};

interface RequireRolesOptions {
	/** Shown to whoever is sent home, for a route reached from a link such as the QR code. */
	deniedMessage?: string;
}

/** Use in the `beforeLoad` of a route restricted to specific roles. */
export const requireRoles =
	(roles: readonly UserRole[], { deniedMessage }: RequireRolesOptions = {}) =>
	async () => {
		await waitForAuthHydration();

		const { user } = useAuthStore.getState();

		if (!user) {
			throw redirect({
				to: "/entrar",
				search: { redirect: location.pathname },
			});
		}

		if (!roles.includes(user.role)) {
			if (deniedMessage) toast.info(deniedMessage);
			throw redirect({ to: getRoleHomePath(user.role) });
		}
	};
