export type ProductSummary = {
	id: string;
	name: string;
	description: string | null;
	imageUrl: string;
	externalLink: string;
};

export type ProductPage = {
	items: ProductSummary[];
	nextCursor: string | null;
};
