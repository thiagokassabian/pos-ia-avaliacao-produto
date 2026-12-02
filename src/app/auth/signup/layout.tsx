import type { ReactNode } from "react";
import "./signup.css";

function Brand() {
	return (
		<p className="signup-brand">
			<span aria-hidden="true" className="signup-symbol">
				<i />
				<i />
				<i />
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
						Do feedback à<br />
						<span>próxima decisão.</span>
					</h2>
					<p>
						Entenda o que funciona, descubra onde há atrito e escolha o que
						melhorar no seu produto.
					</p>
					<figure className="signup-sample">
						<figcaption>
							<span className="signup-sample-icon" aria-hidden="true">
								“
							</span>
							Uma avaliação em contexto
						</figcaption>
						<div className="signup-review">
							<div className="signup-rating">
								<span role="img" aria-label="4 de 5 estrelas">
									★★★★<b>★</b>
								</span>
								<small>Exemplo de avaliação</small>
							</div>
							<blockquote>
								“Encontrei o produto rápido, mas precisei de ajuda para
								finalizar a compra.”
							</blockquote>
						</div>
						<div className="signup-insight">
							<span className="signup-spark" aria-hidden="true">
								✦
							</span>
							<div>
								<strong>Oportunidade de melhoria</strong>
								<p>Simplificar a etapa de pagamento.</p>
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
