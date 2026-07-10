import { eq, and, desc, count, isNotNull, sql } from 'drizzle-orm';
import { type DrizzleD1Database } from 'drizzle-orm/d1';
import * as schema from '$lib/server/db/schema';
import * as authschema from '$lib/server/db/auth.schema';

const fullSchema = { ...schema, ...authschema };
export type Database = DrizzleD1Database<typeof fullSchema>;

export const SystemServices = {
	async insertHistory(
		db: Database,
		program: string,
		category: string,
		keywords: any, // Use 'any' or 'string | string[]' to catch arrays
		rawresponse: any, // Catch objects
		cleanresponse: any, // Catch objects
		context: string,
		userId: string
	) {
		// 1. Ensure keywords is a single string
		const safeKeywords = Array.isArray(keywords) ? keywords.join(', ') : String(keywords);

		// 2. Ensure JSON responses are strictly strings
		const safeRawResponse =
			typeof rawresponse === 'object' ? JSON.stringify(rawresponse) : String(rawresponse);

		const safeCleanResponse =
			typeof cleanresponse === 'object' ? JSON.stringify(cleanresponse) : String(cleanresponse);

		const [inserted] = await db
			.insert(schema.history)
			.values({
				accountid: userId,
				program: program,
				category: category,
				keywords: safeKeywords, // <-- Fixed
				rawresponse: safeRawResponse, // <-- Fixed
				cleanresponse: safeCleanResponse, // <-- Fixed
				context: context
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
				selected: schema.history.selectedtopic,
				cleanresponse: schema.history.cleanresponse,
				context: schema.history.context,
				createdAt: schema.history.createdAt,
				updatedAt: schema.history.rawresponse
			})
			.from(schema.history)
			.where(and(eq(schema.history.id, id), eq(schema.history.accountid, accountid)));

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
				updatedAt: schema.history.updatedAt // <-- also fixed this, was pointing to rawresponse
			})
			.from(schema.history)
			.where(eq(schema.history.accountid, userId));

		return records; // always an array, empty if no results
	},

	async getAllHistory(db: Database) {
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
				updatedAt: schema.history.updatedAt
			})
			.from(schema.history);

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
	}
};

export const AnalyticsServices = {
	/**
	 * Returns the raw query builders for batching.
	 * Use this if you want to execute multiple analytics queries in a single D1 HTTP request.
	 */
	queries: {
		totalGenerations(db: Database) {
			return db.select({ value: count() }).from(schema.history);
		},

		topPrograms(db: Database, limit = 5) {
			return db
				.select({
					program: schema.history.program,
					total: count()
				})
				.from(schema.history)
				.groupBy(schema.history.program)
				.orderBy(desc(count()))
				.limit(limit);
		},

		topCategories(db: Database, limit = 5) {
			return db
				.select({
					category: schema.history.category,
					total: count()
				})
				.from(schema.history)
				.groupBy(schema.history.category)
				.orderBy(desc(count()))
				.limit(limit);
		},

		// Counts how many times users actually selected a topic (state = 'pre-approve')
		successfulConversions(db: Database) {
			return db
				.select({ value: count() })
				.from(schema.history)
				.where(eq(schema.history.state, 'pre-approve'));
		},

		// Example: Count unique users who have used the system
		uniqueUsers(db: Database) {
			return db
				.select({
					value: sql<number>`count(distinct ${schema.history.accountid})`
				})
				.from(schema.history);
		}
	},

	/**
	 * Executes all core analytics in a single highly-efficient D1 Batch request.
	 * Perfect for a dashboard load function.
	 */
	async getDashboardStats(db: Database) {
		const [
			[totalGenerationsData],
			topProgramsData,
			topCategoriesData,
			[conversionsData],
			[uniqueUsersData]
		] = await db.batch([
			this.queries.totalGenerations(db),
			this.queries.topPrograms(db),
			this.queries.topCategories(db),
			this.queries.successfulConversions(db),
			this.queries.uniqueUsers(db)
		]);

		// Calculate the conversion rate percentage safely
		const totalReqs = totalGenerationsData?.value ?? 0;
		const totalSuccess = conversionsData?.value ?? 0;
		const conversionRate = totalReqs > 0 ? ((totalSuccess / totalReqs) * 100).toFixed(1) : '0.0';

		// Return a clean, heavily reduced object for the frontend
		return {
			overview: {
				totalRequests: totalReqs,
				uniqueUsers: uniqueUsersData?.value ?? 0,
				topicsSelected: totalSuccess,
				successRate: `${conversionRate}%`
			},
			charts: {
				programs: topProgramsData,
				categories: topCategoriesData
			}
		};
	}
};
