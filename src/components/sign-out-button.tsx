"use client";

import { useState } from "react";

export function SignOutButton() {
	const [pending, setPending] = useState(false);
	const [error, setError] = useState(false);
	async function signOut() {
		setPending(true);
		setError(false);
		try {
			const response = await fetch("/api/v1/sign-out", { method: "POST" });
			if (!response.ok && response.status !== 500) {
				throw new Error("Sign out failed");
			}
			window.location.replace("/auth/sign-in");
		} catch {
			setError(true);
			setPending(false);
		}
	}
	return (
		<div className="text-right">
			<button
				type="button"
				onClick={signOut}
				disabled={pending}
				className="rounded-lg border border-[#d9ccef] px-3 py-2 text-sm font-semibold text-[#5133b7] hover:bg-[#ede4ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5c40cb] disabled:opacity-60"
			>
				{pending ? "Saindo…" : "Sair"}
			</button>
			{error && (
				<p role="alert" className="mt-1 text-xs text-red-800">
					Não foi possível sair. Tente novamente.
				</p>
			)}
		</div>
	);
}
