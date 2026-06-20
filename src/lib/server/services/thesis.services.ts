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
  keywords: string | null;  
  fileKey: string;
  fileName: string;
}

// Reuses the NewThesisInput but makes all fields optional for updates
export type UpdateThesisInput = Partial<NewThesisInput>;

export const ThesisServices = {
  async insertThesisRecord(db: Database, input: NewThesisInput) {
    const [inserted] = await db
      .insert(schema.thesis)
      .values({
        title: input.title.trim(),
        authors: input.authors.trim(),
        adviser: input.adviser.trim(),
        categoryId: input.categoryId,   // no .trim() — it's an id, not text
        year: input.year,
        abstract: input.abstract.trim(),
        fileKey: input.fileKey,
        fileName: input.fileName
      })
      .returning();

    return inserted;
  },

  async getAllThesisRecords(db: Database) {
    const records = await db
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
        category: schema.category.name,       // joined in, not stored
        categoryId: schema.thesis.categoryId
      })
      .from(schema.thesis)
      .innerJoin(schema.category, eq(schema.thesis.categoryId, schema.category.id));

    return records;
  },

  // ✅ GET SINGLE RECORD BY ID
  async getThesisById(db: Database, id: string) {
    const [record] = await db
      .select({
        id: schema.thesis.id,
        title: schema.thesis.title,
        authors: schema.thesis.authors,
        adviser: schema.thesis.adviser,
        year: schema.thesis.year,
        abstract: schema.thesis.abstract,
        keywords: schema.thesis.keywords,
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

    return record ?? null;
  },

  // ✅ UPDATE THESIS RECORD
  async updateThesisRecord(db: Database, id: string, input: UpdateThesisInput) {
    const updatePayload: Partial<NewThesisInput> = {};

    // Only apply trimming and updates to fields that are actually provided
    if (input.title !== undefined) updatePayload.title = input.title.trim();
    if (input.authors !== undefined) updatePayload.authors = input.authors.trim();
    if (input.adviser !== undefined) updatePayload.adviser = input.adviser.trim();
    if (input.categoryId !== undefined) updatePayload.categoryId = input.categoryId; // no .trim() — it's an id
    if (input.year !== undefined) updatePayload.year = input.year;
    if (input.abstract !== undefined) updatePayload.abstract = input.abstract.trim();
    if (input.keywords !== undefined) updatePayload.keywords = input.keywords?.trim() || null;
    if (input.fileKey !== undefined) updatePayload.fileKey = input.fileKey;
    if (input.fileName !== undefined) updatePayload.fileName = input.fileName;

    const [updated] = await db
      .update(schema.thesis)
      .set(updatePayload)
      .where(eq(schema.thesis.id, id))
      .returning();

    return updated ?? null;
  }
};