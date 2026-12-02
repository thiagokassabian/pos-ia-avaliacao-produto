import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { cache } from "react";
import { getSignInDatabase } from "@/server/sign-in-db";

export type CurrentAccount = {
	id: string;
	firstName: string;
	lastName: string;
	email: string;
};

export const SESSION_COOKIE = "product_session";
export const SESSION_MAX_AGE = 7 * 24 * 60 * 60;

export function sessionDigest(token: string) {
	return createHash("sha256").update(token).digest("hex");
}

export const getCurrentAccount = cache(
	async (): Promise<CurrentAccount | null> => {
		const token = (await cookies()).get(SESSION_COOKIE)?.value;
		if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null;

		const { data, error } = await getSignInDatabase()
			.from("account_sessions")
			.select("accounts!inner(id, first_name, last_name, email)")
			.eq("token_digest", sessionDigest(token))
			.eq("accounts.active", true)
			.gt("expires_at", new Date().toISOString())
			.maybeSingle();

		if (error) throw new Error("Could not resolve session");
		if (!data?.accounts || Array.isArray(data.accounts)) return null;

		const { id, first_name, last_name, email } = data.accounts;
		return { id, firstName: first_name, lastName: last_name, email };
	},
);
