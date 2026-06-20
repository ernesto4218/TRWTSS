import { integer, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core';

export const task = sqliteTable('task', {
	id: text('id')
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	title: text('title').notNull(),
	priority: integer('priority').notNull().default(1)
});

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
	authors: text('authors').notNull(),
	adviser: text('adviser').notNull(),
	categoryId: text('category_id')
		.notNull()
		.references(() => category.id, { onDelete: 'restrict' }),
	year: integer('year').notNull(),
	abstract: text('abstract').notNull(),
	keywords: text('keywords'), // still free-text, comma-separated — not joined
	fileKey: text('file_key').notNull(), // R2 object key, e.g. "theses/<uuid>.docx"
	fileName: text('file_name').notNull(), // original uploaded filename, for display/download
	createdAt: integer('created_at', { mode: 'timestamp' })
		.notNull()
		.$defaultFn(() => new Date()),
	updatedAt: integer('updated_at', { mode: 'timestamp' })
		.notNull()
		.$defaultFn(() => new Date())
});

export type Category = typeof category.$inferSelect;
export type NewCategory = typeof category.$inferInsert;

export type Keyword = typeof keyword.$inferSelect;
export type NewKeyword = typeof keyword.$inferInsert;

export type Thesis = typeof thesis.$inferSelect;
export type NewThesis = typeof thesis.$inferInsert;

export * from './auth.schema';