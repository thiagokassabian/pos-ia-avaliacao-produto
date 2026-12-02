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
		</>
	);
}
