import { relations } from 'drizzle-orm';
import { integer, sqliteTable, text, unique, primaryKey } from 'drizzle-orm/sqlite-core';

/* =========================
   CATEGORY
========================= */
export const category = sqliteTable(
	'category',
	{
		id: text('id')
			.primaryKey()
			.$defaultFn(() => crypto.randomUUID()),

		name: text('name').notNull(),

		createdAt: integer('created_at', { mode: 'timestamp' })
			.notNull()
			.$defaultFn(() => new Date())
	},
	(table) => [unique('category_name_unique').on(table.name)]
);

export const categoryRelations = relations(category, ({ many }) => ({
	theses: many(thesis)
}));

/* =========================
   KEYWORD
========================= */
export const keyword = sqliteTable(
	'keyword',
	{
		id: text('id')
			.primaryKey()
			.$defaultFn(() => crypto.randomUUID()),

		name: text('name').notNull(),

		createdAt: integer('created_at', { mode: 'timestamp' })
			.notNull()
			.$defaultFn(() => new Date())
	},
	(table) => [unique('keyword_name_unique').on(table.name)]
);

export const keywordRelations = relations(keyword, ({ many }) => ({
	thesisKeywords: many(thesisKeyword)
}));

/* =========================
   THESIS
========================= */
export const thesis = sqliteTable('thesis', {
	id: text('id')
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),

	title: text('title').notNull(),
	program: text('program').default('N/A'),

	authors: text('authors').notNull(),
	adviser: text('adviser').notNull(),

	categoryId: text('category_id').references(() => category.id, {
		onDelete: 'restrict'
	}),

	year: integer('year').notNull(),

	introduction: text('introduction'),
	abstract: text('abstract'),
	limitations: text('limitations'),

	fileKey: text('file_key'),
	fileName: text('file_name'),

	// FIXED: Now uses Drizzle's native boolean integer mode
	active: integer('active', { mode: 'boolean' }).default(true),

	createdAt: integer('created_at', { mode: 'timestamp' })
		.notNull()
		.$defaultFn(() => new Date()),

	updatedAt: integer('updated_at', { mode: 'timestamp' })
		.notNull()
		.$defaultFn(() => new Date())
});

export const thesisRelations = relations(thesis, ({ one, many }) => ({
	category: one(category, {
		fields: [thesis.categoryId],
		references: [category.id]
	}),
	thesisKeywords: many(thesisKeyword)
}));

/* =========================
   THESIS - KEYWORD (M2M)
========================= */
export const thesisKeyword = sqliteTable(
	'thesis_keyword',
	{
		thesisId: text('thesis_id')
			.notNull()
			.references(() => thesis.id, { onDelete: 'cascade' }),

		keywordId: text('keyword_id')
			.notNull()
			.references(() => keyword.id, { onDelete: 'cascade' })
	},
	(table) => [primaryKey({ columns: [table.thesisId, table.keywordId] })]
);

export const thesisKeywordRelations = relations(thesisKeyword, ({ one }) => ({
	thesis: one(thesis, {
		fields: [thesisKeyword.thesisId],
		references: [thesis.id]
	}),
	keyword: one(keyword, {
		fields: [thesisKeyword.keywordId],
		references: [keyword.id]
	})
}));

/* =========================
   HISTORY
========================= */
export const history = sqliteTable('history', {
	id: text('id')
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),

	accountid: text('account_id'),

	program: text('program'),
	category: text('category'),
	keywords: text('keywords'),

	rawresponse: text('raw_response'),
	cleanresponse: text('clean_response'),

	context: text('context'),
	selectedtopic: text('selected_topic'),

	state: text('state').default('pending'),

	createdAt: integer('created_at', { mode: 'timestamp' })
		.notNull()
		.$defaultFn(() => new Date()),

	updatedAt: integer('updated_at', { mode: 'timestamp' })
		.notNull()
		.$defaultFn(() => new Date())
});

/* =========================
   ENGINE CONTROLS (CONFIG)
========================= */
export const engine_controls = sqliteTable('engine_controls', {
	id: text('id')
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),

	engine: integer('engine', { mode: 'boolean' }).notNull(),

	recency: integer('recency').notNull().default(1),

	depth: text('depth').notNull(),

	scope: text('scope').notNull(),

	updatedAt: integer('updated_at', { mode: 'timestamp' })
		.notNull()
		.$defaultFn(() => new Date())
});

/* =========================
   ENGINE OUTPUT
========================= */
export const engine_output = sqliteTable('engine_output', {
	id: text('id')
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),

	topics_out: integer('topics_out').notNull().default(5),

	confidence_score: integer('confidence_score').notNull().default(60),

	updatedAt: integer('updated_at', { mode: 'timestamp' })
		.notNull()
		.$defaultFn(() => new Date())
});

/* =========================
   ENGINE SIMILARITY
========================= */
export const engine_similarity = sqliteTable('engine_similarity', {
	id: text('id')
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),

	cut_off: integer('cut_off').notNull().default(5),

	compare_against: text('compare_against'),

	updatedAt: integer('updated_at', { mode: 'timestamp' })
		.notNull()
		.$defaultFn(() => new Date())
});

/* =========================
   ENGINE TEMPLATES
========================= */
export const engine_templates = sqliteTable('engine_templates', {
	id: text('id')
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),

	template: text('template').notNull(),

	updatedAt: integer('updated_at', { mode: 'timestamp' })
		.notNull()
		.$defaultFn(() => new Date())
});

/* =========================
   ENGINE STOP WORDS
========================= */
export const engine_stop_words = sqliteTable('engine_stop_words', {
	id: text('id')
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),

	word: text('word').notNull(),

	updatedAt: integer('updated_at', { mode: 'timestamp' })
		.notNull()
		.$defaultFn(() => new Date())
});

/* =========================
   TYPES
========================= */
export type Category = typeof category.$inferSelect;
export type NewCategory = typeof category.$inferInsert;

export type Keyword = typeof keyword.$inferSelect;
export type NewKeyword = typeof keyword.$inferInsert;

export type Thesis = typeof thesis.$inferSelect;
export type NewThesis = typeof thesis.$inferInsert;

export type ThesisKeyword = typeof thesisKeyword.$inferSelect;
export type NewThesisKeyword = typeof thesisKeyword.$inferInsert;

export * from './auth.schema';
