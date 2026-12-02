import { z } from "zod";

export const signUpSchema = z
	.object({
		firstName: z
			.string()
			.trim()
			.min(1, "Informe seu primeiro nome.")
			.max(100, "Use até 100 caracteres."),
		lastName: z
			.string()
			.trim()
			.min(1, "Informe seu sobrenome.")
			.max(100, "Use até 100 caracteres."),
		email: z
			.string()
			.trim()
			.toLowerCase()
			.max(254, "Use até 254 caracteres.")
			.pipe(z.email("Informe um e-mail válido.")),
		password: z
			.string()
			.min(1, "Informe uma senha.")
			.refine(
				(password) => new TextEncoder().encode(password).length <= 72,
				"A senha deve ter no máximo 72 bytes em UTF-8.",
			),
		confirmPassword: z.string().min(1, "Confirme sua senha."),
	})
	.refine(({ password, confirmPassword }) => password === confirmPassword, {
		path: ["confirmPassword"],
		message: "As senhas devem ser iguais.",
	});

export type SignUpInput = z.infer<typeof signUpSchema>;
