import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { createDb } from '$lib/server/db-client';
import { ThesisServices } from '$lib/server/services/thesis.services';
import { EngineServices } from '$lib/server/services/engine.services';

export const POST: RequestHandler = async ({ request, platform }) => {
	//@ts-ignore
	if (!platform?.env?.DB) {
		throw error(500, 'Database binding is not configured');
	}

	try {
		const body = (await request.json()) as {
			newTemplate: string;
		};
		const { newTemplate } = body;

		//@ts-ignore
		const db = createDb(platform.env.DB);
		const insertTemplate = await EngineServices.insertTemplate(db, newTemplate);

		return json({ success: true, template: insertTemplate }, { status: 201 });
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

export const DELETE: RequestHandler = async ({ request, platform }) => {
	//@ts-ignore
	if (!platform?.env?.DB) {
		throw error(500, 'Database binding is not configured');
	}

	try {
		const body = (await request.json()) as {
			id: string;
		};

		const { id } = body;

		if (!id) {
			return json({ message: 'Template ID is required' }, { status: 400 });
		}

		//@ts-ignore
		const db = createDb(platform.env.DB);

		await EngineServices.deleteTemplate(db, id);

		return json({ success: true }, { status: 200 });
	} catch (err: any) {
		console.error('Failed to delete template:', err);

		return json(
			{ message: 'An unexpected error occurred while deleting the template.' },
			{ status: 500 }
		);
	}
};
