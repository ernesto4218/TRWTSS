import { json, error } from '@sveltejs/kit';
import { createDb } from '$lib/server/db-client';
import { ThesisServices } from '$lib/server/services/thesis.services';
import type { RequestHandler } from './$types';

const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25 MB

export const PUT: RequestHandler = async ({ request, platform }) => {
	//@ts-ignore
	if (!platform?.env?.DB || !platform?.env?.TRWTSS) {
		throw error(500, 'Storage bindings are not configured');
	}

	const formData = await request.formData();

	const id = formData.get('id');
	const title = formData.get('title');
	const program = formData.get('program');
	const authors = formData.get('authors');
	const adviser = formData.get('adviser');
	const categoryId = formData.get('category'); // matches what the frontend sends
	const yearRaw = formData.get('year');
	const abstract = formData.get('abstract');
	const introduction = formData.get('introduction');
	const limitations = formData.get('limitations');
	const file = formData.get('file'); // optional — only present when replacing
	const activeText = formData.get('active');
	const isActiveBoolean = activeText === 'true';

	// --- Keyword parsing (same logic as POST) ---
	let keywordIds: string[] = [];
	const keywordsRaw = formData.get('keywords');

	if (typeof keywordsRaw === 'string' && keywordsRaw.trim()) {
		try {
			keywordIds = JSON.parse(keywordsRaw);
		} catch {
			keywordIds = keywordsRaw
				.split(',')
				.map((id) => id.trim())
				.filter(Boolean);
		}
	} else {
		const allKeywords = formData.getAll('keywords');
		if (allKeywords.length > 0) {
			keywordIds = allKeywords.map((k) => k.toString());
		}
	}

	// --- Validation ---
	const fieldErrors: Record<string, string> = {};

	if (typeof id !== 'string' || !id.trim()) throw error(400, 'Missing thesis ID');

	if (typeof title !== 'string' || !title.trim()) fieldErrors.title = 'Thesis title is required';
	if (typeof program !== 'string' || !program.trim())
		fieldErrors.program = 'Thesis program is required';
	if (typeof authors !== 'string' || !authors.trim())
		fieldErrors.authors = 'At least one author is required';
	if (typeof adviser !== 'string' || !adviser.trim())
		fieldErrors.adviser = 'Adviser name is required';
	if (typeof categoryId !== 'string' || !categoryId.trim())
		fieldErrors.category = 'Select a category';
	if (typeof abstract !== 'string' || !abstract.trim())
		fieldErrors.abstract = 'Abstract is required';
	if (typeof introduction !== 'string' || !introduction.trim())
		fieldErrors.introduction = 'Introduction is required';
	if (typeof limitations !== 'string' || !limitations.trim())
		fieldErrors.limitations = 'Limitations is required';

	const year = Number(yearRaw);
	if (!yearRaw || Number.isNaN(year) || year < 1900 || year > 2100)
		fieldErrors.year = 'Enter a valid year';

	// Only validate the file if one was actually provided
	if (file instanceof File) {
		const isDocx = file.type === DOCX_MIME || file.name.toLowerCase().endsWith('.docx');
		if (!isDocx) fieldErrors.file = 'Only .docx files are accepted';
		if (file.size === 0) fieldErrors.file = 'The uploaded file is empty';
		if (file.size > MAX_FILE_SIZE) fieldErrors.file = 'File exceeds the 25 MB limit';
	}

	if (Object.keys(fieldErrors).length > 0) {
		return json({ success: false, errors: fieldErrors }, { status: 400 });
	}

	//@ts-ignore
	const db = createDb(platform.env.DB);

	// --- Fetch the existing record so we know the old R2 key ---
	const existing = await ThesisServices.getThesisById(db, id as string);
	if (!existing) {
		throw error(404, 'Thesis record not found');
	}

	let newFileKey: string | undefined;

	// --- Replace R2 object only when a new file was uploaded ---
	if (file instanceof File) {
		const fileId = crypto.randomUUID();
		newFileKey = `thesis/${fileId}.docx`;

		try {
			//@ts-ignore
			await platform.env.TRWTSS.put(newFileKey, await file.arrayBuffer(), {
				httpMetadata: { contentType: DOCX_MIME },
				customMetadata: { originalFilename: file.name }
			});
		} catch (err) {
			console.error('R2 upload failed:', err);
			throw error(502, 'Could not store the replacement document. Please try again.');
		}
	}

	// --- Update D1 record ---
	try {
		const updated = await ThesisServices.updateThesisRecord(db, {
			id: id as string,
			title: title as string,
			program: program as string,
			authors: authors as string,
			adviser: adviser as string,
			categoryId: categoryId as string,
			year,
			abstract: abstract as string,
			introduction: introduction as string,
			limitations: limitations as string,
			keywordIds,
			...(newFileKey && { fileKey: newFileKey, fileName: (file as File).name }),
			active: isActiveBoolean as boolean
		});

		// Clean up the old R2 object after the DB write succeeds
		if (newFileKey && existing.fileKey) {
			try {
				//@ts-ignore
				await platform.env.TRWTSS.delete(existing.fileKey);
			} catch (cleanupErr) {
				// Non-fatal — log and move on; the old object becomes orphaned but the record is correct
				console.warn('Could not delete old R2 object:', cleanupErr);
			}
		}

		return json({ success: true, thesis: updated }, { status: 200 });
	} catch (err) {
		console.error('D1 update failed:', err);

		// Roll back the new R2 upload so we don't leave orphaned objects
		if (newFileKey) {
			try {
				//@ts-ignore
				await platform.env.TRWTSS.delete(newFileKey);
			} catch (cleanupErr) {
				console.error('Failed to clean up orphaned R2 object:', cleanupErr);
			}
		}

		throw error(500, 'Could not update the thesis record. Please try again.');
	}
};
