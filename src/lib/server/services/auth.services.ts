import { eq } from 'drizzle-orm';
import { type DrizzleD1Database } from 'drizzle-orm/d1';
import * as schema from '$lib/server/db/schema';
import * as authschema from '$lib/server/db/auth.schema';

// 1. Merge the schemas so TypeScript knows about all tables and relations
const fullSchema = { ...schema, ...authschema };

// 2. Pass the merged schema to the Drizzle type
export type Database = DrizzleD1Database<typeof fullSchema>;

export const AuthServices = {
	/**
	 * Fetch a single user by their ID
	 */
	async getUserById(db: Database, userId: string) {
		return await db.query.user.findFirst({
			where: eq(authschema.user.id, userId)
		});
	},

	/**
	 * Fetch ONLY the connected accounts for a specific user
	 */
	async getAccountsByUserId(db: Database, userId: string) {
		return await db.query.account.findMany({
			// FIX: Changed accountId to userId, as userId is the foreign key!
			where: eq(authschema.account.userId, userId)
		});
	},

	/**
	 * Update a user's name
	 */
	async updateProfile(db: Database, userId: string, newName: string) {
		const result = await db
			.update(authschema.user)
			.set({ name: newName })
			.where(eq(authschema.user.id, userId))
			.returning();

		return result.length > 0;
	},

	/**
	 * Delete a user
	 */
	async deleteUser(db: Database, userId: string) {
		// FIX: Changed `schema.user` to `authschema.user` for consistency
		const result = await db
			.delete(authschema.user)
			.where(eq(authschema.user.id, userId))
			.returning();

		return result.length > 0;
	}
};
