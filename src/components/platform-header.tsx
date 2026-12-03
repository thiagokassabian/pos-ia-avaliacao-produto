import Link from "next/link";
import { PlatformBrand } from "@/components/platform-brand";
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
		<header className="relative border-b border-[#e7dded] bg-[#fffaf3] text-[#241f34]">
			<div
				aria-hidden="true"
				className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#382066] via-[#7952dc] to-[#d6b6f2]"
			/>
			<div className="mx-auto flex min-h-20 max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4 sm:px-8">
				<PlatformBrand />
				{account ? (
					<div className="flex min-w-0 max-w-full items-center gap-3 sm:gap-4 sm:border-l sm:border-[#e8dff0] sm:pl-5">
						<span
							aria-hidden="true"
							className="grid size-10 shrink-0 place-items-center rounded-full bg-[#eee5fc] text-sm font-bold text-[#5133a1] ring-2 ring-white"
						>
							{initials}
						</span>
						<span className="min-w-0 text-sm">
							<span className="block truncate font-semibold leading-tight">
								{fullName}
							</span>
							<span className="mt-1 block max-w-36 truncate text-xs text-[#776c83] sm:max-w-52">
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
