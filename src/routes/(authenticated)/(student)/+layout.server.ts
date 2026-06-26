import { SystemServices } from "$lib/server/services/system.services";
import { error, redirect } from "@sveltejs/kit";
import { createDb } from '$lib/server/db-client';

export async function load({ locals, platform }) {

	if (!locals.user) {
		throw redirect(302, '/auth');
	}

	//@ts-ignore
	if (!platform?.env?.DB) {
		throw error(500, 'DB binding is not configured');
	}
	//@ts-ignore
	const db = createDb(platform.env.DB);
	const user = locals.user;

	const history = await SystemServices.getAllUserHistoryId(db, user.id);
	console.log(history);

	return {
		history: history,
		user: locals.user
	};
}
