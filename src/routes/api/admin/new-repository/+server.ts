import { json, error } from '@sveltejs/kit';
import { ThesisServices } from '$lib/server/services/thesis.services';
import { createDb } from '$lib/server/db-client';
import type { RequestHandler } from './$types';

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
	const categoryId = formData.get('categoryId') || formData.get('category');
	const yearRaw = formData.get('year');
	const abstract = formData.get('abstract');
	const introduction = formData.get('introduction');
	const limitations = formData.get('limitations');
	const program = formData.get('program');
	const file = formData.get('file');

	let keywordIds: string[] = [];
	const keywordsRaw = formData.get('keywords') || formData.get('keywordIds');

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

	if (typeof title !== 'string' || !title.trim()) {
		fieldErrors.title = 'Thesis title is required';
	}

	if (typeof authors !== 'string' || !authors.trim()) {
		fieldErrors.authors = 'At least one author is required';
	}

	if (typeof adviser !== 'string' || !adviser.trim()) {
		fieldErrors.adviser = 'Adviser name is required';
	}

	if (typeof categoryId !== 'string' || !categoryId.trim()) {
		fieldErrors.categoryId = 'Select a category';
	}

	if (typeof abstract !== 'string' || !abstract.trim()) {
		fieldErrors.abstract = 'Abstract is required';
	}

	if (typeof introduction !== 'string' || !introduction.trim()) {
		fieldErrors.introduction = 'Introduction is required';
	}

	if (typeof limitations !== 'string' || !limitations.trim()) {
		fieldErrors.limitations = 'Limitations is required';
	}

	if (typeof program !== 'string' || !program.trim()) {
		fieldErrors.program = 'Program is required';
	}

	const year = Number(yearRaw);
	if (!yearRaw || Number.isNaN(year) || year < 1900 || year > 2100) {
		fieldErrors.year = 'Enter a valid year';
	}

	// File is OPTIONAL
	const validFile = file instanceof File && file.size > 0 ? file : null;

	if (validFile) {
		const isDocx = validFile.type === DOCX_MIME || validFile.name.toLowerCase().endsWith('.docx');

		if (!isDocx) {
			fieldErrors.file = 'Only .docx files are accepted';
		}

		if (validFile.size > MAX_FILE_SIZE) {
			fieldErrors.file = 'File exceeds the 25MB limit';
		}
	}

	if (Object.keys(fieldErrors).length > 0) {
		return json({ success: false, errors: fieldErrors }, { status: 400 });
	}

	//@ts-ignore
	const db = createDb(platform.env.DB);

	let r2Key: string | null = null;
	let fileName: string | null = null;

	// Upload only if a file was provided
	if (validFile) {
		const fileId = crypto.randomUUID();
		r2Key = `thesis/${fileId}.docx`;
		fileName = validFile.name;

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
	}

	// Save thesis metadata
	try {
		const inserted = await ThesisServices.insertThesisRecord(db, {
			title: title as string,
			authors: authors as string,
			adviser: adviser as string,
			categoryId: categoryId as string,
			year,
			abstract: abstract as string,
			introduction: introduction as string,
			limitations: limitations as string,
			program: program as string,
			keywordIds,
			fileKey: r2Key,
			fileName
		});

		return json(
			{
				success: true,
				thesis: inserted
			},
			{ status: 201 }
		);
	} catch (err) {
		console.error('D1 insert failed:', err);

		// Delete uploaded file if database save fails
		if (r2Key) {
			try {
				//@ts-ignore
				await platform.env.TRWTSS.delete(r2Key);
			} catch (cleanupErr) {
				console.error('Failed to clean up orphaned R2 object:', cleanupErr);
			}
		}

		throw error(500, 'Could not save the thesis record. Please try again.');
	}
};
