"use client";

import {
	QueryClient,
	QueryClientProvider,
	useInfiniteQuery,
} from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ProductPage, ProductSummary } from "@/lib/products";

async function fetchProducts(
	cursor: string | null,
	signal: AbortSignal,
): Promise<ProductPage> {
	const params = new URLSearchParams();
	if (cursor) params.set("cursor", cursor);
	const response = await fetch(`/api/v1/products?${params}`, { signal });
	if (!response.ok) throw new Error("Não foi possível carregar os produtos.");
	return response.json();
}

function ProductCard({ product }: { product: ProductSummary }) {
	const [failedImage, setFailedImage] = useState<string | null>(null);

	return (
		<li className="min-w-0">
			<Link
				href={`/products/${product.id}`}
				transitionTypes={["nav-forward"]}
				className="group block h-full rounded-2xl transition-transform duration-300 ease-out motion-safe:hover:-translate-y-2 focus-visible:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5c40cb] motion-reduce:transition-none"
			>
				<article className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#dcd4e6] bg-[#fffcf7] shadow-[0_1px_2px_rgba(36,31,52,0.04)] transition-[border-color,box-shadow] duration-300 ease-out after:absolute after:right-0 after:bottom-0 after:left-0 after:h-1 after:origin-left after:scale-x-0 after:bg-gradient-to-r after:from-[#5c40cb] after:via-[#9c6ee8] after:to-[#d96fab] after:transition-transform after:duration-300 group-hover:border-[#9d87dc] group-hover:shadow-[0_24px_50px_-24px_rgba(68,43,132,0.65),0_12px_24px_-18px_rgba(36,31,52,0.5)] group-hover:after:scale-x-100 group-focus-visible:border-[#9d87dc] group-focus-visible:shadow-[0_18px_42px_-24px_rgba(68,43,132,0.6)] group-focus-visible:after:scale-x-100 motion-reduce:transition-none motion-reduce:after:transition-none">
					<div className="relative grid aspect-[16/10] place-items-center overflow-hidden bg-white after:pointer-events-none after:absolute after:inset-0 after:bg-[radial-gradient(circle_at_50%_45%,rgba(111,76,190,0.12),transparent_68%)] after:opacity-0 after:transition-opacity after:duration-300 group-hover:after:opacity-100 group-focus-visible:after:opacity-100 motion-reduce:after:transition-none">
						{failedImage !== product.imageUrl ? (
							<Image
								alt=""
								fill
								unoptimized
								referrerPolicy="no-referrer"
								src={product.imageUrl}
								className="object-contain transition-transform duration-500 ease-out group-hover:scale-[1.045] group-focus-visible:scale-[1.025] motion-reduce:transition-none"
								onError={() => setFailedImage(product.imageUrl)}
							/>
						) : (
							<span className="text-sm font-medium text-[#625071]">
								Imagem indisponível
							</span>
						)}
					</div>
					<div className="flex-1 p-5 md:p-6">
						<h2 className="mb-2 text-xl leading-tight font-semibold tracking-tight transition-colors duration-300 group-hover:text-[#4c31a0] group-focus-visible:text-[#4c31a0] motion-reduce:transition-none [overflow-wrap:anywhere]">
							{product.name}
						</h2>
						{product.description && (
							<p className="line-clamp-3 leading-relaxed text-[#5d5368] [overflow-wrap:anywhere]">
								{product.description}
							</p>
						)}
					</div>
				</article>
			</Link>
		</li>
	);
}

const buttonClass =
	"rounded-lg border border-[#bcaed4] px-5 py-2.5 font-semibold text-[#4c318e] hover:bg-[#eee7f7] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5c40cb] disabled:opacity-65";

function CatalogList() {
	const {
		data,
		isPending,
		isError,
		isFetching,
		isFetchingNextPage,
		isFetchNextPageError,
		hasNextPage,
		fetchNextPage,
		refetch,
	} = useInfiniteQuery({
		queryKey: ["products"],
		queryFn: ({ pageParam, signal }) => fetchProducts(pageParam, signal),
		initialPageParam: null as string | null,
		getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
		staleTime: 30_000,
	});
	const sentinel = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const element = sentinel.current;
		if (
			!element ||
			!hasNextPage ||
			isFetching ||
			isFetchNextPageError ||
			!("IntersectionObserver" in window)
		)
			return;
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) {
					void fetchNextPage({ cancelRefetch: false });
				}
			},
			{ rootMargin: "160px" },
		);
		observer.observe(element);
		return () => observer.disconnect();
	}, [fetchNextPage, hasNextPage, isFetchNextPageError, isFetching]);

	if (isPending) {
		return (
			<p role="status" className="py-8 text-[#5d5368]">
				Carregando produtos…
			</p>
		);
	}

	if (isError && !data) {
		return (
			<div className="rounded-2xl border border-[#dcd4e6] bg-[#fffcf7] p-6">
				<p role="alert" className="mb-4 text-red-800">
					Não foi possível carregar o catálogo.
				</p>
				<button
					type="button"
					className={buttonClass}
					disabled={isFetching}
					onClick={() => void refetch()}
				>
					Tentar novamente
				</button>
			</div>
		);
	}

	const products = data?.pages.flatMap((page) => page.items) ?? [];
	if (!products.length) {
		return (
			<div className="rounded-2xl border border-dashed border-[#bcaed4] bg-[#fffcf7] p-6 sm:p-9">
				<p className="text-lg font-semibold tracking-tight">
					Ainda não há produtos no catálogo.
				</p>
				<p className="mt-1 text-[#5d5368]">
					Os produtos cadastrados aparecerão aqui.
				</p>
			</div>
		);
	}

	return (
		<>
			<ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
				{products.map((product) => (
					<ProductCard key={product.id} product={product} />
				))}
			</ul>
			<div className="mt-8 text-center">
				<div ref={sentinel} aria-hidden="true" />
				{isFetchNextPageError && (
					<p role="alert" className="mb-3 text-red-800">
						Não foi possível carregar mais produtos.
					</p>
				)}
				{hasNextPage ? (
					<button
						type="button"
						className={buttonClass}
						disabled={isFetching}
						onClick={() => void fetchNextPage({ cancelRefetch: false })}
					>
						{isFetchingNextPage
							? "Carregando…"
							: isFetchNextPageError
								? "Tentar novamente"
								: "Carregar mais produtos"}
					</button>
				) : (
					<p className="text-sm text-[#5d5368]">
						Você chegou ao fim do catálogo.
					</p>
				)}
				<span role="status" className="sr-only">
					{isFetchingNextPage ? "Carregando mais produtos." : ""}
				</span>
			</div>
		</>
	);
}

export function ProductCatalog() {
	const [queryClient] = useState(() => new QueryClient());
	return (
		<QueryClientProvider client={queryClient}>
			<CatalogList />
		</QueryClientProvider>
	);
}
