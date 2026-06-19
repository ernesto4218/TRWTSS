import { defineConfig } from 'drizzle-kit';

export default defineConfig({
	schema: './src/lib/server/db/schema.ts',
	dialect: 'sqlite',
	dbCredentials: {
		url: '.wrangler/state/v3/d1/miniflare-D1DatabaseObject/0bd6ca11c2418c84229575f32142066f9b96b92259cf8131f61ecf90899c7856.sqlite'
	},
	verbose: true,
	strict: true
});
