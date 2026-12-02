import type { ComponentProps } from "react";

export function Button(props: ComponentProps<"button">) {
	return (
		<button
			className="h-11 w-full rounded-lg bg-emerald-900 px-4 font-semibold text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 disabled:opacity-60"
			{...props}
		/>
	);
}
