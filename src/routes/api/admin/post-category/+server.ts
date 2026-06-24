import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { createDb } from '$lib/server/db-client';
import { ThesisServices } from '$lib/server/services/thesis.services';

export const POST: RequestHandler = async ({ request, platform }) => {
	//@ts-ignore
	if (!platform?.env?.DB) {
		throw error(500, 'Database binding is not configured');
	}

	try {
		const body = (await request.json()) as { newCategoryName: string };
		const { newCategoryName } = body;

		if (!newCategoryName || typeof newCategoryName !== 'string' || newCategoryName.trim() === '') {
			return json({ message: 'Invalid Category name provided.' }, { status: 400 });
		}

		const sanitizedName = newCategoryName.trim();

		//@ts-ignore
		const db = createDb(platform.env.DB);

		const insertedCategory = await ThesisServices.insertCategory(db, sanitizedName);
		return json({ success: true, category: insertedCategory }, { status: 201 });
	} catch (err: any) {
		console.error('Failed to create new Category:', err);

		if (err.message?.includes('UNIQUE constraint failed') || err.message?.includes('D1_ERROR')) {
			return json(
				{
					message: 'This Category already exists.',
					errors: { newCategoryName: 'Duplicate Category' }
				},
				{ status: 409 }
			);
		}

		return json(
			{ message: 'An unexpected error occurred while saving the Category.' },
			{ status: 500 }
		);
	}
};
