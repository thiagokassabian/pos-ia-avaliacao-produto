import { z } from "zod";

export const signInSchema = z.object({
	email: z
		.string()
		.trim()
		.toLowerCase()
		.max(254, "Use até 254 caracteres.")
		.pipe(z.email("Informe um e-mail válido.")),
	password: z
		.string()
		.min(1, "Informe sua senha.")
		.refine(
			(password) => new TextEncoder().encode(password).length <= 72,
			"A senha deve ter no máximo 72 bytes em UTF-8.",
		),
});

export type SignInInput = z.infer<typeof signInSchema>;
