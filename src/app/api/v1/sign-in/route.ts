import { isIP } from "node:net";
import { TRPCError } from "@trpc/server";
import { NextResponse } from "next/server";
import { hasSameRequestOrigin } from "@/server/request-origin";
import { SESSION_COOKIE, SESSION_MAX_AGE } from "@/server/session";
import { createSignInCaller } from "@/server/sign-in";

export const runtime = "nodejs";

function failure(
	message: string,
	status: number,
	headers?: Record<string, string>,
) {
	return NextResponse.json(
		{ message },
		{
			status,
			headers: { "Cache-Control": "no-store", ...headers },
		},
	);
}

export async function POST(request: Request) {
	if (!hasSameRequestOrigin(request))
		return failure("Origem da requisição inválida.", 403);

	const contentType = request.headers
		.get("content-type")
		?.split(";")[0]
		.trim()
		.toLowerCase();
	if (contentType !== "application/json") {
		return failure("Envie os dados em JSON válido.", 400);
	}

	let input: unknown;
	try {
		input = await request.json();
	} catch {
		return failure("Envie os dados em JSON válido.", 400);
	}

	// Only Vercel provides this header at the trusted edge. Never trust it locally.
	const clientAddress =
		process.env.VERCEL === "1"
			? request.headers.get("x-vercel-forwarded-for")?.trim()
			: undefined;
	const caller = createSignInCaller({
		clientIp: clientAddress && isIP(clientAddress) ? clientAddress : null,
	});

	try {
		const { token } = await caller.signIn(
			input as Parameters<typeof caller.signIn>[0],
		);
		const response = NextResponse.json(
			{ ok: true },
			{
				headers: { "Cache-Control": "no-store" },
			},
		);
		response.cookies.set(SESSION_COOKIE, token, {
			httpOnly: true,
			sameSite: "lax",
			secure: process.env.NODE_ENV === "production",
			path: "/",
			maxAge: SESSION_MAX_AGE,
		});
		return response;
	} catch (error) {
		if (error instanceof TRPCError) {
			switch (error.code) {
				case "BAD_REQUEST":
					return failure("Confira os dados do formulário.", 400);
				case "UNAUTHORIZED":
					return failure("E-mail ou senha inválidos.", 401);
				case "TOO_MANY_REQUESTS":
					return failure(
						"Muitas tentativas. Aguarde alguns minutos e tente novamente.",
						429,
						{
							"Retry-After": "900",
						},
					);
			}
		}
		return failure("Não foi possível entrar. Tente novamente.", 500);
	}
}
