import { createClient } from "@supabase/supabase-js";
import { initTRPC, TRPCError } from "@trpc/server";
import { hash } from "bcrypt";
import { nanoid } from "nanoid";
import { signUpSchema } from "@/lib/sign-up";

const t = initTRPC.create();

const accounts = t.router({
	signUp: t.procedure.input(signUpSchema).mutation(async ({ input }) => {
		const url = process.env.SUPABASE_URL;
		const key = process.env.SUPABASE_SECRET_KEY;
		if (!url || !key) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

		const supabase = createClient(url, key, {
			auth: { persistSession: false, autoRefreshToken: false },
		});
		const id = nanoid();
		const password = await hash(input.password, 10);
		const { error } = await supabase.from("accounts").insert({
			id,
			first_name: input.firstName,
			last_name: input.lastName,
			email: input.email,
			password,
		});

		if (
			error?.code === "23505" &&
			error.message.includes("accounts_email_key")
		) {
			throw new TRPCError({ code: "CONFLICT" });
		}
		if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
		return { id };
	}),
});

export const accountCaller = accounts.createCaller({});
