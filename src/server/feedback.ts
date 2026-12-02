import { createClient } from "@supabase/supabase-js";
import { initTRPC, TRPCError } from "@trpc/server";
import { nanoid } from "nanoid";
import { z } from "zod";
import { feedbackInputSchema } from "@/lib/feedback";

const PAGE_SIZE = 20;
export const feedbackProductIdSchema = z
	.string()
	.regex(/^[A-Za-z0-9_-]{1,128}$/);
const feedbackCursorSchema = z.object({
	createdAt: z.iso.datetime({ offset: true }),
	id: feedbackProductIdSchema,
});

function getFeedbackDatabase() {
	const url = process.env.SUPABASE_URL;
	const key = process.env.SUPABASE_SECRET_KEY;
	if (!url || !key) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
	return createClient(url, key, {
		auth: { persistSession: false, autoRefreshToken: false },
	});
}

export function parseFeedbackCursor(value: string | string[] | undefined) {
	if (typeof value !== "string" || value.length > 256) return null;
	const [createdAt, id, extra] = value.split("~");
	if (extra !== undefined) return null;
	const parsed = feedbackCursorSchema.safeParse({ createdAt, id });
	return parsed.success ? parsed.data : null;
}

export async function listProductFeedback(
	productId: string,
	cursor: ReturnType<typeof parseFeedbackCursor>,
) {
	let query = getFeedbackDatabase()
		.from("products_feedbacks")
		.select(
			"id, score, comment, created_at, author:accounts!products_feedbacks_created_by_fkey(first_name, last_name)",
		)
		.eq("product_id", productId)
		.order("created_at", { ascending: false })
		.order("id", { ascending: false })
		.limit(PAGE_SIZE + 1);

	if (cursor) {
		query = query
			.lte("created_at", cursor.createdAt)
			.or(
				`created_at.lt.${cursor.createdAt},and(created_at.eq.${cursor.createdAt},id.lt.${cursor.id})`,
			);
	}

	const { data, error } = await query;
	if (error) {
		console.error("Could not list product feedback", {
			code: error.code,
			message: error.message,
			details: error.details,
			hint: error.hint,
		});
		throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
	}

	const items = data.slice(0, PAGE_SIZE);
	// The untyped Supabase client models embedded relations as arrays, but this
	// foreign key points to one account per feedback record.
	const feedbackItems = items as unknown as Array<{
		id: string;
		score: number;
		comment: string;
		created_at: string;
		author: { first_name: string; last_name: string };
	}>;
	const lastItem = items.at(-1);
	return {
		items: feedbackItems,
		nextCursor:
			data.length > PAGE_SIZE && lastItem
				? `${lastItem.created_at}~${lastItem.id}`
				: null,
	};
}

const trpc = initTRPC.context<{ accountId: string | null }>().create();

const feedback = trpc.router({
	create: trpc.procedure
		.input(
			z.object({
				productId: feedbackProductIdSchema,
				review: feedbackInputSchema,
			}),
		)
		.mutation(async ({ input, ctx }) => {
			if (!ctx.accountId) throw new TRPCError({ code: "UNAUTHORIZED" });

			const id = nanoid();
			const { error } = await getFeedbackDatabase()
				.from("products_feedbacks")
				.insert({
					id,
					product_id: input.productId,
					created_by: ctx.accountId,
					score: input.review.score,
					comment: input.review.comment,
				});

			if (error?.code === "23503") {
				if (error.message.includes("products_feedbacks_product_id_fkey")) {
					throw new TRPCError({ code: "NOT_FOUND" });
				}
				if (error.message.includes("products_feedbacks_created_by_fkey")) {
					throw new TRPCError({ code: "UNAUTHORIZED" });
				}
			}
			if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
			return { id };
		}),
});

export const createFeedbackCaller = feedback.createCaller;
