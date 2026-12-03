import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PageTransition } from "@/components/page-transition";
import "./globals.css";

export const metadata: Metadata = { title: "Conta | Engajamento" };

export default function Layout({ children }: { children: ReactNode }) {
	return (
		<html lang="pt-BR">
			<body suppressHydrationWarning>
				<a href="#conteudo" className="skip-link">
					Pular para o conteúdo
				</a>
				<PageTransition>{children}</PageTransition>
			</body>
		</html>
	);
}
