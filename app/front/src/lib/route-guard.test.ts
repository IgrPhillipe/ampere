import {
	APP_NAV_ITEMS,
	filterNavItemsByRole,
	groupNavItemsByRole,
} from "@components/layout/nav-items";
import { type UserRole, useAuthStore } from "@features/shared";
import { toast } from "sonner";
import { afterEach, describe, expect, it, vi } from "vitest";

import { signInAs } from "@/test/fixtures/project-detail";

vi.mock("sonner", () => ({ toast: { info: vi.fn() } }));

import {
	getRoleHomePath,
	internalRedirect,
	isStandalonePath,
	ROLE_ACCESS,
	redirectSignedIn,
	redirectToRoleHome,
	requireAuth,
	requirePendingPasswordChange,
	requireRoles,
} from "./route-guard";

const labelsOf = (role: UserRole) =>
	filterNavItemsByRole(APP_NAV_ITEMS, role).map(({ label }) => label);

describe("role navigation", () => {
	it("sends each role to its home", () => {
		expect(getRoleHomePath("user")).toBe("/painel");
		expect(getRoleHomePath("reviewer")).toBe("/projetos");
		expect(getRoleHomePath("admin")).toBe("/painel");
	});

	it("gives the designer the dashboard and their own projects", () => {
		expect(labelsOf("user")).toEqual([
			"Painel",
			"Meus Projetos",
			"Novo Projeto",
		]);
	});

	it("gives the analyst their panel, their projects, the tables and the verification", () => {
		expect(labelsOf("reviewer")).toEqual([
			"Painel",
			"Projetos",
			"Tabelas Normativas",
			"Verificar Autenticidade",
		]);
	});

	it("gives the admin the panel and the projects in place of the analysis areas", () => {
		expect(labelsOf("admin")).toEqual([
			"Painel",
			"Projetos",
			"Tabelas Normativas",
			"Verificar Autenticidade",
			"Usuários",
		]);
	});

	it("keeps the analyst's header flat", () => {
		expect(
			groupNavItemsByRole(APP_NAV_ITEMS, "reviewer").every(
				(entry) => entry.kind === "item",
			),
		).toBe(true);
	});

	it("opens the panel and the projects to every role, and the tables only to reviewers", () => {
		expect(ROLE_ACCESS.projects).toEqual(["user", "reviewer", "admin"]);
		expect(ROLE_ACCESS.dashboard).toEqual(["user", "reviewer", "admin"]);
		expect(ROLE_ACCESS.normativeTables).not.toContain("user");
		expect(ROLE_ACCESS.users).toEqual(["admin"]);
	});
});

describe("redirectSignedIn", () => {
	const at = (state: { signingOut?: boolean } = {}) =>
		({ state }) as unknown as Parameters<
			ReturnType<typeof redirectSignedIn>
		>[0]["location"];

	afterEach(() => useAuthStore.getState().logout());

	it("sends whoever is signed in to the role's home", async () => {
		signInAs("reviewer");

		await expect(redirectSignedIn()({ location: at() })).rejects.toMatchObject({
			options: { to: "/projetos" },
		});
	});

	it("opens the dashboard for the designer after login", async () => {
		signInAs("user");

		await expect(redirectSignedIn()({ location: at() })).rejects.toMatchObject({
			options: { to: "/painel" },
		});
		await expect(redirectToRoleHome()()).rejects.toMatchObject({
			options: { to: "/painel" },
		});
	});

	it("sends the designer home from an area they cannot see", async () => {
		signInAs("user");

		await expect(requireRoles(ROLE_ACCESS.users)()).rejects.toMatchObject({
			options: { to: "/painel" },
		});
	});

	it("tells the designer why a linked area sent them home", async () => {
		signInAs("user");

		await expect(
			requireRoles(ROLE_ACCESS.verification, {
				deniedMessage: "A verificação é feita pela Neoenergia.",
			})(),
		).rejects.toMatchObject({ options: { to: "/painel" } });
		expect(toast.info).toHaveBeenCalledWith(
			"A verificação é feita pela Neoenergia.",
		);
	});

	it("says nothing to whoever the area is open to", async () => {
		vi.mocked(toast.info).mockClear();
		signInAs("reviewer");

		await expect(
			requireRoles(ROLE_ACCESS.verification, {
				deniedMessage: "A verificação é feita pela Neoenergia.",
			})(),
		).resolves.toBeUndefined();
		expect(toast.info).not.toHaveBeenCalled();
	});

	it("lets the visitor and the logout through", async () => {
		await expect(
			redirectSignedIn()({ location: at() }),
		).resolves.toBeUndefined();

		signInAs("user");

		await expect(
			redirectSignedIn()({ location: at({ signingOut: true }) }),
		).resolves.toBeUndefined();
	});
});

