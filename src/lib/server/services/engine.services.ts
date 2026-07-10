import { eq, and, desc, sql } from 'drizzle-orm';
import { type DrizzleD1Database } from 'drizzle-orm/d1';
import * as schema from '$lib/server/db/schema';
import * as authschema from '$lib/server/db/auth.schema';

const fullSchema = { ...schema, ...authschema };
export type Database = DrizzleD1Database<typeof fullSchema>;

// ============================================================================
// TYPES
// ============================================================================

export interface ControlSettings {
	id: string;
	engine: boolean;
	recency: number;
	depth: string;
	scope: string;
	updatedAt: Date | null;
}

export interface EngineOutput {
	id: string;
	topics_out: number;
	confidence_score: number;
	updatedAt: Date | null;
}

export interface SimilaritySettings {
	id: string;
	cut_off: number;
	compare_against: string | null; // Allow null
	updatedAt: Date | null;
}

export interface Template {
	id: string;
	template: string;
}

export interface StopWord {
	id: string;
	word: string;
}

// Statistics Types
export interface EngineStatistics {
	totalControls: number;
	totalOutputs: number;
	totalTemplates: number;
	totalStopWords: number;
	latestConfidenceScore: number | null;
	latestTopicsOut: number | null;
	averageConfidenceScore: number;
	averageTopicsOut: number;
}

export interface TemplateStatistics {
	totalTemplates: number;
	lastUpdated: Date | null;
}

export interface StopWordStatistics {
	totalStopWords: number;
	mostRecentWord: string | null;
	leastRecentWord: string | null;
}

export interface RecencyStatistics {
	currentRecencySetting: number;
	oldestRecencySetting: number;
	newestRecencySetting: number;
	averageRecencySetting: number;
	recencySettingsHistory: Array<{
		recency: number;
		timestamp: Date | null;
	}>;
}

export interface ConfidenceTrend {
	outputs: Array<{
		confidence_score: number;
		topics_out: number;
		timestamp: Date | null;
	}>;
	averageConfidence: number;
	highestConfidence: number;
	lowestConfidence: number;
	totalRecords: number;
}

export interface SimilarityStatistics {
	currentCutOff: number;
	oldestCutOff: number;
	newestCutOff: number;
	averageCutOff: number;
	uniqueCompareAgainst: string[];
	totalRecords: number;
}

export interface EngineActivitySummary {
	totalControls: number;
	totalOutputs: number;
	totalSimilaritySettings: number;
	totalTemplates: number;
	totalStopWords: number;
	totalRecords: number;
	latestActivity: Date | null;
}

// ============================================================================
// ENGINE SERVICES
// ============================================================================

