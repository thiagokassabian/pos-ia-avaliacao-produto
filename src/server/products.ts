import { createClient } from "@supabase/supabase-js";
import { initTRPC, TRPCError } from "@trpc/server";
import { nanoid } from "nanoid";
import { z } from "zod";
import type { ProductPage, ProductSummary } from "@/lib/products";

export type { ProductSummary } from "@/lib/products";

const productId = z.string().regex(/^[A-Za-z0-9_-]{21}$/);
const cursorSchema = z.object({
	id: productId,
	createdAt: z.iso.datetime({ offset: true }),
});

export const listProductsSchema = z.object({
	limit: z
		.string()
		.regex(/^\d{1,2}$/)
		.optional()
		.transform((value) => (value ? Number(value) : 20))
		.pipe(z.number().int().min(1).max(50)),
	cursor: z
		.string()
		.max(256)
		.regex(/^[A-Za-z0-9_-]+$/)
		.optional(),
});

const httpsUrl = z
	.string()
	.trim()
	.max(2048)
	.pipe(z.url({ protocol: /^https$/, normalize: true }))
	.refine((value) => {
		const url = new URL(value);
		return value.length <= 2048 && !url.username && !url.password;
	});

export const createProductSchema = z.strictObject({
	name: z.string().trim().min(1).max(150),
	description: z.string().trim().max(1000).optional(),
	imageUrl: httpsUrl,
	externalLink: httpsUrl,
});

type ProductRow = {
	id: string;
	name: string;
	description: string | null;
	image_url: string;
	external_link: string;
	created_at: string;
};

const productColumns =
	"id, name, description, image_url, external_link, created_at";

function productsTable() {
	const url = process.env.SUPABASE_URL;
	const key = process.env.SUPABASE_SECRET_KEY;
	if (!url || !key) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
	return createClient(url, key, {
		auth: { persistSession: false, autoRefreshToken: false },
	}).from("products");
}

function toProductSummary(row: ProductRow): ProductSummary {
	return {
		id: row.id,
		name: row.name,
		description: row.description,
		imageUrl: row.image_url,
		externalLink: row.external_link,
	};
}

function decodeCursor(cursor: string) {
	try {
		const payload: unknown = JSON.parse(
			Buffer.from(cursor, "base64url").toString("utf8"),
		);
		return cursorSchema.parse(payload);
	} catch {
		throw new TRPCError({ code: "BAD_REQUEST" });
	}
}

const t = initTRPC.create();
const router = t.router({
	list: t.procedure
		.input(listProductsSchema)
		.query(async ({ input }): Promise<ProductPage> => {
			const cursor = input.cursor ? decodeCursor(input.cursor) : null;
			let query = productsTable()
				.select(productColumns)
				.order("created_at", { ascending: false })
				.order("id", { ascending: false })
				.limit(input.limit + 1);

			if (cursor) {
				// Both values are validated before interpolation into PostgREST filter syntax.
				query = query.or(
					`created_at.lt.${cursor.createdAt},and(created_at.eq.${cursor.createdAt},id.lt.${cursor.id})`,
				);
			}

			const { data, error } = await query;
			if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

			const rows = data.slice(0, input.limit);
			const last = rows.at(-1);
			return {
				items: rows.map(toProductSummary),
				nextCursor:
					last && data.length > input.limit
						? Buffer.from(
								JSON.stringify({ createdAt: last.created_at, id: last.id }),
							).toString("base64url")
						: null,
			};
		}),
	getById: t.procedure.input(productId).query(async ({ input }) => {
		const { data, error } = await productsTable()
			.select(productColumns)
			.eq("id", input)
			.maybeSingle();
		if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
		return data ? toProductSummary(data) : null;
	}),
	create: t.procedure.input(createProductSchema).mutation(async ({ input }) => {
		const id = nanoid();
		const { error } = await productsTable().insert({
			id,
			name: input.name,
			description: input.description || null,
			image_url: input.imageUrl,
			external_link: input.externalLink,
		});
		if (error) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
		return { id };
	}),
});

export const productCaller = router.createCaller({});

export async function getProductById(
	id: string,
): Promise<ProductSummary | null> {
	return productId.safeParse(id).success ? productCaller.getById(id) : null;
}
