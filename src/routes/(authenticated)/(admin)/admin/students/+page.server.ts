import { redirect, error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { ThesisServices } from '$lib/server/services/thesis.services';
import { createDb } from '$lib/server/db-client';
import { UserServices } from '$lib/server/services/user.service';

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

	const accounts = await UserServices.getAllUserByScope(db, 'student');
	console.log(accounts);
	return {
		accounts
	};
};
