import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAccount } from "@/server/session";
import { SignUpForm } from "./sign-up-form";

export default async function SignUpPage() {
	if (await getCurrentAccount()) redirect("/");
	return (
		<>
			<h1 className="signup-title">Crie sua conta</h1>
			<p className="signup-intro">Preencha seus dados para começar.</p>
			<SignUpForm />
			<p className="mt-6 border-t border-[#e7ddeb] pt-6 text-sm text-[#686173]">
				Já tem uma conta?{" "}
				<Link
					href="/auth/sign-in"
					className="rounded font-semibold text-[#5133b7] underline decoration-[#ae98e2] underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5c40cb]"
				>
					Entrar
				</Link>
			</p>
		</>
	);
}
