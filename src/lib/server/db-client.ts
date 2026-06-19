import { drizzle } from 'drizzle-orm/d1';
import * as schema from '$lib/server/db/schema';
import * as authschema from '$lib/server/db/auth.schema';

export const fullSchema = { ...schema, ...authschema };

export function createDb(d1: D1Database) {
	return drizzle(d1, { schema: fullSchema });
}

export type Database = ReturnType<typeof createDb>;
