"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
	QueryClient,
	QueryClientProvider,
	useMutation,
} from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type SignUpInput, signUpSchema } from "@/lib/sign-up";

const fields = [
	{
		name: "firstName",
		placeholder: "Ana",
		label: "Primeiro nome",
		autoComplete: "given-name",
		type: "text",
	},
	{
		name: "lastName",
		placeholder: "Silva",
		label: "Sobrenome",
		autoComplete: "family-name",
		type: "text",
	},
	{
		name: "email",
		label: "E-mail",
		autoComplete: "email",
		type: "email",
		placeholder: "voce@exemplo.com",
	},
	{
		name: "password",
		placeholder: "Crie uma senha",
		label: "Senha",
		autoComplete: "new-password",
		type: "password",
	},
	{
		name: "confirmPassword",
		placeholder: "Repita sua senha",
		label: "Confirmação de senha",
		autoComplete: "new-password",
		type: "password",
	},
] as const;

async function registerAccount(input: SignUpInput) {
	const response = await fetch("/api/v1/sign-up", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(input),
	});
	if (response.status !== 201) {
		const result = await response.json().catch(() => null);
		throw new Error(
			result?.message ?? "Não foi possível criar a conta. Tente novamente.",
		);
	}
}

function Form() {
	const router = useRouter();
	const [visible, setVisible] = useState<
		Partial<Record<keyof SignUpInput, boolean>>
	>({});
	const {
		register,
		handleSubmit,
		formState: { errors, isSubmitting },
	} = useForm<SignUpInput>({
		resolver: zodResolver(signUpSchema),
	});
	const mutation = useMutation({
		mutationFn: registerAccount,
		gcTime: 0,
		onSuccess: () => router.replace("/auth/signup/success"),
	});
	const busy = isSubmitting || mutation.isPending || mutation.isSuccess;

	return (
		<form
			noValidate
			className="signup-form space-y-5"
			aria-busy={busy}
			onSubmit={handleSubmit(
				(input) => {
					if (!busy) mutation.mutate(input);
				},
				() => mutation.reset(),
			)}
		>
			{(mutation.isError || Object.keys(errors).length > 0) && (
				<p
					role="alert"
					className="rounded-lg bg-red-50 p-3 text-sm text-red-800"
				>
					{mutation.error?.message ?? "Confira os campos destacados."}
				</p>
			)}
			<fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
				{fields.map(({ name, label, ...props }, index) => (
					<div key={name} className={index < 2 ? "" : "sm:col-span-2"}>
						<label htmlFor={name} className="mb-1.5 block text-sm font-medium">
							{label}
						</label>
						<div className="signup-control">
							<Input
								id={name}
								required
								{...props}
								type={visible[name] ? "text" : props.type}
								{...register(name)}
								aria-invalid={Boolean(errors[name])}
								aria-describedby={errors[name] ? `${name}-error` : undefined}
							/>
							{props.type === "password" && (
								<button
									type="button"
									className="signup-reveal"
									aria-controls={name}
									aria-pressed={Boolean(visible[name])}
									aria-label={`Mostrar ${label.toLowerCase()}`}
									onClick={() =>
										setVisible((current) => ({
											...current,
											[name]: !current[name],
										}))
									}
								>
									<span aria-hidden="true" className="signup-eye" />
								</button>
							)}
						</div>
						{errors[name] && (
							<p id={`${name}-error`} className="mt-1 text-sm text-red-800">
								{errors[name]?.message}
							</p>
						)}
					</div>
				))}
			</fieldset>
			<Button type="submit" disabled={busy}>
				{busy ? "Criando conta…" : "Criar conta"}
			</Button>
		</form>
	);
}

export function SignUpForm() {
	const [client] = useState(() => new QueryClient());
	return (
		<QueryClientProvider client={client}>
			<Form />
		</QueryClientProvider>
	);
}
