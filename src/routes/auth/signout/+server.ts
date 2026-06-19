import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async (event) => {
	// 1. Perform the signout
	await event.locals.auth.api.signOut({
		headers: event.request.headers
	});

	// 2. Return a success object instead of throwing a redirect
	return json({ success: true });
};
