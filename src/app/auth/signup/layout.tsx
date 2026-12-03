import type { ReactNode } from "react";
import "./signup.css";

function Brand() {
	return (
		<p className="signup-brand">
			<span aria-hidden="true" className="signup-symbol">
				✦
			</span>
			Avaliação de Produto
		</p>
	);
}

export default function SignUpLayout({ children }: { children: ReactNode }) {
	return (
		<main className="signup-shell">
			<aside className="signup-story" aria-label="Sobre a plataforma">
				<div className="signup-orbits" aria-hidden="true">
					<i />
					<i />
					<i />
				</div>
				<Brand />
				<div className="signup-pitch">
					<h2>
						Sua experiência
						<br />
						<span>faz a diferença.</span>
					</h2>
					<p>
						Compartilhe o que você achou dos produtos que usa e ajude outras
						pessoas a fazer escolhas mais informadas.
					</p>
					<figure className="signup-sample">
						<figcaption>
							<span className="signup-sample-icon" aria-hidden="true">
								“
							</span>
							Toda experiência conta
						</figcaption>
						<div className="signup-review">
							<div className="signup-rating">
								<span role="img" aria-label="4 de 5 estrelas">
									★★★★<b>★</b>
								</span>
								<small>Exemplo de avaliação</small>
							</div>
							<blockquote>
								“O produto é fácil de usar e atendeu ao que eu precisava.”
							</blockquote>
						</div>
						<div className="signup-insight">
							<span className="signup-spark" aria-hidden="true">
								✦
							</span>
							<div>
								<strong>Uma opinião que ajuda</strong>
								<p>Detalhes reais fazem diferença na escolha.</p>
							</div>
						</div>
					</figure>
				</div>
			</aside>
			<section className="signup-main">
				<div className="signup-content">
					<div className="signup-mobile-brand">
						<Brand />
					</div>
					{children}
				</div>
			</section>
		</main>
	);
}
