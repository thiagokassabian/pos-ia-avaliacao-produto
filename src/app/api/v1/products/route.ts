import { createHash, timingSafeEqual } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { createProductSchema, productCaller } from "@/server/products";

export const runtime = "nodejs";

export async function GET(request: Request) {
	const params = new URL(request.url).searchParams;
	try {
		const products = await productCaller.list({
			cursor: params.get("cursor") ?? undefined,
			limit: params.get("limit") ?? undefined,
		});
		return Response.json(products);
	} catch (error) {
		if (error instanceof TRPCError && error.code === "BAD_REQUEST") {
			return Response.json(
				{ message: "Parâmetros de paginação inválidos." },
				{ status: 400 },
			);
		}
		return Response.json(
			{ message: "Não foi possível listar os produtos." },
			{ status: 500 },
		);
	}
}

function hasOperatorCredential(request: Request) {
	const expected = process.env.PRODUCTS_ADMIN_TOKEN;
	const received = request.headers
		.get("authorization")
		?.match(/^Bearer (\S+)$/i)?.[1];
	if (!expected || !received) return false;
	return timingSafeEqual(
		createHash("sha256").update(expected).digest(),
		createHash("sha256").update(received).digest(),
	);
}

export async function POST(request: Request) {
	if (!hasOperatorCredential(request)) {
		return Response.json(
			{ message: "Credencial de operador inválida." },
			{ status: 401 },
		);
	}

	const data = createProductSchema.safeParse(
		await request.json().catch(() => null),
	);
	if (!data.success) {
		return Response.json(
			{
				message: "Erro de validação dos dados.",
				errors: data.error.issues.map(issue => ({
					field: issue.path.join("."),
					message: issue.message,
					code: issue.code
				}))
			},
			{ status: 400 }
		)
	}

	try {
		const product = await productCaller.create(data.data);
		return Response.json(product, { status: 201 });
	} catch {
		return Response.json(
			{ message: "Não foi possível cadastrar o produto." },
			{ status: 500 },
		);
	}
}
