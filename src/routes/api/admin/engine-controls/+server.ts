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
			enabled: boolean;
			recencyYears: number;
			analysisDepth: string;
			scopeMode: string;
		};
		const { enabled, recencyYears, analysisDepth, scopeMode } = body;

		//@ts-ignore
		const db = createDb(platform.env.DB);
		const insertControl = await EngineServices.insertControl(
			db,
			enabled,
			recencyYears,
			analysisDepth,
			scopeMode
		);
		return json({ success: true, control: insertControl }, { status: 201 });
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
