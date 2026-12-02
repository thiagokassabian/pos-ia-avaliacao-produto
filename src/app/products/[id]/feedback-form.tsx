"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useController, useForm } from "react-hook-form";
import {
	type FeedbackInput,
	feedbackCommentLimit,
	feedbackInputSchema,
} from "@/lib/feedback";

const scores = [1, 2, 3, 4, 5];
const scoreLabels = ["Muito ruim", "Ruim", "Regular", "Muito bom", "Excelente"];

export function FeedbackForm({
	productId,
	showingOlderReviews,
}: {
	productId: string;
	showingOlderReviews: boolean;
}) {
	const router = useRouter();
	const pathname = usePathname();
	const [published, setPublished] = useState(false);
	const [previewScore, setPreviewScore] = useState<number | null>(null);
	const {
		register,
		control,
		handleSubmit,
		reset,
		setError,
		formState: { errors, isSubmitting },
	} = useForm<FeedbackInput>({
		resolver: zodResolver(feedbackInputSchema),
		defaultValues: { score: 0, comment: "" },
	});
	const { field: rating } = useController({ name: "score", control });
	const displayedScore = previewScore ?? rating.value;

	async function publish(review: FeedbackInput) {
		setPublished(false);
		try {
			const response = await fetch(
				`/api/v1/products/${encodeURIComponent(productId)}/feedback`,
				{
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(review),
				},
			);
			if (response.status !== 201) {
				const result = await response.json().catch(() => null);
				throw new Error(
					result?.message ?? "Não foi possível publicar sua avaliação.",
				);
			}

			reset();
			setPublished(true);
			if (showingOlderReviews) router.replace(pathname, { scroll: false });
			router.refresh();
		} catch (error) {
			setError("root", {
				message:
					error instanceof Error && !(error instanceof TypeError)
						? error.message
						: "Não foi possível publicar sua avaliação. Verifique a conexão e tente de novo.",
			});
		}
	}

	return (
		<form className="feedback-form" noValidate onSubmit={handleSubmit(publish)}>
			<fieldset className="feedback-fields" disabled={isSubmitting}>
				<legend>Sua nota</legend>
				<div className="feedback-score">
					{scores.map((score) => (
						<label
							key={score}
							className="feedback-score-option"
							data-selected={rating.value === score}
							onMouseEnter={() => setPreviewScore(score)}
							onMouseLeave={() => setPreviewScore(null)}
							onFocus={() => setPreviewScore(score)}
							onBlur={() => setPreviewScore(null)}
						>
							<input
								type="radio"
								value={score}
								required
								aria-invalid={Boolean(errors.score)}
								aria-describedby={
									errors.score ? "feedback-score-error" : undefined
								}
								name={rating.name}
								checked={rating.value === score}
								ref={score === 1 ? rating.ref : undefined}
								onBlur={rating.onBlur}
								onChange={() => {
									setPublished(false);
									rating.onChange(score);
								}}
							/>
							<span
								className="feedback-score-glyph"
								aria-hidden="true"
								data-filled={score <= displayedScore}
							>
								★
							</span>
							<span className="sr-only">
								{score} {score === 1 ? "estrela" : "estrelas"}
							</span>
						</label>
					))}
				</div>
				<p className="feedback-score-description" aria-live="polite">
					{displayedScore
						? `${scoreLabels[displayedScore - 1]} - ${displayedScore} de 5`
						: "Selecione de 1 a 5 estrelas"}
				</p>
				{errors.score && (
					<p id="feedback-score-error" className="feedback-error">
						{errors.score.message}
					</p>
				)}

				<label className="feedback-comment" htmlFor="feedback-comment">
					Comentário
				</label>
				<textarea
					id="feedback-comment"
					rows={4}
					required
					maxLength={feedbackCommentLimit}
					placeholder="O que funcionou bem? O que poderia melhorar?"
					aria-invalid={Boolean(errors.comment)}
					aria-describedby={
						errors.comment ? "feedback-comment-error" : undefined
					}
					{...register("comment", { onChange: () => setPublished(false) })}
				/>
				{errors.comment && (
					<p id="feedback-comment-error" className="feedback-error">
						{errors.comment.message}
					</p>
				)}
				<button
					className="feedback-button"
					type="submit"
					disabled={isSubmitting}
				>
					{isSubmitting ? "Publicando…" : "Publicar avaliação"}
				</button>
			</fieldset>
			{errors.root?.message && (
				<p className="feedback-error" role="alert">
					{errors.root.message}
				</p>
			)}
			{published && (
				<p className="feedback-published" role="status">
					Avaliação publicada.
				</p>
			)}
		</form>
	);
}