export const EngineServices = {
	// =========================================================================
	// CRUD OPERATIONS
	// =========================================================================

	async insertControl(
		db: Database,
		enabled: boolean,
		recencyYears: number,
		analysisDepth: string,
		scopeMode: string
	) {
		const [inserted] = await db
			.insert(schema.engine_controls)
			.values({
				engine: enabled,
				recency: recencyYears,
				depth: analysisDepth,
				scope: scopeMode
			})
			.returning();

		return inserted;
	},

	async getControl(db: Database): Promise<ControlSettings | null> {
		const [record] = await db
			.select({
				id: schema.engine_controls.id,
				engine: schema.engine_controls.engine,
				recency: schema.engine_controls.recency,
				depth: schema.engine_controls.depth,
				scope: schema.engine_controls.scope,
				updatedAt: schema.engine_controls.updatedAt
			})
			.from(schema.engine_controls)
			.orderBy(desc(schema.engine_controls.updatedAt))
			.limit(1);

		return record ?? null;
	},

	async getAllControls(db: Database): Promise<ControlSettings[]> {
		const records = await db
			.select({
				id: schema.engine_controls.id,
				engine: schema.engine_controls.engine,
				recency: schema.engine_controls.recency,
				depth: schema.engine_controls.depth,
				scope: schema.engine_controls.scope,
				updatedAt: schema.engine_controls.updatedAt
			})
			.from(schema.engine_controls)
			.orderBy(desc(schema.engine_controls.updatedAt));

		return records;
	},

	async insertOutput(db: Database, topics_out: number, confidence_score: number) {
		const [inserted] = await db
			.insert(schema.engine_output)
			.values({
				topics_out: topics_out,
				confidence_score: confidence_score
			})
			.returning();

		return inserted;
	},

	async getOutput(db: Database): Promise<EngineOutput | null> {
		const [record] = await db
			.select({
				id: schema.engine_output.id,
				topics_out: schema.engine_output.topics_out,
				confidence_score: schema.engine_output.confidence_score,
				updatedAt: schema.engine_output.updatedAt
			})
			.from(schema.engine_output)
			.orderBy(desc(schema.engine_output.updatedAt))
			.limit(1);

		return record ?? null;
	},

	async getAllOutputs(db: Database): Promise<EngineOutput[]> {
		const records = await db
			.select({
				id: schema.engine_output.id,
				topics_out: schema.engine_output.topics_out,
				confidence_score: schema.engine_output.confidence_score,
				updatedAt: schema.engine_output.updatedAt
			})
			.from(schema.engine_output)
			.orderBy(desc(schema.engine_output.updatedAt));

		return records;
	},

	async insertSimilarity(db: Database, cut_off: number, compare_against: string | null) {
		const [inserted] = await db
			.insert(schema.engine_similarity)
			.values({
				cut_off: cut_off,
				compare_against: compare_against
			})
			.returning();

		return inserted;
	},

	async getSimilarity(db: Database): Promise<SimilaritySettings | null> {
		const [record] = await db
			.select({
				id: schema.engine_similarity.id,
				cut_off: schema.engine_similarity.cut_off,
				compare_against: schema.engine_similarity.compare_against,
				updatedAt: schema.engine_similarity.updatedAt
			})
			.from(schema.engine_similarity)
			.orderBy(desc(schema.engine_similarity.updatedAt))
			.limit(1);

		return record ?? null;
	},

	async getAllSimilaritySettings(db: Database): Promise<SimilaritySettings[]> {
		const records = await db
			.select({
				id: schema.engine_similarity.id,
				cut_off: schema.engine_similarity.cut_off,
				compare_against: schema.engine_similarity.compare_against,
				updatedAt: schema.engine_similarity.updatedAt
			})
			.from(schema.engine_similarity)
			.orderBy(desc(schema.engine_similarity.updatedAt));

		return records;
	},

	async insertTemplate(db: Database, template: string) {
		const [inserted] = await db
			.insert(schema.engine_templates)
			.values({
				template: template
			})
			.returning();

		return inserted;
	},

	async getTemplates(db: Database): Promise<Template[]> {
		const records = await db
			.select({
				id: schema.engine_templates.id,
				template: schema.engine_templates.template
			})
			.from(schema.engine_templates)
			.orderBy(desc(schema.engine_templates.updatedAt));

		return records;
	},

	async deleteTemplate(db: Database, id: string) {
		await db.delete(schema.engine_templates).where(eq(schema.engine_templates.id, id));
	},

	async insertStopWord(db: Database, word: string) {
		const [inserted] = await db
			.insert(schema.engine_stop_words)
			.values({
				word: word,
				updatedAt: new Date()
			})
			.returning();

		return inserted;
	},

	async deleteStopWord(db: Database, id: string) {
		await db.delete(schema.engine_stop_words).where(eq(schema.engine_stop_words.id, id));
	},

	async getStopWords(db: Database): Promise<StopWord[]> {
		const records = await db
			.select({
				id: schema.engine_stop_words.id,
				word: schema.engine_stop_words.word
			})
			.from(schema.engine_stop_words)
			.orderBy(schema.engine_stop_words.word);

		return records;
	},

	async updateStopWord(db: Database, id: string, word: string) {
		const [updated] = await db
			.update(schema.engine_stop_words)
			.set({
				word: word,
				updatedAt: new Date()
			})
			.where(eq(schema.engine_stop_words.id, id))
			.returning();

		return updated ?? null;
	},

	async updateControl(
		db: Database,
		id: string,
		updates: Partial<Omit<ControlSettings, 'id' | 'updatedAt'>>
	) {
		const [updated] = await db
			.update(schema.engine_controls)
			.set({
				...updates,
				updatedAt: new Date()
			})
			.where(eq(schema.engine_controls.id, id))
			.returning();

		return updated ?? null;
	},

	async updateSimilarity(
		db: Database,
		id: string,
		updates: Partial<Omit<SimilaritySettings, 'id' | 'updatedAt'>>
	) {
		const [updated] = await db
			.update(schema.engine_similarity)
			.set({
				...updates,
				updatedAt: new Date()
			})
			.where(eq(schema.engine_similarity.id, id))
			.returning();

		return updated ?? null;
	},

	async deleteControl(db: Database, id: string) {
		await db.delete(schema.engine_controls).where(eq(schema.engine_controls.id, id));
	},

	async deleteOutput(db: Database, id: string) {
		await db.delete(schema.engine_output).where(eq(schema.engine_output.id, id));
	},

	async deleteSimilarity(db: Database, id: string) {
		await db.delete(schema.engine_similarity).where(eq(schema.engine_similarity.id, id));
	},

	// =========================================================================
	// STATISTICS SERVICES (RETURN ONLY NUMBERS)
	// =========================================================================

	async getEngineStatistics(db: Database): Promise<EngineStatistics> {
		// Count all records
		const [controlsCount] = await db
			.select({ count: sql<number>`count(*)` })
			.from(schema.engine_controls);

		const [outputsCount] = await db
			.select({ count: sql<number>`count(*)` })
			.from(schema.engine_output);

		const [templatesCount] = await db
			.select({ count: sql<number>`count(*)` })
			.from(schema.engine_templates);

		const [stopWordsCount] = await db
			.select({ count: sql<number>`count(*)` })
			.from(schema.engine_stop_words);

		// Get latest output
		const [latestOutput] = await db
			.select({
				confidence_score: schema.engine_output.confidence_score,
				topics_out: schema.engine_output.topics_out
			})
			.from(schema.engine_output)
			.orderBy(desc(schema.engine_output.updatedAt))
			.limit(1);

		// Get average scores
		const [avgScores] = await db
			.select({
				avgConfidence: sql<number>`avg(${schema.engine_output.confidence_score})`,
				avgTopics: sql<number>`avg(${schema.engine_output.topics_out})`
			})
			.from(schema.engine_output);

		return {
			totalControls: Number(controlsCount.count),
			totalOutputs: Number(outputsCount.count),
			totalTemplates: Number(templatesCount.count),
			totalStopWords: Number(stopWordsCount.count),
			latestConfidenceScore: latestOutput ? Number(latestOutput.confidence_score) : null,
			latestTopicsOut: latestOutput ? Number(latestOutput.topics_out) : null,
			averageConfidenceScore: avgScores.avgConfidence ? Number(avgScores.avgConfidence) : 0,
			averageTopicsOut: avgScores.avgTopics ? Number(avgScores.avgTopics) : 0
		};
	},

	async getTemplateStatistics(db: Database): Promise<TemplateStatistics> {
		const [templatesCount] = await db
			.select({ count: sql<number>`count(*)` })
			.from(schema.engine_templates);

		const [lastUpdated] = await db
			.select({
				updatedAt: schema.engine_templates.updatedAt
			})
			.from(schema.engine_templates)
			.orderBy(desc(schema.engine_templates.updatedAt))
			.limit(1);

		return {
			totalTemplates: Number(templatesCount.count),
			lastUpdated: lastUpdated?.updatedAt ?? null
		};
	},

	async getStopWordStatistics(db: Database): Promise<StopWordStatistics> {
		const [totalCount] = await db
			.select({ count: sql<number>`count(*)` })
			.from(schema.engine_stop_words);

		const [mostRecent] = await db
			.select({ word: schema.engine_stop_words.word })
			.from(schema.engine_stop_words)
			.orderBy(desc(schema.engine_stop_words.updatedAt))
			.limit(1);

		const [leastRecent] = await db
			.select({ word: schema.engine_stop_words.word })
			.from(schema.engine_stop_words)
			.orderBy(schema.engine_stop_words.updatedAt)
			.limit(1);

		return {
			totalStopWords: Number(totalCount.count),
			mostRecentWord: mostRecent?.word ?? null,
			leastRecentWord: leastRecent?.word ?? null
		};
	},

	async getRecencyStatistics(db: Database): Promise<RecencyStatistics> {
		const [currentSettings] = await db
			.select({
				recency: schema.engine_controls.recency
			})
			.from(schema.engine_controls)
			.orderBy(desc(schema.engine_controls.updatedAt))
			.limit(1);

		const [aggregates] = await db
			.select({
				minRecency: sql<number>`min(${schema.engine_controls.recency})`,
				maxRecency: sql<number>`max(${schema.engine_controls.recency})`,
				avgRecency: sql<number>`avg(${schema.engine_controls.recency})`
			})
			.from(schema.engine_controls);

		const recencyHistory = await db
			.select({
				recency: schema.engine_controls.recency,
				timestamp: schema.engine_controls.updatedAt
			})
			.from(schema.engine_controls)
			.orderBy(desc(schema.engine_controls.updatedAt))
			.limit(10);

		return {
			currentRecencySetting: currentSettings ? Number(currentSettings.recency) : 0,
			oldestRecencySetting: aggregates.minRecency ? Number(aggregates.minRecency) : 0,
			newestRecencySetting: aggregates.maxRecency ? Number(aggregates.maxRecency) : 0,
			averageRecencySetting: aggregates.avgRecency ? Number(aggregates.avgRecency) : 0,
			recencySettingsHistory: recencyHistory.map((r) => ({
				recency: Number(r.recency),
				timestamp: r.timestamp
			}))
		};
	},

	async getConfidenceTrend(db: Database): Promise<ConfidenceTrend> {
		const outputs = await db
			.select({
				confidence_score: schema.engine_output.confidence_score,
				topics_out: schema.engine_output.topics_out,
				timestamp: schema.engine_output.updatedAt
			})
			.from(schema.engine_output)
			.orderBy(desc(schema.engine_output.updatedAt))
			.limit(20);

		const [aggregates] = await db
			.select({
				avgConfidence: sql<number>`avg(${schema.engine_output.confidence_score})`,
				maxConfidence: sql<number>`max(${schema.engine_output.confidence_score})`,
				minConfidence: sql<number>`min(${schema.engine_output.confidence_score})`,
				total: sql<number>`count(*)`
			})
			.from(schema.engine_output);

		return {
			outputs: outputs.map((o) => ({
				confidence_score: Number(o.confidence_score),
				topics_out: Number(o.topics_out),
				timestamp: o.timestamp
			})),
			averageConfidence: aggregates.avgConfidence ? Number(aggregates.avgConfidence) : 0,
			highestConfidence: aggregates.maxConfidence ? Number(aggregates.maxConfidence) : 0,
			lowestConfidence: aggregates.minConfidence ? Number(aggregates.minConfidence) : 0,
			totalRecords: Number(aggregates.total)
		};
	},

	async getSimilarityStatistics(db: Database): Promise<SimilarityStatistics> {
		const [currentSettings] = await db
			.select({
				cut_off: schema.engine_similarity.cut_off
			})
			.from(schema.engine_similarity)
			.orderBy(desc(schema.engine_similarity.updatedAt))
			.limit(1);

		const [aggregates] = await db
			.select({
				minCutOff: sql<number>`min(${schema.engine_similarity.cut_off})`,
				maxCutOff: sql<number>`max(${schema.engine_similarity.cut_off})`,
				avgCutOff: sql<number>`avg(${schema.engine_similarity.cut_off})`,
				total: sql<number>`count(*)`
			})
			.from(schema.engine_similarity);

		const uniqueCompareAgainstRaw = await db
			.select({
				compare_against: schema.engine_similarity.compare_against
			})
			.from(schema.engine_similarity)
			.groupBy(schema.engine_similarity.compare_against);

		// Filter out null values and cast to string[]
		const uniqueCompareAgainst = uniqueCompareAgainstRaw
			.map((item) => item.compare_against)
			.filter((item): item is string => item !== null);

		return {
			currentCutOff: currentSettings ? Number(currentSettings.cut_off) : 0,
			oldestCutOff: aggregates.minCutOff ? Number(aggregates.minCutOff) : 0,
			newestCutOff: aggregates.maxCutOff ? Number(aggregates.maxCutOff) : 0,
			averageCutOff: aggregates.avgCutOff ? Number(aggregates.avgCutOff) : 0,
			uniqueCompareAgainst,
			totalRecords: Number(aggregates.total)
		};
	},

	async getEngineActivitySummary(db: Database): Promise<EngineActivitySummary> {
		const [controlCount] = await db
			.select({ count: sql<number>`count(*)` })
			.from(schema.engine_controls);

		const [outputCount] = await db
			.select({ count: sql<number>`count(*)` })
			.from(schema.engine_output);

		const [similarityCount] = await db
			.select({ count: sql<number>`count(*)` })
			.from(schema.engine_similarity);

		const [templateCount] = await db
			.select({ count: sql<number>`count(*)` })
			.from(schema.engine_templates);

		const [stopWordCount] = await db
			.select({ count: sql<number>`count(*)` })
			.from(schema.engine_stop_words);

		// Get latest activity timestamp across all tables
		const latestActivities = await Promise.all([
			db
				.select({ updatedAt: schema.engine_controls.updatedAt })
				.from(schema.engine_controls)
				.orderBy(desc(schema.engine_controls.updatedAt))
				.limit(1),
			db
				.select({ updatedAt: schema.engine_output.updatedAt })
				.from(schema.engine_output)
				.orderBy(desc(schema.engine_output.updatedAt))
				.limit(1),
			db
				.select({ updatedAt: schema.engine_similarity.updatedAt })
				.from(schema.engine_similarity)
				.orderBy(desc(schema.engine_similarity.updatedAt))
				.limit(1),
			db
				.select({ updatedAt: schema.engine_templates.updatedAt })
				.from(schema.engine_templates)
				.orderBy(desc(schema.engine_templates.updatedAt))
				.limit(1),
			db
				.select({ updatedAt: schema.engine_stop_words.updatedAt })
				.from(schema.engine_stop_words)
				.orderBy(desc(schema.engine_stop_words.updatedAt))
				.limit(1)
		]);

		const allTimestamps = latestActivities
			.flat()
			.map((r) => r.updatedAt)
			.filter((t): t is Date => t !== null);

		const latestActivity =
			allTimestamps.length > 0
				? new Date(Math.max(...allTimestamps.map((t) => t.getTime())))
				: null;

		return {
			totalControls: Number(controlCount.count),
			totalOutputs: Number(outputCount.count),
			totalSimilaritySettings: Number(similarityCount.count),
			totalTemplates: Number(templateCount.count),
			totalStopWords: Number(stopWordCount.count),
			totalRecords:
				Number(controlCount.count) +
				Number(outputCount.count) +
				Number(similarityCount.count) +
				Number(templateCount.count) +
				Number(stopWordCount.count),
			latestActivity: latestActivity
		};
	}
};
