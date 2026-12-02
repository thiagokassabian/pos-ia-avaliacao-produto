import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PlatformHeader } from "@/components/platform-header";
import { ProductCatalog } from "@/components/product-catalog";
import { getCurrentAccount } from "@/server/session";

export const metadata: Metadata = { title: "Produtos | Avaliação de Produto" };

export default async function Home() {
	if (!(await getCurrentAccount())) redirect("/auth/sign-in");

	return (
		<div className="min-h-screen bg-[#fff7ec] text-[#241f34]">
			<PlatformHeader />
			<main className="mx-auto max-w-[78rem] px-5 pt-6 pb-14 sm:px-8 lg:pt-9">
				<section aria-labelledby="catalog-title">
					<div className="relative isolate mb-8 overflow-hidden rounded-[1.6rem] bg-[#1d1533] px-6 py-9 text-[#fff6e9] sm:px-10 sm:py-12 lg:mb-10">
						<div
							aria-hidden="true"
							className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_91%_22%,#6d4c9777,transparent_68%)]"
						/>
						<div
							aria-hidden="true"
							className="pointer-events-none absolute -top-[215px] -right-[98px] -z-10 h-[470px] w-[470px] rounded-full border border-[#bdacf3]/35 shadow-[0_0_0_32px_#ac92e318,0_0_0_64px_#ac92e315,0_0_0_96px_#ac92e311]"
						/>
						<h1
							id="catalog-title"
							className="text-4xl leading-[1.05] font-semibold tracking-tight sm:text-5xl lg:text-6xl"
						>
							Explore os produtos
						</h1>
						<p className="mt-4 max-w-[38ch] leading-relaxed text-[#e2d9ee] sm:text-lg">
							Abra um produto para conhecer seus detalhes e ler as avaliações.
						</p>
					</div>
					<div className="page-transition page-transition-forward">
						<ProductCatalog />
					</div>
				</section>
			</main>
		</div>
	);
}
