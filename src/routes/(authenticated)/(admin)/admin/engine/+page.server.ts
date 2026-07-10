import { redirect, error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { EngineServices } from '$lib/server/services/engine.services';
import { createDb } from '$lib/server/db-client';

export const load: PageServerLoad = async ({ locals, platform }) => {
	if (!locals.user) {
		throw redirect(302, '/auth');
	}

	//@ts-ignore
	if (!platform?.env?.DB) {
		throw error(500, 'DB binding is not configured');
	}
	//@ts-ignore
	const db = createDb(platform.env.DB);

	const control = await EngineServices.getControl(db);
	const output = await EngineServices.getOutput(db);
	const similarity = await EngineServices.getSimilarity(db);
	const templates = await EngineServices.getTemplates(db);
	const blacklist = await EngineServices.getStopWords(db);
	return {
		control,
		output,
		similarity,
		templates,
		blacklist
	};
};
