import { type DrizzleD1Database } from 'drizzle-orm/d1';
import * as schema from '$lib/server/db/schema';
import * as authschema from '$lib/server/db/auth.schema';
import { and, eq, gte, inArray, sql } from 'drizzle-orm';
import { EngineServices } from './engine.services';

const fullSchema = { ...schema, ...authschema };

export type Database = DrizzleD1Database<typeof fullSchema>;

// ============================================================================
// TYPES
// ============================================================================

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
	active: boolean;
}

export type UpdateThesisInput = Partial<NewThesisInput>;

// Statistics Types - Updated to handle null values
export interface ThesisStatistics {
	totalTheses: number;
	byYear: Array<{ year: number; count: number }>;
	byCategory: Array<{ categoryId: string; categoryName: string; count: number }>;
	byProgram: Array<{ program: string; count: number }>;
	activeTheses: number;
	inactiveTheses: number;
	averageKeywordsPerThesis: number;
	yearRange: {
		min: number | null;
		max: number | null;
	};
}

export interface KeywordStatistics {
	totalUniqueKeywords: number;
	topKeywords: Array<{
		keywordId: string;
		keywordName: string;
		usageCount: number;
	}>;
	averageKeywordsPerThesis: number;
}

export interface RecencyStatistics {
	recentYears: number;
	recentTheses: number;
	olderTheses: number;
	percentageRecent: number;
	yearlyBreakdown: Array<{ year: number; count: number }>;
}

export interface CategoryStatistics {
	categoryId: string;
	categoryName: string;
	thesisCount: number;
	yearSpan: number;
}

export interface ProgramStatistics {
	program: string;
	thesisCount: number;
	yearSpan: number;
	averageYear: number;
}

export interface YearlyGrowthData {
	year: number;
	count: number;
	growthPercentage: number;
	yearOverYearChange: number;
}

export interface BasicCounts {
	totalTheses: number;
	totalCategories: number;
	totalKeywords: number;
	activeTheses: number;
	inactiveTheses: number;
}

export interface YearDistribution {
	year: number;
	count: number;
}

// ============================================================================
// THESIS SERVICES
// ============================================================================

