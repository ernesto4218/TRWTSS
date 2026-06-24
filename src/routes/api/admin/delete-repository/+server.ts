import { json, error } from '@sveltejs/kit';
import { createDb } from '$lib/server/db-client';
import { ThesisServices } from '$lib/server/services/thesis.services';
import type { RequestHandler } from './$types';

export const DELETE: RequestHandler = async ({ request, platform }) => {
	//@ts-ignore
	if (!platform?.env?.DB || !platform?.env?.TRWTSS) {
		throw error(500, 'Storage bindings are not configured');
	}

	const body = (await request.json()) as { id: string };
	const { id } = body;

	if (typeof id !== 'string' || !id.trim()) {
		throw error(400, 'Missing thesis ID');
	}

	//@ts-ignore
	const db = createDb(platform.env.DB);

	// Fetch first so we know the R2 key to clean up
	const existing = await ThesisServices.getThesisById(db, id);
	if (!existing) {
		throw error(404, 'Thesis record not found');
	}

	// Delete from D1 first
	try {
		await ThesisServices.deleteThesisRecord(db, id);
	} catch (err) {
		console.error('D1 delete failed:', err);
		throw error(500, 'Could not delete the thesis record. Please try again.');
	}

	// Delete from R2 after DB succeeds — non-fatal if it fails
	if (existing.fileKey) {
		try {
			//@ts-ignore
			await platform.env.TRWTSS.delete(existing.fileKey);
		} catch (err) {
			console.warn('Could not delete R2 object:', err);
		}
	}

	return json({ success: true }, { status: 200 });
};
