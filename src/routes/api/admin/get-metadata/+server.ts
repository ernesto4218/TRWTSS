import { ThesisServices } from '$lib/server/services/thesis.services';
import { error, json } from '@sveltejs/kit';
import { createDb } from '$lib/server/db-client';

export async function GET({ platform }) {
	//@ts-ignore
	if (!platform?.env?.DB || !platform?.env?.TRWTSS) {
		throw error(500, 'Storage bindings are not configured');
	}

	//@ts-ignore
	const db = createDb(platform.env.DB);
	const keywords = await ThesisServices.getKeywords(db);
	const categories = await ThesisServices.getCategories(db);

	// Returns a standard Response object
	return json({ categories: categories, keywords: keywords });
}
