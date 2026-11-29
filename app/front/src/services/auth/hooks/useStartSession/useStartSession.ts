import { useAuthStore } from "@features/shared";
import {
	getRoleHomePath,
	internalRedirect,
	PASSWORD_CHANGE_PATH,
} from "@lib/route-guard";
import { useNavigate } from "@tanstack/react-router";
import { useCallback } from "react";
import { toast } from "sonner";

import type { LoginResponse } from "../../schemas";

/** Saves the session and opens the role's home page, after login or sign-up. */
export const useStartSession = () => {
	const navigate = useNavigate();
	const setSession = useAuthStore((state) => state.login);

	return useCallback(
		({ token, user }: LoginResponse, redirectTo?: string) => {
			const target = internalRedirect(redirectTo);
			setSession({ ...user, token });
			toast.success(`Bem-vindo, ${user.name}.`);

			if (user.mustChangePassword) {
				navigate({
					to: PASSWORD_CHANGE_PATH,
					search: { redirect: target },
				});
				return;
			}

			navigate(target ? { href: target } : { to: getRoleHomePath(user.role) });
		},
		[navigate, setSession],
	);
};
