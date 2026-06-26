import { integer, sqliteTable, text, unique, primaryKey } from 'drizzle-orm/sqlite-core';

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

export const thesis = sqliteTable('thesis', {
	id: text('id')
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	title: text('title').notNull(),
	program: text('program').default("N/A"),
	authors: text('authors').notNull(),
	adviser: text('adviser').notNull(),
	categoryId: text('category_id').references(() => category.id, { onDelete: 'restrict' }),
	year: integer('year').notNull(),
	introduction: text('introduction'),
	abstract: text('abstract'),
	limitations: text('limitations'),
	fileKey: text('file_key').notNull(),
	fileName: text('file_name').notNull(),
	createdAt: integer('created_at', { mode: 'timestamp' })
		.notNull()
		.$defaultFn(() => new Date()),
	updatedAt: integer('updated_at', { mode: 'timestamp' })
		.notNull()
		.$defaultFn(() => new Date())
});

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

// NEW: Junction table for Many-to-Many relationship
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
	(table) => [
		// Ensures a thesis can't be linked to the same keyword twice
		primaryKey({ columns: [table.thesisId, table.keywordId] })
	]
);

// Types
export type Category = typeof category.$inferSelect;
export type NewCategory = typeof category.$inferInsert;

export type Keyword = typeof keyword.$inferSelect;
export type NewKeyword = typeof keyword.$inferInsert;

export type Thesis = typeof thesis.$inferSelect;
export type NewThesis = typeof thesis.$inferInsert;

export type ThesisKeyword = typeof thesisKeyword.$inferSelect;
export type NewThesisKeyword = typeof thesisKeyword.$inferInsert;

export * from './auth.schema';
