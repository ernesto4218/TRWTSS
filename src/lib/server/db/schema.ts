import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const task = sqliteTable('task', {
	id: text('id')
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	title: text('title').notNull(),
	priority: integer('priority').notNull().default(1)
});

export const thesis = sqliteTable('thesis', {
	id: text('id')
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	title: text('title').notNull(),
	authors: text('authors').notNull(),
	adviser: text('adviser').notNull(),
	category: text('category').notNull(),
	year: integer('year').notNull(),
	abstract: text('abstract').notNull(),
	keywords: text('keywords'),
	fileKey: text('file_key').notNull(), // R2 object key, e.g. "theses/<uuid>.docx"
	fileName: text('file_name').notNull(), // original uploaded filename, for display/download
	createdAt: integer('created_at', { mode: 'timestamp' })
		.notNull()
		.$defaultFn(() => new Date()),
	updatedAt: integer('updated_at', { mode: 'timestamp' })
		.notNull()
		.$defaultFn(() => new Date())
});

export type Thesis = typeof thesis.$inferSelect;
export type NewThesis = typeof thesis.$inferInsert;
export * from './auth.schema';
