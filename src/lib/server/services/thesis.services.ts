import { type DrizzleD1Database } from 'drizzle-orm/d1';
import * as schema from '$lib/server/db/schema';
import * as authschema from '$lib/server/db/auth.schema';

const fullSchema = { ...schema, ...authschema };

export type Database = DrizzleD1Database<typeof fullSchema>;

export interface NewThesisInput {
	title: string;
	authors: string;
	adviser: string;
	category: string;
	year: number;
	abstract: string;
	keywords: string | null;
	fileKey: string;
	fileName: string;
}

export const ThesisServices = {
	async insertThesisRecord(db: Database, input: NewThesisInput) {
		const [inserted] = await db
			.insert(schema.thesis)
			.values({
				title: input.title.trim(),
				authors: input.authors.trim(),
				adviser: input.adviser.trim(),
				category: input.category.trim(),
				year: input.year,
				abstract: input.abstract.trim(),
				keywords: input.keywords?.trim() || null,
				fileKey: input.fileKey,
				fileName: input.fileName
			})
			.returning();

		return inserted;
	}
};
