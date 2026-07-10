import { eq, and } from 'drizzle-orm';
import { type DrizzleD1Database } from 'drizzle-orm/d1';
import * as schema from '$lib/server/db/schema';
import * as authschema from '$lib/server/db/auth.schema';

const fullSchema = { ...schema, ...authschema };
export type Database = DrizzleD1Database<typeof fullSchema>;

export const UserServices = {
	async getAllUserByScope(db: Database, scope: string) {
		const records = await db
			.select({
				id: schema.user.id,
				name: schema.user.name,
				email: schema.user.email,
				image: schema.user.image,
				scope: schema.account.scope,
				status: schema.account.status,
				createdAt: schema.user.createdAt,
				updatedAt: schema.user.updatedAt
			})
			.from(schema.user)
			.innerJoin(schema.account, eq(schema.user.id, schema.account.userId))
			.where(eq(schema.account.scope, scope));

		return records;
	},

	async updateHistoryTopic(db: Database, id: string, userId: string, topic: string) {
		const [updatedRecord] = await db
			.update(schema.history)
			.set({
				selectedtopic: topic,
				state: 'pre-approve',
				updatedAt: new Date()
			})
			.where(and(eq(schema.history.id, id), eq(schema.history.accountid, userId)))
			.returning();

		return updatedRecord || null;
	},

	async updateStudentAccount(
		db: Database,
		id: string,
		name: string,
		active: string,
		scope = 'student'
	) {
		// Verify user exists with correct scope
		const [user] = await db
			.select({
				userId: schema.user.id,
				accountId: schema.account.id
			})
			.from(schema.user)
			.innerJoin(schema.account, eq(schema.user.id, schema.account.userId))
			.where(and(eq(schema.user.id, id), eq(schema.account.scope, scope)))
			.limit(1);

		if (!user) {
			throw new Error(`User with id ${id} and scope ${scope} not found`);
		}

		// Update user name
		const [updatedUser] = await db
			.update(schema.user)
			.set({
				name: name,
				updatedAt: new Date()
			})
			.where(eq(schema.user.id, id))
			.returning();

		// Update account status
		const [updatedAccount] = await db
			.update(schema.account)
			.set({
				status: active,
				updatedAt: new Date()
			})
			.where(and(eq(schema.account.userId, id), eq(schema.account.scope, scope)))
			.returning();

		if (!updatedUser || !updatedAccount) {
			throw new Error('Failed to update user or account');
		}

		// Return the combined updated data
		return {
			id: updatedUser.id,
			name: updatedUser.name,
			email: updatedUser.email,
			image: updatedUser.image,
			status: updatedAccount.status,
			scope: updatedAccount.scope,
			createdAt: updatedUser.createdAt,
			updatedAt: updatedUser.updatedAt
		};
	}
};
