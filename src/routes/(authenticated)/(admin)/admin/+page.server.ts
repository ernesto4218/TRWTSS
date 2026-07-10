import { error, redirect } from '@sveltejs/kit';
import { dev } from '$app/environment'; // <-- Added to protect production logs
import type { Actions } from './$types';
import type { PageServerLoad } from './$types';
import { createDb } from '$lib/server/db-client';
import { ThesisServices } from '$lib/server/services/thesis.services';
import { UserServices } from '$lib/server/services/user.service';
import { AnalyticsServices, SystemServices } from '$lib/server/services/system.services';
import { EngineServices } from '$lib/server/services/engine.services';

export const load: PageServerLoad = async ({ locals, platform }) => {
	// Authentication check
	if (!locals.user) {
		return redirect(302, '/auth');
	}

	// Database binding check
	//@ts-ignore
	if (!platform?.env?.DB) {
		throw error(500, 'Database binding is not configured');
	}

	// Initialize database connection
	//@ts-ignore
	const db = createDb(platform.env.DB);

	// Fetch all required data in parallel for better performance
	const [
		getThesisStatistics,
		getYearDistribution,
		getKeywordStatistics,
		getRecencyStatistics,
		getCategoryStatistics,
		getProgramStatistics,
		getYearlyGrowth,
		getBasicCounts,
		getEngineStatistics,
		getTemplateStatistics,
		getStopWordStatistics,
		getConfidenceTrend,
		getSimilarityStatistics,
		getEngineActivitySummary,
		dashboardStats
	] = await Promise.all([
		ThesisServices.getThesisStatistics(db),
		ThesisServices.getYearDistribution(db),
		ThesisServices.getKeywordStatistics(db),
		ThesisServices.getRecencyStatistics(db),
		ThesisServices.getCategoryStatistics(db),
		ThesisServices.getProgramStatistics(db),
		ThesisServices.getYearlyGrowth(db),
		ThesisServices.getBasicCounts(db),
		EngineServices.getEngineStatistics(db),
		EngineServices.getTemplateStatistics(db),
		EngineServices.getStopWordStatistics(db),
		EngineServices.getConfidenceTrend(db),
		EngineServices.getSimilarityStatistics(db),
		EngineServices.getEngineActivitySummary(db),
		AnalyticsServices.getDashboardStats(db)
	]);

	if (dev) {
		console.log('--- Fetched Dashboard Data ---');
		console.log(
			JSON.stringify(
				{
					getThesisStatistics,
					getYearDistribution,
					getKeywordStatistics,
					getRecencyStatistics,
					getCategoryStatistics,
					getProgramStatistics,
					getYearlyGrowth,
					getBasicCounts,
					getEngineStatistics,
					getTemplateStatistics,
					getStopWordStatistics,
					getConfidenceTrend,
					getSimilarityStatistics,
					getEngineActivitySummary,
					dashboardStats
				},
				null,
				2
			)
		);
	}

	return {
		user: locals.user,
		data: {
			getThesisStatistics,
			getYearDistribution,
			getKeywordStatistics,
			getRecencyStatistics,
			getCategoryStatistics,
			getProgramStatistics,
			getYearlyGrowth,
			getBasicCounts,
			getEngineStatistics,
			getTemplateStatistics,
			getStopWordStatistics,
			getConfidenceTrend,
			getSimilarityStatistics,
			getEngineActivitySummary,
			dashboardStats
		}
	};
};

export const actions: Actions = {
	signOut: async (event) => {
		const { auth } = event.locals;

		await auth.api.signOut({
			headers: event.request.headers
		});

		return redirect(302, '/auth');
	}
};
