import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { createDb } from '$lib/server/db-client';
import { keyword } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import { ThesisServices } from '$lib/server/services/thesis.services';

export const POST: RequestHandler = async ({ request, platform }) => {
	//@ts-ignore
	if (!platform?.env?.DB) {
		throw error(500, 'Database binding is not configured');
	}

	try {
		// 1. Parse the expected JSON body
		const body = (await request.json()) as { id: string };
		const { id } = body;

		// 2. Validate the ID
		if (!id || typeof id !== 'string' || id.trim() === '') {
			return json({ message: 'Invalid keyword ID provided.' }, { status: 400 });
		}

		// 3. Initialize the Drizzle client
		//@ts-ignore
		const db = createDb(platform.env.DB);
		await ThesisServices.deleteKeyword(db, id);

		// 5. Return success
		return json({ success: true }, { status: 200 });
	} catch (err: any) {
		console.error('Failed to delete keyword:', err);

		return json(
			{ message: 'An unexpected error occurred while deleting the keyword.' },
			{ status: 500 }
		);
	}
};
