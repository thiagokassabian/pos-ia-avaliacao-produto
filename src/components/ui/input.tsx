import type { ComponentProps } from "react";

export function Input(props: ComponentProps<"input">) {
	return (
		<input
			className="h-11 w-full rounded-lg border border-emerald-950/20 bg-white px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 aria-invalid:border-red-600"
			{...props}
		/>
	);
}
