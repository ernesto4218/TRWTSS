import { json, error } from '@sveltejs/kit';
import { drizzle } from 'drizzle-orm/d1';
import { ThesisServices } from '$lib/server/services/thesis.services';
import { createDb } from '$lib/server/db-client';
import type { RequestHandler } from './$types';

// Adjust these two binding names to match your wrangler.toml if different.
// platform.env.DB     -> D1 database binding
// platform.env.TRWTSS -> R2 bucket binding

const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB

export const POST: RequestHandler = async ({ request, platform }) => {
	//@ts-ignore
	if (!platform?.env?.DB || !platform?.env?.TRWTSS) {
		throw error(500, 'Storage bindings are not configured');
	}

	const formData = await request.formData();

	const title = formData.get('title');
	const authors = formData.get('authors');
	const adviser = formData.get('adviser');
	// Using categoryId to match the new schema, but falling back to 'category' if your frontend still sends that
	const categoryId = formData.get('categoryId') || formData.get('category');
	const yearRaw = formData.get('year');
	const abstract = formData.get('abstract');
	const introduction = formData.get('introduction');
	const limitations = formData.get('limitations');
	const file = formData.get('file');

	// --- Keyword Parsing ---
	// Handling multiple ways the frontend might send an array of keyword IDs
	let keywordIds: string[] = [];
	const keywordsRaw = formData.get('keywords') || formData.get('keywordIds');

	if (typeof keywordsRaw === 'string' && keywordsRaw.trim()) {
		try {
			// If the frontend sends a JSON stringified array: '["uuid1", "uuid2"]'
			keywordIds = JSON.parse(keywordsRaw);
		} catch {
			// If the frontend sends a comma-separated list: 'uuid1,uuid2'
			keywordIds = keywordsRaw
				.split(',')
				.map((id) => id.trim())
				.filter(Boolean);
		}
	} else {
		// If the frontend uses multiple inputs with the same name: <input name="keywords" value="uuid1">
		const allKeywords = formData.getAll('keywords');
		if (allKeywords.length > 0) {
			keywordIds = allKeywords.map((k) => k.toString());
		}
	}

	// --- Validation ---
	const fieldErrors: Record<string, string> = {};

	if (typeof title !== 'string' || !title.trim()) fieldErrors.title = 'Thesis title is required';
	if (typeof authors !== 'string' || !authors.trim())
		fieldErrors.authors = 'At least one author is required';
	if (typeof adviser !== 'string' || !adviser.trim())
		fieldErrors.adviser = 'Adviser name is required';
	if (typeof categoryId !== 'string' || !categoryId.trim())
		fieldErrors.categoryId = 'Select a category';
	if (typeof abstract !== 'string' || !abstract.trim())
		fieldErrors.abstract = 'Abstract is required';
	if (typeof introduction !== 'string' || !introduction.trim())
		fieldErrors.introduction = 'Introduction is required';
	if (typeof limitations !== 'string' || !limitations.trim())
		fieldErrors.limitations = 'Limitations is required';

	const year = Number(yearRaw);
	if (!yearRaw || Number.isNaN(year) || year < 1900 || year > 2100) {
		fieldErrors.year = 'Enter a valid year';
	}

	if (!(file instanceof File)) {
		fieldErrors.file = 'Upload the thesis document';
	} else {
		const isDocx = file.type === DOCX_MIME || file.name.toLowerCase().endsWith('.docx');
		if (!isDocx) fieldErrors.file = 'Only .docx files are accepted';
		if (file.size === 0) fieldErrors.file = 'The uploaded file is empty';
		if (file.size > MAX_FILE_SIZE) fieldErrors.file = 'File exceeds the 25MB limit';
	}

	if (Object.keys(fieldErrors).length > 0) {
		return json({ success: false, errors: fieldErrors }, { status: 400 });
	}

	const validFile = file as File;
	//@ts-ignore
	const db = createDb(platform.env.DB);

	// --- Upload to R2 first; if this fails we never touch D1 ---
	const fileId = crypto.randomUUID();
	const r2Key = `thesis/${fileId}.docx`;

	try {
		//@ts-ignore
		await platform.env.TRWTSS.put(r2Key, await validFile.arrayBuffer(), {
			httpMetadata: {
				contentType: DOCX_MIME
			},
			customMetadata: {
				originalFilename: validFile.name
			}
		});
	} catch (err) {
		console.error('R2 upload failed:', err);
		throw error(502, 'Could not store the uploaded document. Please try again.');
	}

	// --- Insert metadata into D1 ---
	try {
		const inserted = await ThesisServices.insertThesisRecord(db, {
			title: title as string,
			authors: authors as string,
			adviser: adviser as string,
			categoryId: categoryId as string, // Updated mapping
			year,
			abstract: abstract as string,
			introduction: introduction as string,
			limitations: limitations as string,
			keywordIds, // Passing the parsed array of IDs
			fileKey: r2Key,
			fileName: validFile.name
		});

		return json({ success: true, thesis: inserted }, { status: 201 });
	} catch (err) {
		// Roll back the R2 object if the D1 insert fails, so we don't leak orphaned files
		console.error('D1 insert failed:', err);
		try {
			//@ts-ignore
			await platform.env.TRWTSS.delete(r2Key);
		} catch (cleanupErr) {
			console.error('Failed to clean up orphaned R2 object:', cleanupErr);
		}
		throw error(500, 'Could not save the thesis record. Please try again.');
	}
};
