import Link from "next/link";
import { SignOutButton } from "@/components/sign-out-button";
import { getCurrentAccount } from "@/server/session";

export async function PlatformHeader() {
	const account = await getCurrentAccount();
	const fullName = account ? `${account.firstName} ${account.lastName}` : "";
	const initials = account
		? [account.firstName, account.lastName]
				.map((part) => Array.from(part)[0] ?? "")
				.join("")
				.toLocaleUpperCase("pt-BR")
		: "";

	return (
		<header className="border-b border-[#e7dded] bg-[#fffaf3] text-[#241f34]">
			<div className="mx-auto flex min-h-17 max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
				<Link
					href="/"
					className="flex items-center gap-2.5 rounded-lg text-sm font-bold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5c40cb] sm:text-base"
				>
					<span
						aria-hidden="true"
						className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#5c40cb] text-base text-white"
					>
						✦
					</span>
					Avaliação de Produto
				</Link>
				{account ? (
					<div className="flex min-w-0 max-w-full items-center gap-2.5">
						<span
							aria-hidden="true"
							className="grid size-9 shrink-0 place-items-center rounded-full bg-[#eaddff] text-sm font-bold text-[#4f329a]"
						>
							{initials}
						</span>
						<span className="min-w-0 break-words text-sm">
							<span className="block font-semibold">{fullName}</span>
							<span className="block text-xs text-[#686173]">
								{account.email}
							</span>
						</span>
						<SignOutButton />
					</div>
				) : (
					<Link
						href="/auth/sign-in"
						className="inline-flex min-h-10 items-center rounded-lg border border-[#d9ccef] px-4 text-sm font-semibold text-[#5133b7] hover:bg-[#ede4ff] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#5c40cb]"
					>
						Entrar
					</Link>
				)}
			</div>
		</header>
	);
}
