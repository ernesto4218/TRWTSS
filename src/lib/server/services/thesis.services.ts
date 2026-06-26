import { type DrizzleD1Database } from 'drizzle-orm/d1';
import * as schema from '$lib/server/db/schema';
import * as authschema from '$lib/server/db/auth.schema';
import { eq } from 'drizzle-orm';

const fullSchema = { ...schema, ...authschema };

export type Database = DrizzleD1Database<typeof fullSchema>;

export interface NewThesisInput {
	title: string;
	authors: string;
	adviser: string;
	categoryId: string;
	year: number;
	abstract: string;
	limitations: string;
	introduction: string;
	program: string;
	keywordIds: string[];
	fileKey: string;
	fileName: string;
}

// Reuses the NewThesisInput but makes all fields optional for updates
export type UpdateThesisInput = Partial<NewThesisInput>;

export const ThesisServices = {
	// ✅ INSERT RECORD
	async insertThesisRecord(db: Database, input: NewThesisInput) {
		// 1. Insert the main thesis record
		const [inserted] = await db
			.insert(schema.thesis)
			.values({
				title: input.title.trim(),
				authors: input.authors.trim(),
				adviser: input.adviser.trim(),
				categoryId: input.categoryId,
				year: input.year,
				abstract: input.abstract.trim(),
				introduction: input.introduction.trim(),
				limitations: input.limitations.trim(),
				program: input.program.trim(),
				fileKey: input.fileKey,
				fileName: input.fileName
			})
			.returning();

		// 2. Insert the keyword mappings if any exist
		if (input.keywordIds && input.keywordIds.length > 0) {
			const keywordLinks = input.keywordIds.map((keywordId) => ({
				thesisId: inserted.id,
				keywordId: keywordId
			}));

			await db.insert(schema.thesisKeyword).values(keywordLinks);
		}

		return inserted;
	},

	// ✅ GET ALL RECORDS
	async getAllThesisRecords(db: Database) {
		// 1. Fetch all theses with their category
		const records = await db
			.select({
				id: schema.thesis.id,
				title: schema.thesis.title,
				authors: schema.thesis.authors,
				adviser: schema.thesis.adviser,
				year: schema.thesis.year,
				abstract: schema.thesis.abstract,
				introduction: schema.thesis.introduction,
				limitations: schema.thesis.limitations,
				program: schema.thesis.program,
				fileKey: schema.thesis.fileKey,
				fileName: schema.thesis.fileName,
				createdAt: schema.thesis.createdAt,
				updatedAt: schema.thesis.updatedAt,
				category: schema.category.name,
				categoryId: schema.thesis.categoryId
			})
			.from(schema.thesis)
			.innerJoin(schema.category, eq(schema.thesis.categoryId, schema.category.id));

		// 2. Fetch all keyword links
		const allKeywords = await db
			.select({
				thesisId: schema.thesisKeyword.thesisId,
				id: schema.keyword.id,
				name: schema.keyword.name
			})
			.from(schema.thesisKeyword)
			.innerJoin(schema.keyword, eq(schema.thesisKeyword.keywordId, schema.keyword.id));

		// 3. Stitch them together in memory (prevents row duplication from SQL joins)
		return records.map((record) => ({
			...record,
			keywords: allKeywords
				.filter((k) => k.thesisId === record.id)
				.map((k) => ({ id: k.id, name: k.name }))
		}));
	},

	// ✅ GET SINGLE RECORD BY ID
	async getThesisById(db: Database, id: string) {
		// 1. Fetch the thesis
		const [record] = await db
			.select({
				id: schema.thesis.id,
				title: schema.thesis.title,
				authors: schema.thesis.authors,
				adviser: schema.thesis.adviser,
				year: schema.thesis.year,
				abstract: schema.thesis.abstract,
				fileKey: schema.thesis.fileKey,
				fileName: schema.thesis.fileName,
				createdAt: schema.thesis.createdAt,
				updatedAt: schema.thesis.updatedAt,
				category: schema.category.name,
				categoryId: schema.thesis.categoryId
			})
			.from(schema.thesis)
			.innerJoin(schema.category, eq(schema.thesis.categoryId, schema.category.id))
			.where(eq(schema.thesis.id, id))
			.limit(1);

		if (!record) return null;

		// 2. Fetch its associated keywords
		const keywords = await db
			.select({
				id: schema.keyword.id,
				name: schema.keyword.name
			})
			.from(schema.thesisKeyword)
			.innerJoin(schema.keyword, eq(schema.thesisKeyword.keywordId, schema.keyword.id))
			.where(eq(schema.thesisKeyword.thesisId, id));

		// 3. Return the combined result
		return { ...record, keywords };
	},

	// ✅ UPDATE THESIS RECORD
	async updateThesisRecord(db: Database, input: UpdateThesisInput & { id: string }) {
		const { id, keywordIds, ...fields } = input;

		const updatePayload: Partial<NewThesisInput> = {};

		if (fields.title !== undefined) updatePayload.title = fields.title.trim();
		if (fields.program !== undefined) updatePayload.program = fields.program.trim();
		if (fields.authors !== undefined) updatePayload.authors = fields.authors.trim();
		if (fields.adviser !== undefined) updatePayload.adviser = fields.adviser.trim();
		if (fields.categoryId !== undefined) updatePayload.categoryId = fields.categoryId;
		if (fields.year !== undefined) updatePayload.year = fields.year;
		if (fields.abstract !== undefined) updatePayload.abstract = fields.abstract.trim();
		if (fields.introduction !== undefined) updatePayload.abstract = fields.introduction.trim();
		if (fields.limitations !== undefined) updatePayload.abstract = fields.limitations.trim();
		if (fields.fileKey !== undefined) updatePayload.fileKey = fields.fileKey;
		if (fields.fileName !== undefined) updatePayload.fileName = fields.fileName;

		let updated = null;

		// 1. Update the thesis table (if there are fields to update)
		if (Object.keys(updatePayload).length > 0) {
			[updated] = await db
				.update(schema.thesis)
				.set({ ...updatePayload, updatedAt: new Date() })
				.where(eq(schema.thesis.id, id))
				.returning();
		}

		// 2. Sync the Many-to-Many Keyword Relationships
		if (keywordIds !== undefined) {
			await db.delete(schema.thesisKeyword).where(eq(schema.thesisKeyword.thesisId, id));

			if (keywordIds.length > 0) {
				await db
					.insert(schema.thesisKeyword)
					.values(keywordIds.map((keywordId) => ({ thesisId: id, keywordId })));
			}
		}

		return updated ?? null;
	},

	// ✅ GET ALL KEYWORDS
	async getKeywords(db: Database) {
		const keywords = await db
			.select({
				id: schema.keyword.id,
				name: schema.keyword.name
			})
			.from(schema.keyword)
			.orderBy(schema.keyword.name); // Sorts alphabetically (A-Z)

		return keywords;
	},

	// ✅ GET ALL CATEGORIES
	async getCategories(db: Database) {
		const categories = await db
			.select({
				id: schema.category.id,
				name: schema.category.name
			})
			.from(schema.category)
			.orderBy(schema.category.name); // Sorts alphabetically (A-Z)

		return categories;
	},

	// ✅ INSERT KEYWORD
	async insertKeyword(db: Database, keyword: string) {
		const [inserted] = await db
			.insert(schema.keyword)
			.values({
				name: keyword
			})
			.returning();

		return inserted;
	},

	// ✅ INSERT CATEGORY
	async insertCategory(db: Database, keyword: string) {
		const [inserted] = await db
			.insert(schema.category)
			.values({
				name: keyword
			})
			.returning();

		return inserted;
	},

	async deleteKeyword(db: Database, id: string) {
		await db.delete(schema.keyword).where(eq(schema.keyword.id, id));
	},

	async deleteCategory(db: Database, id: string) {
		await db.delete(schema.category).where(eq(schema.category.id, id));
	},

	// ✅ DELETE REPOSITORY
	async deleteThesisRecord(db: Database, id: string) {
		await db.delete(schema.thesisKeyword).where(eq(schema.thesisKeyword.thesisId, id));
		const [deleted] = await db.delete(schema.thesis).where(eq(schema.thesis.id, id)).returning();

		return deleted ?? null;
	}
};
