import { json, error } from '@sveltejs/kit';
import { thesis } from '$lib/server/db/schema';
import { drizzle } from 'drizzle-orm/d1';
import { ThesisServices } from '$lib/server/services/thesis.services'; // Ensure this has an update method
import { createDb } from '$lib/server/db-client';
import type { RequestHandler } from './$types';

const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB

export const PUT: RequestHandler = async ({ request, params, platform }) => {
  const thesisId = params.id;
  if (!thesisId) {
    throw error(400, 'Thesis ID is missing');
  }

  //@ts-ignore
  if (!platform?.env?.DB || !platform?.env?.TRWTSS) {
    throw error(500, 'Storage bindings are not configured');
  }

  const formData = await request.formData();

  const title = formData.get('title');
  const authors = formData.get('authors');
  const adviser = formData.get('adviser');
  const category = formData.get('category');
  const yearRaw = formData.get('year');
  const abstract = formData.get('abstract');
  const keywords = formData.get('keywords');
  const file = formData.get('file');

  // --- Validation ---
  const fieldErrors: Record<string, string> = {};

  if (typeof title !== 'string' || !title.trim()) fieldErrors.title = 'Thesis title is required';
  if (typeof authors !== 'string' || !authors.trim())
    fieldErrors.authors = 'At least one author is required';
  if (typeof adviser !== 'string' || !adviser.trim())
    fieldErrors.adviser = 'Adviser name is required';
  if (typeof category !== 'string' || !category.trim()) fieldErrors.category = 'Select a category';
  if (typeof abstract !== 'string' || !abstract.trim())
    fieldErrors.abstract = 'Abstract is required';

  const year = Number(yearRaw);
  if (!yearRaw || Number.isNaN(year) || year < 1900 || year > 2100) {
    fieldErrors.year = 'Enter a valid year';
  }

  // File is OPTIONAL on Edit. Only validate if they provided one.
  if (file && file instanceof File) {
    const isDocx = file.type === DOCX_MIME || file.name.toLowerCase().endsWith('.docx');
    if (!isDocx) fieldErrors.file = 'Only .docx files are accepted';
    if (file.size === 0) fieldErrors.file = 'The uploaded file is empty';
    if (file.size > MAX_FILE_SIZE) fieldErrors.file = 'File exceeds the 25MB limit';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return json({ success: false, errors: fieldErrors }, { status: 400 });
  }

  //@ts-ignore
  const db = createDb(platform.env.DB);
  
  // Data object we are going to update in D1
  const updateData: any = {
    title: title as string,
    authors: authors as string,
    adviser: adviser as string,
    category: category as string,
    year,
    abstract: abstract as string,
    keywords: typeof keywords === 'string' ? keywords : null,
  };

  // --- File Replacement Logic (if new file provided) ---
  if (file && file instanceof File) {
    const validFile = file as File;
    const newFileId = crypto.randomUUID();
    const newR2Key = `thesis/${newFileId}.docx`;

    // 1. Upload new file to R2
    try {
      //@ts-ignore
      await platform.env.TRWTSS.put(newR2Key, await validFile.arrayBuffer(), {
        httpMetadata: { contentType: DOCX_MIME },
        customMetadata: { originalFilename: validFile.name }
      });
      
      // Assign the new keys to our update payload
      updateData.fileKey = newR2Key;
      updateData.fileName = validFile.name;
    } catch (err) {
      console.error('R2 upload failed during update:', err);
      throw error(502, 'Could not store the new document. Please try again.');
    }
  }

  // --- Update D1 Record ---
  try {
    // Assuming you have an update method like this in your ThesisServices
    // that returns the updated record or success status
    const updated = await ThesisServices.updateThesisRecord(db, thesisId, updateData);

    return json({ success: true, thesis: updated }, { status: 200 });
  } catch (err) {
    // If D1 fails and we uploaded a NEW file, clean it up
    if (updateData.fileKey) {
      try {
        //@ts-ignore
        await platform.env.TRWTSS.delete(updateData.fileKey);
      } catch (cleanupErr) {
        console.error('Failed to clean up orphaned R2 object on update failure:', cleanupErr);
      }
    }
    console.error('D1 update failed:', err);
    throw error(500, 'Could not update the thesis record. Please try again.');
  }
};