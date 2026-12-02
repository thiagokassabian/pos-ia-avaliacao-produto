import { TRPCError } from "@trpc/server";
import { NextResponse } from "next/server";
import { accountCaller } from "@/server/accounts";
import {
	createSignupConfirmation,
	SIGNUP_CONFIRMATION_COOKIE,
	SIGNUP_CONFIRMATION_MAX_AGE,
} from "@/server/signup-confirmation";

export const runtime = "nodejs";

export async function POST(request: Request) {
	let input: unknown;
	try {
		input = await request.json();
	} catch {
		return Response.json(
			{ message: "Envie os dados em JSON válido." },
			{ status: 400 },
		);
	}

	try {
		const secret = process.env.SIGNUP_CONFIRMATION_SECRET;
		if (!secret || Buffer.byteLength(secret) < 32) {
			return Response.json(
				{ message: "Não foi possível criar a conta. Tente novamente." },
				{ status: 500 },
			);
		}
		const account = await accountCaller.signUp(
			input as Parameters<typeof accountCaller.signUp>[0],
		);
		const response = NextResponse.json(account, {
			status: 201,
			headers: { "Cache-Control": "no-store" },
		});
		response.cookies.set(
			SIGNUP_CONFIRMATION_COOKIE,
			createSignupConfirmation(secret),
			{
				httpOnly: true,
				secure: process.env.NODE_ENV === "production",
				sameSite: "lax",
				path: "/auth/signup/success",
				maxAge: SIGNUP_CONFIRMATION_MAX_AGE,
			},
		);
		return response;
	} catch (error) {
		if (error instanceof TRPCError) {
			if (error.code === "BAD_REQUEST") {
				return Response.json(
					{ message: "Confira os dados do formulário." },
					{ status: 400 },
				);
			}
			if (error.code === "CONFLICT") {
				return Response.json(
					{ message: "Já existe uma conta com esse e-mail." },
					{ status: 409 },
				);
			}
		}
		return Response.json(
			{ message: "Não foi possível criar a conta. Tente novamente." },
			{ status: 500 },
		);
	}
}
