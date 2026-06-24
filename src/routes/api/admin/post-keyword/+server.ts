import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { createDb } from '$lib/server/db-client';
import { keyword } from '$lib/server/db/schema';
import { ThesisServices } from '$lib/server/services/thesis.services';

export const POST: RequestHandler = async ({ request, platform }) => {
	//@ts-ignore
	if (!platform?.env?.DB) {
		throw error(500, 'Database binding is not configured');
	}

	try {
		const body = (await request.json()) as { newKeywordName: string };
		const { newKeywordName } = body;

		if (!newKeywordName || typeof newKeywordName !== 'string' || newKeywordName.trim() === '') {
			return json({ message: 'Invalid keyword name provided.' }, { status: 400 });
		}

		const sanitizedName = newKeywordName.trim();

		//@ts-ignore
		const db = createDb(platform.env.DB);

		const insertedKeyword = await ThesisServices.insertKeyword(db, sanitizedName);
		console.log(insertedKeyword);

		return json({ success: true, keyword: insertedKeyword }, { status: 201 });
	} catch (err: any) {
		console.error('Failed to create new keyword:', err);

		if (err.message?.includes('UNIQUE constraint failed') || err.message?.includes('D1_ERROR')) {
			return json(
				{
					message: 'This keyword already exists.',
					errors: { newKeywordName: 'Duplicate keyword' }
				},
				{ status: 409 }
			);
		}

		return json(
			{ message: 'An unexpected error occurred while saving the keyword. Duplicate entry' },
			{ status: 500 }
		);
	}
};
