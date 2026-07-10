import { integer, sqliteTable, text, unique, primaryKey, real } from 'drizzle-orm/sqlite-core';

// ─────────────────────────────────────────────────────────────────────────────
// ENGINE CONFIG  (singleton — always one row, id = 'default')
// Stores every toggle, select, and slider from the Engine Configuration page.
// ─────────────────────────────────────────────────────────────────────────────
export const engineConfig = sqliteTable('engine_config', {
	id: text('id').primaryKey().default('default'),

	// ── Engine Controls ──────────────────────────────────────────────────────

	/** Master switch — when false the suggestion UI is hidden from students. */
	engineEnabled: integer('engine_enabled', { mode: 'boolean' }).notNull().default(true),

	/**
	 * Only theses submitted within the last N years are included in keyword
	 * frequency analysis. 0 = no recency filter (all-time).
	 */
	recencyYears: integer('recency_years').notNull().default(5),

	/**
	 * How deeply each thesis is scanned when extracting keywords.
	 *   'titles'    — thesis title only
	 *   'abstracts' — title + abstract
	 *   'full'      — title + abstract + introduction + limitations
	 */
	analysisDepth: text('analysis_depth', {
		enum: ['titles', 'abstracts', 'full']
	})
		.notNull()
		.default('abstracts'),

	/**
	 * Whether keyword gaps are measured across the entire repository or
	 * independently per department/program.
	 *   'global'         — one global frequency table
	 *   'per_department' — separate frequency table per category
	 */
	scopeMode: text('scope_mode', {
		enum: ['global', 'per_department']
	})
		.notNull()
		.default('per_department'),

	// ── Frequency Thresholds ─────────────────────────────────────────────────

	/**
	 * Keywords appearing in MORE theses than this value are classified as
	 * "saturated" and excluded from suggestions entirely.
	 */
	overusedThreshold: integer('overused_threshold').notNull().default(25),

	/**
	 * Keywords appearing in FEWER theses than this value are classified as
	 * "research gaps" and boosted to the top of the suggestion ranking.
	 */
	gapThreshold: integer('gap_threshold').notNull().default(5),

	// ── Scoring Weights (must sum to 100) ────────────────────────────────────

	/**
	 * How much a keyword's rarity (inverse frequency) contributes to its
	 * final suggestion score. Range 0–100.
	 */
	weightFrequency: integer('weight_frequency').notNull().default(40),

	/**
	 * How much recency (time since the keyword last appeared) contributes
	 * to the score. Penalises stale topics. Range 0–100.
	 */
	weightRecency: integer('weight_recency').notNull().default(30),

	/**
	 * How much student demand (profile keyword preferences) contributes
	 * to the score. Range 0–100.
	 */
	weightDemand: integer('weight_demand').notNull().default(30),

	// ── Similarity Detection ─────────────────────────────────────────────────

	/**
	 * Cosine similarity percentage (0–100) at or above which a generated
	 * suggestion is considered a duplicate of an existing thesis and suppressed.
	 */
	similarityThreshold: integer('similarity_threshold').notNull().default(75),

	/**
	 * Which parts of existing theses are compared when computing similarity.
	 *   'title'    — compare against thesis titles only
	 *   'abstract' — compare against abstracts only
	 *   'both'     — compare against title + abstract
	 */
	similarityScope: text('similarity_scope', {
		enum: ['title', 'abstract', 'both']
	})
		.notNull()
		.default('both'),

	// ── Suggestion Output ────────────────────────────────────────────────────

	/** Maximum number of topic suggestions returned per student per run. */
	suggestionsPerStudent: integer('suggestions_per_student').notNull().default(5),

	/**
	 * Minimum composite score (0–100) a suggestion must reach before it is
	 * shown to a student. Suggestions below this are silently discarded.
	 */
	minConfidenceScore: integer('min_confidence_score').notNull().default(60),

	// ── Audit ────────────────────────────────────────────────────────────────
	updatedAt: integer('updated_at', { mode: 'timestamp' })
		.notNull()
		.$defaultFn(() => new Date())
});

// ─────────────────────────────────────────────────────────────────────────────
// ENGINE TEMPLATES
// Each row is one title-generation sentence frame.
// ─────────────────────────────────────────────────────────────────────────────
export const engineTemplate = sqliteTable(
	'engine_template',
	{
		id: text('id')
			.primaryKey()
			.$defaultFn(() => crypto.randomUUID()),

		/**
		 * The sentence frame used to construct a thesis title suggestion.
		 * Supported placeholders:
		 *   [Gap Keyword]  — the underexplored keyword found by gap analysis
		 *   [User Interest] — the student's stated area of interest
		 *   [Department]   — the student's enrolled department or track
		 *
		 * Example: "Development of a [Gap Keyword]-Based System for [Department]"
		 */
		template: text('template').notNull(),

		/** Display order in the admin UI. Lower = shown first. */
		sortOrder: integer('sort_order').notNull().default(0),

		createdAt: integer('created_at', { mode: 'timestamp' })
			.notNull()
			.$defaultFn(() => new Date())
	},
	(table) => [unique('engine_template_unique').on(table.template)]
);

// ─────────────────────────────────────────────────────────────────────────────
// ENGINE STOP WORDS  (blacklist)
// Words stripped from thesis text before keyword extraction runs.
// ─────────────────────────────────────────────────────────────────────────────
export const engineStopWord = sqliteTable(
	'engine_stop_word',
	{
		id: text('id')
			.primaryKey()
			.$defaultFn(() => crypto.randomUUID()),

		/**
		 * The exact term (case-insensitive match at runtime) to exclude from
		 * keyword extraction. Generic academic boilerplate belongs here —
		 * e.g. "System", "Application", "Study", "Web App", "Database".
		 */
		word: text('word').notNull(),

		createdAt: integer('created_at', { mode: 'timestamp' })
			.notNull()
			.$defaultFn(() => new Date())
	},
	(table) => [unique('engine_stop_word_unique').on(table.word)]
);

// ─────────────────────────────────────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────────────────────────────────────
export type EngineConfig = typeof engineConfig.$inferSelect;
export type NewEngineConfig = typeof engineConfig.$inferInsert;

export type EngineTemplate = typeof engineTemplate.$inferSelect;
export type NewEngineTemplate = typeof engineTemplate.$inferInsert;

export type EngineStopWord = typeof engineStopWord.$inferSelect;
export type NewEngineStopWord = typeof engineStopWord.$inferInsert;
