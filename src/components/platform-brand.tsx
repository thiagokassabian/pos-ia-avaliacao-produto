import Link from "next/link";

export function PlatformBrand({ dark = false }: { dark?: boolean }) {
	return (
		<Link
			href="/"
			className={`flex w-fit min-w-0 items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 ${dark ? "text-[#fff5e7] focus-visible:outline-white" : "text-[#241f34] focus-visible:outline-[#5c40cb]"}`}
		>
			<span
				aria-hidden="true"
				className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#493099] text-xl text-white shadow-[0_5px_12px_rgba(73,48,153,0.2)]"
			>
				✦
			</span>
			<span className="min-w-0">
				<span className="block text-[15px] font-bold leading-tight tracking-tight sm:text-base">
					Avaliação de Produto
				</span>
				<span
					className={`mt-1 block text-xs font-medium ${dark ? "text-[#d3cce0]" : "text-[#706477]"}`}
				>
					Opiniões que ajudam a escolher
				</span>
			</span>
		</Link>
	);
}