export const ThesisServices = {
	// =========================================================================
	// CRUD OPERATIONS
	// =========================================================================

	async insertThesisRecord(db: Database, input: NewThesisInput) {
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
				fileKey: input.fileKey ?? null,
				fileName: input.fileName ?? null
			})
			.returning();

		if (input.keywordIds && input.keywordIds.length > 0) {
			const keywordLinks = input.keywordIds.map((keywordId) => ({
				thesisId: inserted.id,
				keywordId: keywordId
			}));

			await db.insert(schema.thesisKeyword).values(keywordLinks);
		}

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
				introduction: schema.thesis.introduction,
				limitations: schema.thesis.limitations,
				program: schema.thesis.program,
				fileKey: schema.thesis.fileKey,
				fileName: schema.thesis.fileName,
				active: schema.thesis.active,
				createdAt: schema.thesis.createdAt,
				updatedAt: schema.thesis.updatedAt,
				category: schema.category.name,
				categoryId: schema.thesis.categoryId
			})
			.from(schema.thesis)
			.innerJoin(schema.category, eq(schema.thesis.categoryId, schema.category.id));

		const allKeywords = await db
			.select({
				thesisId: schema.thesisKeyword.thesisId,
				id: schema.keyword.id,
				name: schema.keyword.name
			})
			.from(schema.thesisKeyword)
			.innerJoin(schema.keyword, eq(schema.thesisKeyword.keywordId, schema.keyword.id));

		return records.map((record) => ({
			...record,
			keywords: allKeywords
				.filter((k) => k.thesisId === record.id)
				.map((k) => ({ id: k.id, name: k.name }))
		}));
	},

	async getAllThesisRecordsWithCategory(db: Database, categoryId: string) {
		const engine = await EngineServices.getControl(db);

		const recency = engine?.recency ?? 5;
		const depth = engine?.depth ?? 'full';
		const scope = engine?.scope ?? 'category';

		const currentYear = new Date().getFullYear();
		const cutoffYear = currentYear - recency;

		const scopeCondition =
			scope === 'global' ? undefined : eq(schema.thesis.categoryId, categoryId);

		const recencyCondition = gte(schema.thesis.year, cutoffYear);

		const whereCondition = scopeCondition
			? and(scopeCondition, recencyCondition)
			: recencyCondition;

		const baseFields = {
			id: schema.thesis.id,
			title: schema.thesis.title,
			authors: schema.thesis.authors,
			adviser: schema.thesis.adviser,
			year: schema.thesis.year,
			introduction: schema.thesis.introduction,
			limitations: schema.thesis.limitations,
			abstract: schema.thesis.abstract,
			program: schema.thesis.program,
			fileKey: schema.thesis.fileKey,
			fileName: schema.thesis.fileName,
			active: schema.thesis.active,
			createdAt: schema.thesis.createdAt,
			updatedAt: schema.thesis.updatedAt,
			category: schema.category.name,
			categoryId: schema.thesis.categoryId
		};

		const selectFields =
			depth === 'abstracts'
				? baseFields
				: {
						...baseFields,
						introduction: schema.thesis.introduction,
						limitations: schema.thesis.limitations
					};

		const records = await db
			.select(selectFields)
			.from(schema.thesis)
			.where(whereCondition)
			.innerJoin(schema.category, eq(schema.thesis.categoryId, schema.category.id))
			.limit(5);

		if (records.length === 0) {
			return [];
		}

		const thesisIds = records.map((r) => r.id);

		const allKeywords = await db
			.select({
				thesisId: schema.thesisKeyword.thesisId,
				id: schema.keyword.id,
				name: schema.keyword.name
			})
			.from(schema.thesisKeyword)
			.innerJoin(schema.keyword, eq(schema.thesisKeyword.keywordId, schema.keyword.id))
			.where(inArray(schema.thesisKeyword.thesisId, thesisIds));

		return records.map((record) => ({
			...record,
			keywords: allKeywords
				.filter((k) => k.thesisId === record.id)
				.map((k) => ({ id: k.id, name: k.name }))
		}));
	},

	async getThesisById(db: Database, id: string) {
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
				active: schema.thesis.active,
				introduction: schema.thesis.introduction,
				limitations: schema.thesis.limitations,
				updatedAt: schema.thesis.updatedAt,
				category: schema.category.name,
				categoryId: schema.thesis.categoryId
			})
			.from(schema.thesis)
			.innerJoin(schema.category, eq(schema.thesis.categoryId, schema.category.id))
			.where(eq(schema.thesis.id, id))
			.limit(1);

		if (!record) return null;

		const keywords = await db
			.select({
				id: schema.keyword.id,
				name: schema.keyword.name
			})
			.from(schema.thesisKeyword)
			.innerJoin(schema.keyword, eq(schema.thesisKeyword.keywordId, schema.keyword.id))
			.where(eq(schema.thesisKeyword.thesisId, id));

		return { ...record, keywords };
	},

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
		if (fields.introduction !== undefined) updatePayload.introduction = fields.introduction.trim();
		if (fields.limitations !== undefined) updatePayload.limitations = fields.limitations.trim();
		if (fields.active !== undefined) updatePayload.active = fields.active;

		let updated = null;

		if (Object.keys(updatePayload).length > 0) {
			[updated] = await db
				.update(schema.thesis)
				.set({ ...updatePayload, updatedAt: new Date() })
				.where(eq(schema.thesis.id, id))
				.returning();
		}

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

	async deleteThesisRecord(db: Database, id: string) {
		await db.delete(schema.thesisKeyword).where(eq(schema.thesisKeyword.thesisId, id));
		const [deleted] = await db.delete(schema.thesis).where(eq(schema.thesis.id, id)).returning();

		return deleted ?? null;
	},

	// =========================================================================
	// KEYWORD & CATEGORY OPERATIONS
	// =========================================================================

	async getKeywords(db: Database) {
		const keywords = await db
			.select({
				id: schema.keyword.id,
				name: schema.keyword.name
			})
			.from(schema.keyword)
			.orderBy(schema.keyword.name);

		return keywords;
	},

	async getCategories(db: Database) {
		const categories = await db
			.select({
				id: schema.category.id,
				name: schema.category.name
			})
			.from(schema.category)
			.orderBy(schema.category.name);

		return categories;
	},

	async insertKeyword(db: Database, keyword: string) {
		const [inserted] = await db
			.insert(schema.keyword)
			.values({
				name: keyword
			})
			.returning();

		return inserted;
	},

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

	// =========================================================================
	// STATISTICS SERVICES (RETURN ONLY NUMBERS)
	// =========================================================================

	async getThesisStatistics(db: Database): Promise<ThesisStatistics> {
		// Total count
		const [totalCount] = await db.select({ count: sql<number>`count(*)` }).from(schema.thesis);

		// Count by year
		const byYear = await db
			.select({
				year: schema.thesis.year,
				count: sql<number>`count(*)`
			})
			.from(schema.thesis)
			.groupBy(schema.thesis.year)
			.orderBy(schema.thesis.year);

		// Count by category - filter out null categoryId
		const byCategoryRaw = await db
			.select({
				categoryId: schema.thesis.categoryId,
				categoryName: schema.category.name,
				count: sql<number>`count(*)`
			})
			.from(schema.thesis)
			.innerJoin(schema.category, eq(schema.thesis.categoryId, schema.category.id))
			.groupBy(schema.thesis.categoryId, schema.category.name)
			.orderBy(schema.category.name);

		// Filter out null categoryIds and cast to proper type
		const byCategory = byCategoryRaw
			.filter((item): item is typeof item & { categoryId: string } => item.categoryId !== null)
			.map((item) => ({
				categoryId: item.categoryId,
				categoryName: item.categoryName,
				count: Number(item.count)
			}));

		// Count by program - filter out null programs
		const byProgramRaw = await db
			.select({
				program: schema.thesis.program,
				count: sql<number>`count(*)`
			})
			.from(schema.thesis)
			.groupBy(schema.thesis.program)
			.orderBy(schema.thesis.program);

		// Filter out null programs and cast to proper type
		const byProgram = byProgramRaw
			.filter((item): item is typeof item & { program: string } => item.program !== null)
			.map((item) => ({
				program: item.program,
				count: Number(item.count)
			}));

		// Count active vs inactive
		const [activeCount] = await db
			.select({ count: sql<number>`count(*)` })
			.from(schema.thesis)
			.where(eq(schema.thesis.active, true));

		const [inactiveCount] = await db
			.select({ count: sql<number>`count(*)` })
			.from(schema.thesis)
			.where(eq(schema.thesis.active, false));

		// Average keywords per thesis
		const keywordStats = await db
			.select({
				thesisId: schema.thesisKeyword.thesisId,
				keywordCount: sql<number>`count(*)`
			})
			.from(schema.thesisKeyword)
			.groupBy(schema.thesisKeyword.thesisId);

		const avgKeywords =
			keywordStats.length > 0
				? keywordStats.reduce((sum, stat) => sum + Number(stat.keywordCount), 0) /
					keywordStats.length
				: 0;

		// Year range
		const [yearRange] = await db
			.select({
				minYear: sql<number>`min(${schema.thesis.year})`,
				maxYear: sql<number>`max(${schema.thesis.year})`
			})
			.from(schema.thesis);

		return {
			totalTheses: Number(totalCount.count),
			byYear: byYear.map((y) => ({
				year: y.year,
				count: Number(y.count)
			})),
			byCategory,
			byProgram,
			activeTheses: Number(activeCount.count),
			inactiveTheses: Number(inactiveCount.count),
			averageKeywordsPerThesis: Number(avgKeywords.toFixed(2)),
			yearRange: {
				min: yearRange.minYear !== null ? Number(yearRange.minYear) : null,
				max: yearRange.maxYear !== null ? Number(yearRange.maxYear) : null
			}
		};
	},

	async getYearDistribution(db: Database): Promise<YearDistribution[]> {
		const distribution = await db
			.select({
				year: schema.thesis.year,
				count: sql<number>`count(*)`
			})
			.from(schema.thesis)
			.groupBy(schema.thesis.year)
			.orderBy(schema.thesis.year);

		return distribution.map((d) => ({
			year: d.year,
			count: Number(d.count)
		}));
	},

	async getKeywordStatistics(db: Database): Promise<KeywordStatistics> {
		// Total unique keywords
		const [totalKeywords] = await db.select({ count: sql<number>`count(*)` }).from(schema.keyword);

		// Most used keywords
		const topKeywords = await db
			.select({
				keywordId: schema.keyword.id,
				keywordName: schema.keyword.name,
				usageCount: sql<number>`count(${schema.thesisKeyword.thesisId})`
			})
			.from(schema.thesisKeyword)
			.innerJoin(schema.keyword, eq(schema.thesisKeyword.keywordId, schema.keyword.id))
			.groupBy(schema.keyword.id, schema.keyword.name)
			.orderBy(sql`count(${schema.thesisKeyword.thesisId}) DESC`)
			.limit(10);

		// Average keywords per thesis
		const [totalTheses] = await db.select({ count: sql<number>`count(*)` }).from(schema.thesis);

		const [totalKeywordLinks] = await db
			.select({ count: sql<number>`count(*)` })
			.from(schema.thesisKeyword);

		const avgKeywordsPerThesis =
			Number(totalTheses.count) > 0
				? Number(totalKeywordLinks.count) / Number(totalTheses.count)
				: 0;

		return {
			totalUniqueKeywords: Number(totalKeywords.count),
			topKeywords: topKeywords.map((k) => ({
				keywordId: k.keywordId,
				keywordName: k.keywordName,
				usageCount: Number(k.usageCount)
			})),
			averageKeywordsPerThesis: Number(avgKeywordsPerThesis.toFixed(2))
		};
	},

	async getRecencyStatistics(db: Database, recencyYears: number = 5): Promise<RecencyStatistics> {
		const currentYear = new Date().getFullYear();
		const cutoffYear = currentYear - recencyYears;

		const [recentCount] = await db
			.select({ count: sql<number>`count(*)` })
			.from(schema.thesis)
			.where(gte(schema.thesis.year, cutoffYear));

		const [olderCount] = await db
			.select({ count: sql<number>`count(*)` })
			.from(schema.thesis)
			.where(sql`${schema.thesis.year} < ${cutoffYear}`);

		const recentYearsDistribution = await db
			.select({
				year: schema.thesis.year,
				count: sql<number>`count(*)`
			})
			.from(schema.thesis)
			.where(gte(schema.thesis.year, cutoffYear))
			.groupBy(schema.thesis.year)
			.orderBy(schema.thesis.year);

		const total = Number(recentCount.count) + Number(olderCount.count);
		const percentageRecent = total > 0 ? (Number(recentCount.count) / total) * 100 : 0;

		return {
			recentYears: recencyYears,
			recentTheses: Number(recentCount.count),
			olderTheses: Number(olderCount.count),
			percentageRecent: Number(percentageRecent.toFixed(2)),
			yearlyBreakdown: recentYearsDistribution.map((d) => ({
				year: d.year,
				count: Number(d.count)
			}))
		};
	},

	async getCategoryStatistics(db: Database): Promise<CategoryStatistics[]> {
		const categoryStats = await db
			.select({
				categoryId: schema.category.id,
				categoryName: schema.category.name,
				thesisCount: sql<number>`count(${schema.thesis.id})`,
				uniqueYears: sql<number>`count(distinct ${schema.thesis.year})`
			})
			.from(schema.category)
			.leftJoin(schema.thesis, eq(schema.thesis.categoryId, schema.category.id))
			.groupBy(schema.category.id, schema.category.name)
			.orderBy(sql`count(${schema.thesis.id}) DESC`);

		return categoryStats.map((c) => ({
			categoryId: c.categoryId,
			categoryName: c.categoryName,
			thesisCount: Number(c.thesisCount),
			yearSpan: Number(c.uniqueYears)
		}));
	},

	async getProgramStatistics(db: Database): Promise<ProgramStatistics[]> {
		const programStatsRaw = await db
			.select({
				program: schema.thesis.program,
				thesisCount: sql<number>`count(*)`,
				uniqueYears: sql<number>`count(distinct ${schema.thesis.year})`,
				avgYear: sql<number>`avg(${schema.thesis.year})`
			})
			.from(schema.thesis)
			.groupBy(schema.thesis.program)
			.orderBy(sql`count(*) DESC`);

		// Filter out null programs
		return programStatsRaw
			.filter((item): item is typeof item & { program: string } => item.program !== null)
			.map((p) => ({
				program: p.program,
				thesisCount: Number(p.thesisCount),
				yearSpan: Number(p.uniqueYears),
				averageYear: Number(p.avgYear.toFixed(0))
			}));
	},

	async getYearlyGrowth(db: Database): Promise<YearlyGrowthData[]> {
		const yearlyData = await db
			.select({
				year: schema.thesis.year,
				count: sql<number>`count(*)`
			})
			.from(schema.thesis)
			.groupBy(schema.thesis.year)
			.orderBy(schema.thesis.year);

		return yearlyData.map((d, index) => {
			const previousCount = index > 0 ? Number(yearlyData[index - 1].count) : 0;
			const currentCount = Number(d.count);
			const growth = previousCount > 0 ? ((currentCount - previousCount) / previousCount) * 100 : 0;

			return {
				year: d.year,
				count: currentCount,
				growthPercentage: Number(growth.toFixed(2)),
				yearOverYearChange: currentCount - previousCount
			};
		});
	},

	async getBasicCounts(db: Database): Promise<BasicCounts> {
		const [thesisCount] = await db.select({ count: sql<number>`count(*)` }).from(schema.thesis);

		const [categoryCount] = await db.select({ count: sql<number>`count(*)` }).from(schema.category);

		const [keywordCount] = await db.select({ count: sql<number>`count(*)` }).from(schema.keyword);

		const [activeCount] = await db
			.select({ count: sql<number>`count(*)` })
			.from(schema.thesis)
			.where(eq(schema.thesis.active, true));

		return {
			totalTheses: Number(thesisCount.count),
			totalCategories: Number(categoryCount.count),
			totalKeywords: Number(keywordCount.count),
			activeTheses: Number(activeCount.count),
			inactiveTheses: Number(thesisCount.count) - Number(activeCount.count)
		};
	}
};
