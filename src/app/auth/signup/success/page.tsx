import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAccount } from "@/server/session";
import {
	SIGNUP_CONFIRMATION_COOKIE,
	verifySignupConfirmation,
} from "@/server/signup-confirmation";

export default async function SignUpSuccessPage() {
	const confirmation = (await cookies()).get(SIGNUP_CONFIRMATION_COOKIE)?.value;
	if (
		!verifySignupConfirmation(
			confirmation,
			process.env.SIGNUP_CONFIRMATION_SECRET,
		)
	) {
		redirect((await getCurrentAccount()) ? "/" : "/auth/signup");
	}
	return (
		<>
			<span className="signup-check" aria-hidden="true">
				✓
			</span>
			<h1 className="signup-title">Conta criada</h1>
			<p className="signup-intro">Seu cadastro foi concluído com sucesso.</p>
			<Link
				href="/auth/sign-in"
				className="mt-6 inline-flex rounded-lg bg-[#5c40cb] px-5 py-3 font-semibold text-white hover:bg-[#4930a5] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5c40cb]"
			>
				Fazer login
			</Link>
		</>
	);
}
