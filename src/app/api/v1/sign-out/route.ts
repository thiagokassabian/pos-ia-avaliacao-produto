import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { hasSameRequestOrigin } from "@/server/request-origin";
import { SESSION_COOKIE, sessionDigest } from "@/server/session";
import { getSignInDatabase } from "@/server/sign-in-db";

export const runtime = "nodejs";

function clearSessionCookies(response: NextResponse) {
	response.cookies.set(SESSION_COOKIE, "", {
		httpOnly: true,
		secure: process.env.NODE_ENV === "production",
		sameSite: "lax",
		path: "/",
		maxAge: 0,
	});
	response.cookies.set("signup_confirmation", "", {
		httpOnly: true,
		secure: process.env.NODE_ENV === "production",
		sameSite: "lax",
		path: "/auth/signup/success",
		maxAge: 0,
	});
}

export async function POST(request: Request) {
	if (!request.headers.has("origin") || !hasSameRequestOrigin(request)) {
		return NextResponse.json(
			{ message: "Origem da requisição inválida." },
			{ status: 403 },
		);
	}
	const token = (await cookies()).get(SESSION_COOKIE)?.value;
	if (token && /^[A-Za-z0-9_-]{43}$/.test(token)) {
		try {
			const { error } = await getSignInDatabase()
				.from("account_sessions")
				.delete()
				.eq("token_digest", sessionDigest(token));
			if (error) throw error;
		} catch {
			const response = NextResponse.json(
				{ message: "Não foi possível sair. Tente novamente." },
				{ status: 500, headers: { "Cache-Control": "no-store" } },
			);
			clearSessionCookies(response);
			return response;
		}
	}
	const response = NextResponse.json(
		{ ok: true },
		{ headers: { "Cache-Control": "no-store" } },
	);
	clearSessionCookies(response);
	return response;
}
