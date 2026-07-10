import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { createDb } from '$lib/server/db-client';
import { EngineServices } from '$lib/server/services/engine.services';

export const POST: RequestHandler = async ({ request, platform }) => {
	//@ts-ignore
	if (!platform?.env?.DB) {
		throw error(500, 'Database binding is not configured');
	}

	try {
		const body = (await request.json()) as {
			word: string;
		};

		const { word } = body;

		if (!word?.trim()) {
			return json(
				{
					message: 'Stop word is required.'
				},
				{ status: 400 }
			);
		}

		//@ts-ignore
		const db = createDb(platform.env.DB);

		const insertWord = await EngineServices.insertStopWord(db, word.trim());

		return json(
			{
				success: true,
				word: insertWord
			},
			{ status: 201 }
		);
	} catch (err: any) {
		console.error('Failed to create stop word:', err);

		if (err.message?.includes('UNIQUE constraint failed') || err.message?.includes('D1_ERROR')) {
			return json(
				{
					message: 'This stop word already exists.'
				},
				{ status: 409 }
			);
		}

		return json(
			{
				message: 'An unexpected error occurred while saving the stop word.'
			},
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
			return json(
				{
					message: 'Stop word ID is required.'
				},
				{ status: 400 }
			);
		}

		//@ts-ignore
		const db = createDb(platform.env.DB);

		await EngineServices.deleteStopWord(db, id);

		return json(
			{
				success: true
			},
			{ status: 200 }
		);
	} catch (err) {
		console.error('Failed to delete stop word:', err);

		return json(
			{
				message: 'An unexpected error occurred while deleting the stop word.'
			},
			{ status: 500 }
		);
	}
};
