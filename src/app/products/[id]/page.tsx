import Link from "next/link";
import { notFound } from "next/navigation";
import { PlatformHeader } from "@/components/platform-header";
import {
	feedbackProductIdSchema,
	listProductFeedback,
	parseFeedbackCursor,
} from "@/server/feedback";
import { getProductFeedbackSummary } from "@/server/product-feedback-summary";
import { getProductById } from "@/server/products";
import { getCurrentAccount } from "@/server/session";
import { FeedbackForm } from "./feedback-form";
import "./feedback.css";

const dateFormat = new Intl.DateTimeFormat("pt-BR", {
	day: "numeric",
	month: "long",
	year: "numeric",
	timeZone: "UTC",
});

export default async function ProductDetailsPage({
	params,
	searchParams,
}: {
	params: Promise<{ id: string }>;
	searchParams: Promise<{ before?: string | string[] }>;
}) {
	const { id } = await params;
	if (!feedbackProductIdSchema.safeParse(id).success) notFound();

	const product = await getProductById(id);
	if (!product) notFound();

	const cursor = parseFeedbackCursor((await searchParams).before);
	const [feedback, account, feedbackSummary] = await Promise.all([
		listProductFeedback(id, cursor),
		getCurrentAccount(),
		getProductFeedbackSummary(id),
	]);
	const href = `/products/${encodeURIComponent(id)}`;

	return (
		<div className="product-details">
			<PlatformHeader />
			<main id="conteudo" tabIndex={-1} className="feedback-container">
				<nav aria-label="Navegação do catálogo">
					<Link href="/" className="feedback-back">
						<span aria-hidden="true">←</span>
						<span className="feedback-link-label">Catálogo de produtos</span>
					</Link>
				</nav>
				<div>
					<div className="feedback-product">
						{product.imageUrl && (
							<div className="feedback-product-visual">
								{/* External catalog images are already hosted and may come from different approved URLs. */}
								{/* biome-ignore lint/performance/noImgElement: use the catalog image without proxying the remote asset */}
								<img
									src={product.imageUrl}
									alt=""
									width={800}
									height={620}
									decoding="async"
									referrerPolicy="no-referrer"
								/>
							</div>
						)}
						<div className="feedback-product-copy">
							<h1>{product.name}</h1>
							{product.description && <p>{product.description}</p>}
							{product.externalLink && (
								<a
									className="feedback-external"
									href={product.externalLink}
									target="_blank"
									rel="noopener noreferrer"
								>
									<span className="feedback-link-label">
										Visitar site do produto
									</span>
									<span aria-hidden="true">↗</span>
									<span className="sr-only"> (abre em nova aba)</span>
								</a>
							)}
						</div>
					</div>

					<section className="feedback-ai-summary" aria-labelledby="resumo-ia">
						<div className="feedback-ai-heading">
							<span className="feedback-ai-mark" aria-hidden="true">
								✳
							</span>
							<div>
								<h2 id="resumo-ia">Resumo das avaliações</h2>
								<p>Uma leitura geral feita por inteligência artificial</p>
							</div>
							<span className="feedback-ai-badge">IA</span>
						</div>
						<p className="feedback-ai-copy">
							{feedbackSummary.text ??
								"Assim que o produto receber avaliações, a IA vai reunir os principais pontos compartilhados."}
						</p>
						{feedbackSummary.text && (
							<p className="feedback-ai-count">
								Com base em {feedbackSummary.feedbackCount}{" "}
								{feedbackSummary.feedbackCount === 1
									? "avaliação"
									: "avaliações"}
							</p>
						)}
					</section>

					<section className="feedback-section" aria-labelledby="avaliacoes">
						<h2 id="avaliacoes">Avaliações do produto</h2>
						{feedback.items.length === 0 ? (
							<p className="feedback-empty">
								{cursor
									? "Não há mais avaliações antigas."
									: "Este produto ainda não tem avaliações."}
							</p>
						) : (
							<ul className="feedback-list">
								{feedback.items.map((review) => (
									<li key={review.id} className="feedback-review">
										<div className="feedback-review-meta">
											<span
												className="feedback-stars"
												role="img"
												aria-label={`Nota ${review.score} de 5`}
											>
												{"★".repeat(review.score)}
												<span>{"★".repeat(5 - review.score)}</span>
											</span>
											<strong>
												{[review.author.first_name, review.author.last_name]
													.filter(Boolean)
													.join(" ")}
											</strong>
											<time dateTime={review.created_at}>
												{dateFormat.format(new Date(review.created_at))}
											</time>
										</div>
										<p>{review.comment}</p>
									</li>
								))}
							</ul>
						)}
						{(cursor || feedback.nextCursor) && (
							<nav
								className="feedback-pagination"
								aria-label="Páginas de avaliações"
							>
								{cursor && (
									<Link href={`${href}#avaliacoes`}>Mais recentes</Link>
								)}
								{feedback.nextCursor && (
									<Link
										href={{
											pathname: href,
											query: { before: feedback.nextCursor },
											hash: "avaliacoes",
										}}
									>
										Mais antigas
									</Link>
								)}
							</nav>
						)}

						<div className="feedback-compose">
							<h3>Deixe sua avaliação</h3>
							{account ? (
								<FeedbackForm
									key={id}
									productId={id}
									showingOlderReviews={Boolean(cursor)}
								/>
							) : (
								<>
									<p>Entre na sua conta para avaliar este produto.</p>
									<Link className="feedback-button" href="/auth/sign-in">
										Entrar para avaliar
									</Link>
								</>
							)}
						</div>
					</section>
				</div>
			</main>
		</div>
	);
}
