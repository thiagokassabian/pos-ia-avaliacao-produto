import { createHmac, timingSafeEqual } from "node:crypto";

export const SIGNUP_CONFIRMATION_COOKIE = "signup_confirmation";
export const SIGNUP_CONFIRMATION_MAX_AGE = 300;

function signature(timestamp: string, secret: string) {
	return createHmac("sha256", secret)
		.update(`signup:${timestamp}`)
		.digest("hex");
}

export function createSignupConfirmation(secret: string) {
	const timestamp = String(Math.floor(Date.now() / 1000));
	return `${timestamp}.${signature(timestamp, secret)}`;
}

export function verifySignupConfirmation(
	value: string | undefined,
	secret: string | undefined,
) {
	if (!value || !secret) return false;
	const match = /^(\d{10})\.([0-9a-f]{64})$/.exec(value);
	if (!match) return false;
	const timestamp = Number(match[1]);
	const now = Math.floor(Date.now() / 1000);
	if (timestamp > now || now - timestamp >= SIGNUP_CONFIRMATION_MAX_AGE)
		return false;
	return timingSafeEqual(
		Buffer.from(match[2], "hex"),
		Buffer.from(signature(match[1], secret), "hex"),
	);
}
