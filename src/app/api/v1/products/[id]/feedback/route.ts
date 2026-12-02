import { TRPCError } from "@trpc/server";
import { feedbackInputSchema } from "@/lib/feedback";
import {
	createFeedbackCaller,
	feedbackProductIdSchema,
} from "@/server/feedback";
import { hasSameRequestOrigin } from "@/server/request-origin";
import { getCurrentAccount } from "@/server/session";

export const runtime = "nodejs";

export async function POST(
	request: Request,
	{ params }: { params: Promise<{ id: string }> },
) {
	if (!request.headers.has("origin") || !hasSameRequestOrigin(request)) {
		return Response.json(
			{ message: "Origem da requisição inválida." },
			{ status: 403 },
		);
	}

	const contentType = request.headers
		.get("content-type")
		?.split(";")[0]
		.trim()
		.toLowerCase();
	if (contentType !== "application/json") {
		return Response.json(
			{ message: "Envie a avaliação em JSON." },
			{ status: 400 },
		);
	}

	try {
		const account = await getCurrentAccount();
		if (!account) throw new TRPCError({ code: "UNAUTHORIZED" });

		const { id } = await params;
		if (!feedbackProductIdSchema.safeParse(id).success) {
			throw new TRPCError({ code: "NOT_FOUND" });
		}

		const review = feedbackInputSchema.safeParse(
			await request.json().catch(() => null),
		);
		if (!review.success) {
			return Response.json(
				{
					message:
						review.error.issues[0]?.message ?? "Confira a nota e o comentário.",
				},
				{ status: 400 },
			);
		}

		const created = await createFeedbackCaller({
			accountId: account.id,
		}).create({
			productId: id,
			review: review.data,
		});
		return Response.json(created, { status: 201 });
	} catch (error) {
		if (error instanceof TRPCError) {
			if (error.code === "UNAUTHORIZED") {
				return Response.json(
					{ message: "Entre na sua conta para avaliar." },
					{ status: 401 },
				);
			}
			if (error.code === "NOT_FOUND") {
				return Response.json(
					{ message: "Produto não encontrado." },
					{ status: 404 },
				);
			}
			if (error.code === "BAD_REQUEST") {
				return Response.json(
					{ message: "Confira a nota e o comentário." },
					{ status: 400 },
				);
			}
		}
		return Response.json(
			{ message: "Não foi possível publicar sua avaliação. Tente novamente." },
			{ status: 500 },
		);
	}
}
