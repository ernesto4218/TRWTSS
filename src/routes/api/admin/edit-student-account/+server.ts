import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { createDb } from '$lib/server/db-client';
import { ThesisServices } from '$lib/server/services/thesis.services';
import { UserServices } from '$lib/server/services/user.service';

export const POST: RequestHandler = async ({ request, platform }) => {
	//@ts-ignore
	if (!platform?.env?.DB) {
		throw error(500, 'Database binding is not configured');
	}

	try {
		const body = (await request.json()) as { id: string; name: string; active: string };
		const { id, name, active } = body;

		//@ts-ignore
		const db = createDb(platform.env.DB);

		const updated = await UserServices.updateStudentAccount(db, id, name, active);
		return json({ success: true, updated: updated }, { status: 201 });
	} catch (err: any) {
		console.error('Failed to update student information:', err);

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
