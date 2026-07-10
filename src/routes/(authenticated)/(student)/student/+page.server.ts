import { redirect, error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { ThesisServices } from '$lib/server/services/thesis.services';
import { createDb } from '$lib/server/db-client';
import { SystemServices } from '$lib/server/services/system.services';
import { EngineServices } from '$lib/server/services/engine.services';

export const load: PageServerLoad = async ({ locals, platform }) => {
	if (!locals.user) {
		throw redirect(302, '/auth');
	}

	//@ts-ignore
	if (!platform?.env?.DB) {
		throw error(500, 'DB binding is not configured');
	}
	//@ts-ignore
	const db = createDb(platform.env.DB);
	const user = locals.user;

	const allCategories = await ThesisServices.getCategories(db);
	const allKeywords = await ThesisServices.getKeywords(db);
	const allThesis = await ThesisServices.getAllThesisRecords(db);
	const control = await EngineServices.getControl(db);
	const output = await EngineServices.getOutput(db);
	const similarity = await EngineServices.getSimilarity(db);
	const templates = await EngineServices.getTemplates(db);
	const blacklist = await EngineServices.getStopWords(db);

	// --- Apply engine control config to filter the thesis pool ---
	//@ts-ignore
	const thesis = filterThesisByEngineConfig(allThesis, control, user);

	// IDs of categories/keywords used by the *filtered* thesis set
	const usedCategoryIds = new Set(thesis.map((t) => t.categoryId).filter(Boolean));
	const usedKeywordIds = new Set(thesis.flatMap((t) => (t.keywords ?? []).map((kw: any) => kw.id)));

	const categories = allCategories.filter((c) => usedCategoryIds.has(c.id));
	const keywords = allKeywords.filter((k) => usedKeywordIds.has(k.id));

	return {
		categories,
		keywords,
		user
	};
};

/**
 * Filters the thesis pool according to the engine's control settings.
 *
 * - engine: false -> engine disabled entirely, return no candidates
 * - recency: only include thesis published within the last N years
 * - scope: 'global' -> all programs, otherwise restrict to the user's own program
 * - depth: not a filter itself, but marks which field ('abstract' vs full text)
 *          downstream similarity/matching should read from
 */
function filterThesisByEngineConfig(
	thesis: any[],
	control: { engine: boolean; recency: number; depth: string; scope: string },
	user: { program?: string }
) {
	// If the engine is turned off, don't surface any thesis for matching
	if (!control?.engine) {
		return [];
	}

	const currentYear = new Date().getFullYear();
	const cutoffYear = control.recency ? currentYear - control.recency : null;

	return thesis.filter((t) => {
		// Recency check
		if (cutoffYear !== null && t.year < cutoffYear) {
			return false;
		}

		// Scope check: restrict to the user's program unless scope is global
		if (control.scope !== 'global' && user?.program) {
			if (t.program !== user.program) {
				return false;
			}
		}

		return true;
	});
}