describe("pending password change", () => {
	const toPasswordChange = {
		options: { to: "/trocar-senha", search: { redirect: location.pathname } },
	};

	afterEach(() => useAuthStore.getState().logout());

	it("keeps a temporary password out of every guarded route", async () => {
		signInAs("admin", { mustChangePassword: true });

		await expect(requireAuth()()).rejects.toMatchObject(toPasswordChange);
	});

	it("returns to the route being opened, not the one being left", async () => {
		signInAs("admin", { mustChangePassword: true });

		await expect(
			requireAuth()({ location: { pathname: "/usuarios" } }),
		).rejects.toMatchObject({
			options: { to: "/trocar-senha", search: { redirect: "/usuarios" } },
		});
	});

	it("keeps the search of the route being opened", async () => {
		signInAs("admin", { mustChangePassword: true });

		await expect(
			requireAuth()({
				location: {
					pathname: "/verificar-autenticidade",
					href: "/verificar-autenticidade?codigo=7F3A-91C2-04BD-2E77",
				},
			}),
		).rejects.toMatchObject({
			options: {
				search: {
					redirect: "/verificar-autenticidade?codigo=7F3A-91C2-04BD-2E77",
				},
			},
		});
	});

	it("sends a temporary password to the change from the entry routes", async () => {
		signInAs("reviewer", { mustChangePassword: true });
		const location = { state: {} } as Parameters<
			ReturnType<typeof redirectSignedIn>
		>[0]["location"];

		await expect(redirectSignedIn()({ location })).rejects.toMatchObject({
			options: { to: "/trocar-senha" },
		});
		await expect(redirectToRoleHome()()).rejects.toMatchObject({
			options: { to: "/trocar-senha" },
		});
	});

	it("opens the change only while it is pending", async () => {
		await expect(requirePendingPasswordChange()()).rejects.toMatchObject({
			options: { to: "/entrar" },
		});

		signInAs("reviewer");

		await expect(requirePendingPasswordChange()()).rejects.toMatchObject({
			options: { to: "/projetos" },
		});

		signInAs("reviewer", { mustChangePassword: true });

		await expect(requirePendingPasswordChange()()).resolves.toBeUndefined();
	});

	it("lets a changed password through", async () => {
		signInAs("admin");

		await expect(requireAuth()()).resolves.toBeUndefined();
		await expect(requireRoles(ROLE_ACCESS.users)()).resolves.toBeUndefined();
	});
});

describe("isStandalonePath", () => {
	it("opens the public pages and the password change without the app shell", () => {
		expect(isStandalonePath("/entrar")).toBe(true);
		expect(isStandalonePath("/criar-conta")).toBe(true);
		expect(isStandalonePath("/trocar-senha")).toBe(true);
	});

	it("takes a typed link with a trailing slash as the same page", () => {
		expect(isStandalonePath("/criar-conta/")).toBe(true);
		expect(isStandalonePath("/entrar//")).toBe(true);
	});

	it("keeps every other page behind the guard", () => {
		expect(isStandalonePath("/")).toBe(false);
		expect(isStandalonePath("/projetos")).toBe(false);
		expect(isStandalonePath("/verificar-autenticidade")).toBe(false);
	});
});

describe("internalRedirect", () => {
	it.each([
		"https://example.com",
		"//evil.com",
		"/\\evil.com",
		"/\t/evil.com",
		"javascript:alert(1)",
		"projetos",
		"",
	])("ignora %j, que sairia do app", (value) => {
		expect(internalRedirect(value)).toBeUndefined();
	});

	it("mantém um caminho interno com a query do QR code", () => {
		expect(
			internalRedirect("/verificar-autenticidade?codigo=7F3A-91C2-04BD-2E77"),
		).toBe("/verificar-autenticidade?codigo=7F3A-91C2-04BD-2E77");
	});

	it("ignora o que não é texto", () => {
		expect(internalRedirect(["/projetos"])).toBeUndefined();
		expect(internalRedirect(undefined)).toBeUndefined();
	});
});
