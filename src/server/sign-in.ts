import { createHmac, randomBytes } from "node:crypto";
import { initTRPC, TRPCError } from "@trpc/server";
import { compare } from "bcrypt";
import { signInSchema } from "@/lib/sign-in";
import { SESSION_MAX_AGE, sessionDigest } from "@/server/session";
import { getSignInDatabase } from "@/server/sign-in-db";

// A missing or inactive account still triggers one bcrypt comparison at the sign-up cost.
const fallbackHash =
	"$2b$10$AclFA.JsZTCnnj5PxJ6sG.UEjVH2bNUhE9zdOJ/KEVJTIisZiIAH6";
const t = initTRPC.context<{ clientIp: string | null }>().create();

const auth = t.router({
	signIn: t.procedure.input(signInSchema).mutation(async ({ input, ctx }) => {
		const database = getSignInDatabase();
		const limiterKey = process.env.SUPABASE_SECRET_KEY;
		if (!limiterKey) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

		const buckets = [
			...(ctx.clientIp ? [{ kind: "ip", value: ctx.clientIp }] : []),
			{ kind: "account", value: input.email },
		];
		for (const { kind, value } of buckets) {
			const digest = createHmac("sha256", limiterKey)
				.update(kind)
				.update(":")
				.update(value)
				.digest("hex");
			const { data: allowed, error } = await database.rpc(
				"consume_sign_in_attempt",
				{ p_digest: digest, p_kind: kind },
			);
			if (error || typeof allowed !== "boolean") {
				throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
			}
			if (!allowed) throw new TRPCError({ code: "TOO_MANY_REQUESTS" });
		}

		const { data: row, error } = await database
			.from("accounts")
			.select("id, password")
			.eq("email", input.email)
			.eq("active", true)
			.maybeSingle();
		if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

		const matches = await compare(
			input.password,
			row?.password ?? fallbackHash,
		);
		if (!row || !matches) throw new TRPCError({ code: "UNAUTHORIZED" });

		const token = randomBytes(32).toString("base64url");
		const expiresAt = new Date(Date.now() + SESSION_MAX_AGE * 1_000);
		const { error: sessionError } = await database
			.from("account_sessions")
			.insert({
				account_id: row.id,
				token_digest: sessionDigest(token),
				expires_at: expiresAt.toISOString(),
			});
		if (sessionError) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

		return { token };
	}),
});

export const createSignInCaller = t.createCallerFactory(auth);
