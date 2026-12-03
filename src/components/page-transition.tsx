"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, ViewTransition } from "react";

export function PageTransition({ children }: { children: ReactNode }) {
	const pathname = usePathname();

	return (
		<ViewTransition key={pathname} name="page">
			<div>{children}</div>
		</ViewTransition>
	);
}
