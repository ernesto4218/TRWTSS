import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { ThesisServices } from '$lib/server/services/thesis.services';
import { createDb } from '$lib/server/db-client';

// Option 1: If you have an API endpoint
export const load: PageServerLoad = async ({ params, fetch, platform }) => {
	const { id } = params;

	try {
		//@ts-ignore
		if (!platform?.env?.DB) {
			throw error(500, 'DB binding is not configured');
		}

		//@ts-ignore
		const db = createDb(platform.env.DB);
		console.log(id);
		const thesis = await ThesisServices.getThesisById(db, id);
		console.log(thesis);
		return {
			thesis
		};
	} catch (err) {
		console.error('Error loading thesis:', err);
		throw error(404, 'Thesis not found');
	}
};
