export function hasSameRequestOrigin(request: Request): boolean {
	if (request.headers.get("sec-fetch-site") === "cross-site") return false;

	const origin = request.headers.get("origin");
	if (origin === null) return true;

	const requestUrl = new URL(request.url);
	const host = request.headers.get("host");
	// Next can use an internal listen address or port in request.url.
	const expectedOrigin =
		process.env.APP_ORIGIN ||
		(host ? `${requestUrl.protocol}//${host}` : requestUrl.origin);
	return origin === expectedOrigin;
}
