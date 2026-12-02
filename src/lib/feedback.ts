import { z } from "zod";

export const feedbackCommentLimit = 2000;

export const feedbackInputSchema = z.strictObject({
	score: z
		.number({ error: "Selecione uma nota de 1 a 5." })
		.int("A nota deve ser um número inteiro.")
		.min(1, "Selecione uma nota de 1 a 5.")
		.max(5, "Selecione uma nota de 1 a 5."),
	comment: z
		.string()
		.trim()
		.min(1, "Escreva um comentário.")
		.max(feedbackCommentLimit, "Use até 2.000 caracteres."),
});

export type FeedbackInput = z.infer<typeof feedbackInputSchema>;
