"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type SignInInput, signInSchema } from "@/lib/sign-in";

const inputClassName =
	"h-12 w-full rounded-[0.65rem] border border-[#b3a8b6] bg-[#fffaf3] px-3.5 text-base outline-offset-2 placeholder:text-[#766e7d] focus-visible:outline-2 focus-visible:outline-[#5c40cb] aria-invalid:border-red-700";

export function SignInForm() {
	const [showPassword, setShowPassword] = useState(false);
	const {
		register,
		handleSubmit,
		setError,
		formState: { errors, isSubmitting, isSubmitSuccessful },
	} = useForm<SignInInput>({ resolver: zodResolver(signInSchema) });

	const busy = isSubmitting || isSubmitSuccessful;

	async function signIn(input: SignInInput) {
		try {
			const response = await fetch("/api/v1/sign-in", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(input),
			});
			if (response.status === 200) {
				// Reload Home with the new cookie even if its anonymous view was prefetched.
				window.location.replace("/");
				return;
			}
			const result = await response.json().catch(() => null);
			setError("root", {
				message:
					typeof result?.message === "string"
						? result.message
						: "Não foi possível entrar. Tente novamente.",
			});
		} catch {
			setError("root", { message: "Confira sua conexão e tente novamente." });
		}
	}

	return (
		<form
			className="mt-8 space-y-5"
			noValidate
			aria-busy={busy}
			onSubmit={handleSubmit(signIn)}
		>
			{(errors.root || errors.email || errors.password) && (
				<p
					role="alert"
					className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
				>
					{errors.root?.message ?? "Confira os campos destacados."}
				</p>
			)}
			<div>
				<label
					className="mb-1.5 block text-sm font-semibold"
					htmlFor="sign-in-email"
				>
					E-mail
				</label>
				<Input
					{...register("email")}
					id="sign-in-email"
					type="email"
					autoComplete="username"
					placeholder="voce@exemplo.com"
					className={inputClassName}
					aria-invalid={Boolean(errors.email)}
					aria-describedby={errors.email ? "sign-in-email-error" : undefined}
					readOnly={busy}
					required
				/>
				{errors.email && (
					<p id="sign-in-email-error" className="mt-1 text-sm text-red-800">
						{errors.email.message}
					</p>
				)}
			</div>
			<div>
				<label
					className="mb-1.5 block text-sm font-semibold"
					htmlFor="sign-in-password"
				>
					Senha
				</label>
				<div className="relative">
					<Input
						{...register("password")}
						id="sign-in-password"
						type={showPassword ? "text" : "password"}
						autoComplete="current-password"
						className={`${inputClassName} pr-22`}
						aria-invalid={Boolean(errors.password)}
						aria-describedby={
							errors.password ? "sign-in-password-error" : undefined
						}
						readOnly={busy}
						required
					/>
					<button
						type="button"
						className="absolute inset-y-0 right-1 rounded-md px-3 text-sm font-semibold text-[#5133b7] focus-visible:outline-2 focus-visible:outline-[#5c40cb]"
						aria-controls="sign-in-password"
						aria-pressed={showPassword}
						aria-label="Mostrar senha"
						onClick={() => setShowPassword((visible) => !visible)}
					>
						{showPassword ? "Ocultar" : "Mostrar"}
					</button>
				</div>
				{errors.password && (
					<p id="sign-in-password-error" className="mt-1 text-sm text-red-800">
						{errors.password.message}
					</p>
				)}
			</div>
			<Button
				type="submit"
				disabled={busy}
				className="h-12 w-full rounded-[0.65rem] bg-[#5c40cb] px-4 font-semibold text-white shadow-[0_5px_12px_#5133b728] hover:enabled:bg-[#4930a5] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#5c40cb] disabled:opacity-65"
			>
				{busy ? "Entrando…" : "Entrar"}
			</Button>
		</form>
	);
}
