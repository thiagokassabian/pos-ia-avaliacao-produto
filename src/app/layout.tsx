import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = { title: "Conta | Engajamento" };

export default function Layout({ children }: { children: ReactNode }) {
	return (
		<html lang="pt-BR">
		<body suppressHydrationWarning>{children}</body>
		</html>
	);
}
