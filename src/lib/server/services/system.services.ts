import { eq, and } from 'drizzle-orm';
import { type DrizzleD1Database } from 'drizzle-orm/d1';
import * as schema from '$lib/server/db/schema';
import * as authschema from '$lib/server/db/auth.schema';

const fullSchema = { ...schema, ...authschema };
export type Database = DrizzleD1Database<typeof fullSchema>;

export const SystemServices = {
  async insertHistory(db: Database, program: string, category: string, keywords: string, rawresponse: string, cleanresponse: string, context: string, userId: string) {
    const [inserted] = await db
      .insert(schema.history)
      .values({
        accountid: userId,
        program: program,
        category: category,
        keywords: keywords,
        rawresponse: rawresponse,
        cleanresponse: cleanresponse,
        context: context,
      })
      .returning();

    return inserted;
  },

  async getHistoryId(db: Database, accountid: string, id: string) {
    const [record] = await db
      .select({
        id: schema.history.id,
        program: schema.history.program,
        category: schema.history.category,
        keywords: schema.history.keywords,
        rawresponse: schema.history.rawresponse,
        cleanresponse: schema.history.cleanresponse,
        context: schema.history.context,
        createdAt: schema.history.createdAt,
        updatedAt: schema.history.rawresponse, 
      })
      .from(schema.history)
      .where(
        and(
          eq(schema.history.id, id),
          eq(schema.history.accountid, accountid) 
        )
      );

    if (!record) return null;

    return { ...record };
  },

  async getAllUserHistoryId(db: Database, userId: string) {
    const records = await db
      .select({
        id: schema.history.id,
        program: schema.history.program,
        category: schema.history.category,
        keywords: schema.history.keywords,
        rawresponse: schema.history.rawresponse,
        cleanresponse: schema.history.cleanresponse,
        context: schema.history.context,
        createdAt: schema.history.createdAt,
        updatedAt: schema.history.updatedAt, // <-- also fixed this, was pointing to rawresponse
      })
      .from(schema.history)
      .where(eq(schema.history.accountid, userId));

    return records; // always an array, empty if no results
  },
  
  async updateHistoryTopic(db: Database, id: string, userId: string, topic: string) {
    const [updatedRecord] = await db
      .update(schema.history)
      .set({ 
        selectedtopic: topic,
        state: 'pre-approve',
        updatedAt: new Date()
      })
      .where(
        and(
          eq(schema.history.id, id),
          eq(schema.history.accountid, userId)
        )
      )
      .returning();

    return updatedRecord || null;
  },
};
