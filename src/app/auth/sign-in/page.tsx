import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAccount } from "@/server/session";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = {
	title: "Entrar · Avaliação de Produto",
	description: "Acesse sua conta para avaliar os produtos que você usa.",
};

export default async function SignInPage() {
	if (await getCurrentAccount()) redirect("/");
	return (
		<main className="grid min-h-svh bg-[#fff7ec] text-[#241f34] lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
			<section className="mx-auto flex w-full max-w-[34rem] flex-col px-6 py-8 sm:px-10 lg:py-12">
				<Link
					href="/"
					className="flex w-fit items-center gap-2.5 rounded-lg text-base font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5c40cb]"
				>
					<span
						aria-hidden="true"
						className="grid size-9 place-items-center rounded-xl bg-[#5c40cb] text-lg text-white"
					>
						✦
					</span>
					Avaliação de Produto
				</Link>
				<div className="my-auto py-12 sm:py-16">
					<h1 className="text-[clamp(2.5rem,5vw,3.25rem)] leading-tight font-bold tracking-[-0.055em]">
						Entre na sua conta
					</h1>
					<p className="mt-3 text-[#686173]">
						Acesse sua conta para avaliar os produtos que você usa.
					</p>
					<SignInForm />
					<p className="mt-6 border-t border-[#e7ddeb] pt-6 text-sm text-[#686173]">
						Primeira vez aqui?{" "}
						<Link
							href="/auth/signup"
							className="rounded font-semibold text-[#5133b7] underline decoration-[#ae98e2] underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5c40cb]"
						>
							Criar conta
						</Link>
					</p>
				</div>
			</section>
			<aside className="relative isolate hidden min-w-0 items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_90%_8%,#473e7e,transparent_60%),radial-gradient(ellipse_at_15%_100%,#392956,transparent_70%),linear-gradient(#121024,#121024)] px-12 py-16 lg:flex">
				<div className="absolute inset-0 -z-10 bg-[radial-gradient(#b39cdd55_0.8px,transparent_0.8px)] bg-[size:18px_18px] [mask-image:linear-gradient(145deg,#000,transparent_85%)]" />
				<div className="flex w-full max-w-[30rem] flex-col items-center text-center">
					<h2 className="max-w-[11ch] text-[clamp(2.6rem,3.6vw,4rem)] leading-[1.08] font-semibold tracking-[-0.055em] text-[#fff5e7]">
						Boas escolhas começam com boas conversas.
					</h2>
					<p className="mt-5 max-w-[34ch] text-base leading-relaxed text-[#d3cce0]">
						Conheça experiências, compartilhe a sua e ajude outras pessoas a
						escolher.
					</p>
					<div
						aria-hidden="true"
						className="relative mt-14 w-full max-w-[24rem]"
					>
						<div className="absolute inset-0 -rotate-9 rounded-[2rem] border border-[#cabaff40] bg-[#cabaff0d]" />
						<div className="absolute inset-0 rotate-9 rounded-[2rem] border border-[#cabaff40] bg-[#cabaff0d]" />
						<div className="relative rounded-[2rem] border border-[#b5a4f27a] bg-[#28223f] p-[clamp(1.6rem,4vw,3rem)] shadow-[0_18px_70px_#09071267]">
							<div className="flex justify-between gap-2 text-[clamp(1.65rem,3.6vw,3.2rem)] text-[#ffd38d]">
								<span>★</span>
								<span>★</span>
								<span>★</span>
								<span>★</span>
								<span className="text-[#a18dc9]">☆</span>
							</div>
							<div className="mt-6 space-y-3 border-t border-[#dfd3ff2b] pt-6">
								<div className="h-2 rounded-full bg-[#a897ce75]" />
								<div className="h-2 w-4/5 rounded-full bg-[#a897ce60]" />
								<div className="h-2 w-3/5 rounded-full bg-[#a897ce40]" />
							</div>
						</div>
					</div>
					<p className="mt-12 flex items-center gap-3 text-sm font-medium text-[#d7c9f4]">
						<span aria-hidden="true" className="text-[#ffd38d]">
							✦
						</span>
						Sua opinião tem valor
					</p>
				</div>
			</aside>
		</main>
	);
}
