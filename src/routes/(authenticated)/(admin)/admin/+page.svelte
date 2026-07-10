<script lang="ts">
	import { Button } from '$lib/components/ui/button/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import * as Card from '$lib/components/ui/card/index.js';
	import * as Avatar from '$lib/components/ui/avatar/index.js';
	import * as Table from '$lib/components/ui/table/index.js';
	import * as Tabs from '$lib/components/ui/tabs/index.js';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu/index.js';
	import { Separator } from '$lib/components/ui/separator/index.js';
	import {
		LibraryBig,
		Tag,
		FolderOpen,
		Sliders,
		FileOutput,
		FileSearch,
		Ban,
		FileCode,
		Brain,
		Zap,
		ArrowUpRight,
		ArrowDownRight,
		CheckCircle2,
		Search,
		Download,
		RefreshCw,
		ChevronDown,
		Calendar
	} from '@lucide/svelte';

	// ── Types (unchanged backend contract) ──────────────────────────────
	type ThesisStatistics = {
		totalTheses: number;
		byYear: Array<{ year: number; count: number }>;
		byCategory: Array<{ categoryId: string; categoryName: string; count: number }>;
		byProgram: Array<{ program: string; count: number }>;
		activeTheses: number;
		inactiveTheses: number;
		averageKeywordsPerThesis: number;
		yearRange: { min: number; max: number };
	};

	type KeywordStatistics = {
		totalUniqueKeywords: number;
		topKeywords: Array<{ keywordId: string; keywordName: string; usageCount: number }>;
		averageKeywordsPerThesis: number;
	};

	type CategoryStat = {
		categoryId: string;
		categoryName: string;
		thesisCount: number;
		yearSpan: number;
	};

	type ProgramStat = {
		program: string;
		thesisCount: number;
		yearSpan: number;
		averageYear: number;
	};

	type YearlyGrowth = {
		year: number;
		count: number;
		growthPercentage: number;
		yearOverYearChange: number;
	};

	type BasicCounts = {
		totalTheses: number;
		totalCategories: number;
		totalKeywords: number;
		activeTheses: number;
		inactiveTheses: number;
	};

	type DashboardStats = {
		overview: {
			totalRequests: number;
			uniqueUsers: number;
			topicsSelected: number;
			successRate: string;
		};
		charts: {
			programs: Array<{ program: string; total: number }>;
			categories: Array<{ category: string; total: number }>;
		};
	};

	type EngineStatistics = {
		totalControls: number;
		totalOutputs: number;
		totalTemplates: number;
		totalStopWords: number;
		latestConfidenceScore: number;
		latestTopicsOut: number;
		averageConfidenceScore: number;
		averageTopicsOut: number;
	};

	type TemplateStatistics = {
		totalTemplates: number;
		lastUpdated: string;
	};

	type StopWordStatistics = {
		totalStopWords: number;
		mostRecentWord: string;
		leastRecentWord: string;
	};

	type ConfidenceTrend = {
		outputs: Array<{
			confidence_score: number;
			topics_out: number;
			timestamp: string;
		}>;
		averageConfidence: number;
		highestConfidence: number;
		lowestConfidence: number;
		totalRecords: number;
	};

	type SimilarityStatistics = {
		currentCutOff: number;
		oldestCutOff: number;
		newestCutOff: number;
		averageCutOff: number;
		uniqueCompareAgainst: string[];
		totalRecords: number;
	};

	type EngineActivitySummary = {
		totalControls: number;
		totalOutputs: number;
		totalSimilaritySettings: number;
		totalTemplates: number;
		totalStopWords: number;
		totalRecords: number;
		latestActivity: string;
	};

	// ── Props ────────────────────────────────────────────────────────────
	let {
		data
	}: {
		data: {
			user: any;
			data: {
				getThesisStatistics: ThesisStatistics;
				getYearDistribution: Array<{ year: number; count: number }>;
				getKeywordStatistics: KeywordStatistics;
				getRecencyStatistics: any;
				getCategoryStatistics: CategoryStat[];
				getProgramStatistics: ProgramStat[];
				getYearlyGrowth: YearlyGrowth[];
				getBasicCounts: BasicCounts;
				getEngineStatistics: EngineStatistics;
				getTemplateStatistics: TemplateStatistics;
				getStopWordStatistics: StopWordStatistics;
				getConfidenceTrend: ConfidenceTrend;
				getSimilarityStatistics: SimilarityStatistics;
				getEngineActivitySummary: EngineActivitySummary;
				dashboardStats: DashboardStats;
			};
		};
	} = $props();

	const { user, data: dashboardData } = data;
	const {
		getThesisStatistics,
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
	} = dashboardData;

	let searchQuery = $state('');
	let period = $state('All time');

	// ── Helpers ──────────────────────────────────────────────────────────

	/** Down-samples a numeric series into 0-100 bar heights for a mini sparkline. */
	function sparkline(values: number[], count = 8): number[] {
		if (!values || values.length === 0) return Array(count).fill(6);
		const slice = values.length > count ? values.slice(-count) : values;
		const max = Math.max(...slice, 1);
		return slice.map((v) => Math.max(10, Math.round((v / max) * 100)));
	}

	function statusVariant(status: string) {
		switch (status?.toLowerCase()) {
			case 'active':
			case 'approved':
				return 'border-emerald-200 bg-emerald-50 text-emerald-700';
			case 'pending':
				return 'border-amber-200 bg-amber-50 text-amber-700';
			case 'under review':
				return 'border-sky-200 bg-sky-50 text-sky-700';
			case 'rejected':
				return 'border-rose-200 bg-rose-50 text-rose-700';
			default:
				return 'border-slate-200 bg-slate-50 text-slate-700';
		}
	}

	function formatDate(date: string | null | undefined) {
		if (!date) return 'N/A';
		const d = new Date(date);
		if (isNaN(d.getTime())) return 'N/A';
		return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
	}

	function initials(name: string | undefined) {
		if (!name) return 'U';
		return name
			.split(' ')
			.map((p) => p[0])
			.slice(0, 2)
			.join('')
			.toUpperCase();
	}

	// ── Derived view data ────────────────────────────────────────────────

	const kpis = [
		{
			label: 'Total theses',
			value: getThesisStatistics.totalTheses,
			delta: `${getThesisStatistics.activeTheses} active`,
			trend: 'up' as const,
			icon: LibraryBig,
			iconBg: 'bg-indigo-50',
			iconColor: 'text-indigo-600',
			barColor: 'bg-indigo-300',
			sub: `${getThesisStatistics.inactiveTheses} archived`,
			spark: sparkline(getYearlyGrowth.map((y) => y.count))
		},
		{
			label: 'Keywords tracked',
			value: getKeywordStatistics.totalUniqueKeywords,
			delta: `top ${getKeywordStatistics.topKeywords.length}`,
			trend: 'up' as const,
			icon: Tag,
			iconBg: 'bg-teal-50',
			iconColor: 'text-teal-600',
			barColor: 'bg-teal-300',
			sub: `Avg ${getKeywordStatistics.averageKeywordsPerThesis} per thesis`,
			spark: sparkline(getKeywordStatistics.topKeywords.map((k) => k.usageCount))
		},
		{
			label: 'Categories',
			value: getBasicCounts.totalCategories,
			delta: `${getCategoryStatistics.filter((c) => c.thesisCount > 0).length} in use`,
			trend: 'up' as const,
			icon: FolderOpen,
			iconBg: 'bg-violet-50',
			iconColor: 'text-violet-600',
			barColor: 'bg-violet-300',
			sub: `${getCategoryStatistics.filter((c) => c.thesisCount === 0).length} unused`,
			spark: sparkline(getCategoryStatistics.map((c) => c.thesisCount))
		},
		{
			label: 'Engine confidence',
			value: `${getEngineStatistics.averageConfidenceScore}%`,
			delta: `${getEngineStatistics.latestConfidenceScore}% latest`,
			trend:
				getEngineStatistics.latestConfidenceScore >= getEngineStatistics.averageConfidenceScore
					? ('up' as const)
					: ('down' as const),
			icon: Brain,
			iconBg: 'bg-amber-50',
			iconColor: 'text-amber-600',
			barColor: 'bg-amber-300',
			sub: `${getEngineStatistics.totalOutputs} outputs generated`,
			spark: sparkline(getConfidenceTrend.outputs.map((o) => o.confidence_score))
		}
	];

	const categoryCounts = getCategoryStatistics
		.filter((cat) => cat.thesisCount > 0)
		.sort((a, b) => b.thesisCount - a.thesisCount);
	const maxCategoryCount = Math.max(...categoryCounts.map((c) => c.thesisCount), 1);

	const engineConfigItems = [
		{
			label: 'Engine controls',
			value: getEngineStatistics.totalControls,
			icon: Sliders,
			sub: 'Active controls'
		},
		{
			label: 'Engine outputs',
			value: getEngineStatistics.totalOutputs,
			icon: FileOutput,
			sub: `${getEngineStatistics.averageTopicsOut} avg topics`
		},
		{
			label: 'Confidence score',
			value: `${getEngineStatistics.averageConfidenceScore}%`,
			icon: CheckCircle2,
			sub: `${getEngineStatistics.latestConfidenceScore}% latest`
		},
		{
			label: 'Templates',
			value: getEngineStatistics.totalTemplates,
			icon: FileCode,
			sub: `Updated ${formatDate(getTemplateStatistics.lastUpdated)}`
		},
		{
			label: 'Stop words',
			value: getEngineStatistics.totalStopWords,
			icon: Ban,
			sub: `${getStopWordStatistics.mostRecentWord} (latest)`
		},
		{
			label: 'Similarity settings',
			value: getSimilarityStatistics.totalRecords,
			icon: FileSearch,
			sub: `Cutoff ${getSimilarityStatistics.currentCutOff}%`
		}
	];

	const topicSuggestions =
		dashboardStats?.charts?.categories?.slice(0, 6).map((cat, index) => ({
			title: cat.category,
			program:
				dashboardStats?.charts?.programs?.[index % (dashboardStats?.charts?.programs?.length || 1)]
					?.program || 'N/A',
			category: cat.category,
			keywords: `${cat.total} theses`,
			submitted: new Date().toLocaleDateString(),
			status: cat.total > 0 ? 'Active' : 'Pending'
		})) || [];

	let filteredSuggestions = $derived(
		searchQuery.trim()
			? topicSuggestions.filter(
					(t) =>
						t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
						t.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
						t.program.toLowerCase().includes(searchQuery.toLowerCase())
				)
			: topicSuggestions
	);

	// Radial gauge geometry for engine confidence
	const gaugeRadius = 40;
	const gaugeCircumference = 2 * Math.PI * gaugeRadius;
	const gaugePercent = Math.min(100, Math.max(0, getEngineStatistics.averageConfidenceScore));
	const gaugeOffset = gaugeCircumference - (gaugePercent / 100) * gaugeCircumference;
</script>

<div class="min-h-screen w-full rounded-tl-[2rem] bg-slate-50 text-slate-900">
	<main class="flex-1 space-y-6 p-4 sm:p-6">
		<!-- Toolbar -->
		<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
			<div>
				<h1 class="text-2xl font-semibold tracking-tight text-slate-900">Dashboard</h1>
				<p class="text-sm text-slate-500">
					{getThesisStatistics.totalTheses} theses on record, spanning {getThesisStatistics
						.yearRange.min}–{getThesisStatistics.yearRange.max}
				</p>
			</div>
		</div>

		<!-- KPI cards -->
		<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
			{#each kpis as stat}
				<Card.Root
					class="overflow-hidden border-slate-200 shadow-sm transition-shadow hover:shadow-md"
				>
					<Card.Content class="p-5">
						<div class="flex items-start justify-between">
							<div
								class={`flex h-9 w-9 items-center justify-center rounded-lg ${stat.iconBg} ${stat.iconColor}`}
							>
								<stat.icon class="h-4.5 w-4.5" />
							</div>
							<span
								class={`flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-medium ${
									stat.trend === 'up'
										? 'bg-emerald-50 text-emerald-600'
										: 'bg-rose-50 text-rose-600'
								}`}
							>
								{#if stat.trend === 'up'}
									<ArrowUpRight class="h-3 w-3" />
								{:else}
									<ArrowDownRight class="h-3 w-3" />
								{/if}
								{stat.delta}
							</span>
						</div>

						<div class="mt-3 flex items-end justify-between gap-3">
							<div>
								<p class="font-mono text-2xl font-semibold tracking-tight text-slate-900">
									{stat.value}
								</p>
								<p class="text-sm text-slate-500">{stat.label}</p>
							</div>
							<div class="flex h-8 items-end gap-0.5">
								{#each stat.spark as h}
									<div class={`w-1 rounded-full ${stat.barColor}`} style={`height:${h}%`}></div>
								{/each}
							</div>
						</div>
						<p class="mt-2 text-xs text-slate-400">{stat.sub}</p>
					</Card.Content>
				</Card.Root>
			{/each}
		</div>

		<!-- Section tabs -->
		<Tabs.Root value="overview">
			<Tabs.List class="bg-white border border-slate-200">
				<Tabs.Trigger value="overview">Overview</Tabs.Trigger>
				<Tabs.Trigger value="content">Content library</Tabs.Trigger>
				<Tabs.Trigger value="engine">System engine</Tabs.Trigger>
				<Tabs.Trigger value="insights">Insights</Tabs.Trigger>
			</Tabs.List>

			<!-- ── Overview ─────────────────────────────────────────────── -->
			<Tabs.Content value="overview" class="space-y-4 pt-4">
				<div class="grid grid-cols-1 gap-4 xl:grid-cols-2">
					<Card.Root class="border-slate-200 shadow-sm">
						<Card.Header class="pb-0">
							<Card.Title class="text-base font-semibold">Thesis overview</Card.Title>
							<Card.Description>Key metrics at a glance</Card.Description>
						</Card.Header>
						<Card.Content class="pt-3">
							<div class="grid grid-cols-2 gap-3">
								<div class="rounded-lg bg-slate-50 p-3">
									<p class="text-xs text-slate-500">Total theses</p>
									<p class="font-mono text-xl font-bold text-slate-900">
										{getThesisStatistics.totalTheses}
									</p>
								</div>
								<div class="rounded-lg bg-emerald-50 p-3">
									<p class="text-xs text-slate-500">Active</p>
									<p class="font-mono text-xl font-bold text-emerald-600">
										{getThesisStatistics.activeTheses}
									</p>
								</div>
								<div class="rounded-lg bg-slate-50 p-3">
									<p class="text-xs text-slate-500">Inactive</p>
									<p class="font-mono text-xl font-bold text-slate-400">
										{getThesisStatistics.inactiveTheses}
									</p>
								</div>
								<div class="rounded-lg bg-blue-50 p-3">
									<p class="text-xs text-slate-500">Avg keywords / thesis</p>
									<p class="font-mono text-xl font-bold text-blue-600">
										{getThesisStatistics.averageKeywordsPerThesis}
									</p>
								</div>
							</div>
							<div class="mt-3 border-t border-slate-100 pt-3">
								<p class="text-xs text-slate-500">Year range</p>
								<p class="text-sm text-slate-700">
									{getThesisStatistics.yearRange.min} – {getThesisStatistics.yearRange.max}
								</p>
							</div>
						</Card.Content>
					</Card.Root>

					<Card.Root class="border-slate-200 shadow-sm">
						<Card.Header class="pb-0">
							<Card.Title class="text-base font-semibold">Engine activity summary</Card.Title>
							<Card.Description>Recent engine performance</Card.Description>
						</Card.Header>
						<Card.Content class="pt-3">
							<div class="grid grid-cols-2 gap-3">
								<div class="rounded-lg bg-indigo-50 p-3">
									<p class="text-xs text-slate-500">Total controls</p>
									<p class="font-mono text-xl font-bold text-indigo-600">
										{getEngineActivitySummary.totalControls}
									</p>
								</div>
								<div class="rounded-lg bg-emerald-50 p-3">
									<p class="text-xs text-slate-500">Total outputs</p>
									<p class="font-mono text-xl font-bold text-emerald-600">
										{getEngineActivitySummary.totalOutputs}
									</p>
								</div>
								<div class="rounded-lg bg-violet-50 p-3">
									<p class="text-xs text-slate-500">Similarity settings</p>
									<p class="font-mono text-xl font-bold text-violet-600">
										{getEngineActivitySummary.totalSimilaritySettings}
									</p>
								</div>
								<div class="rounded-lg bg-amber-50 p-3">
									<p class="text-xs text-slate-500">Total records</p>
									<p class="font-mono text-xl font-bold text-amber-600">
										{getEngineActivitySummary.totalRecords}
									</p>
								</div>
							</div>
							<div class="mt-3 border-t border-slate-100 pt-3">
								<p class="text-xs text-slate-500">Latest activity</p>
								<p class="text-sm text-slate-700">
									{formatDate(getEngineActivitySummary.latestActivity)}
								</p>
								<div class="mt-1 flex gap-2">
									<Badge
										variant="outline"
										class="border-slate-200 bg-slate-50 text-xs text-slate-700"
									>
										{getEngineActivitySummary.totalTemplates} templates
									</Badge>
									<Badge
										variant="outline"
										class="border-slate-200 bg-slate-50 text-xs text-slate-700"
									>
										{getEngineActivitySummary.totalStopWords} stop words
									</Badge>
								</div>
							</div>
						</Card.Content>
					</Card.Root>
				</div>

				<div class="grid grid-cols-1 gap-4 xl:grid-cols-2">
					<Card.Root class="border-slate-200 shadow-sm">
						<Card.Header class="pb-0">
							<Card.Title class="text-base font-semibold">Yearly growth</Card.Title>
							<Card.Description>Thesis submissions over time</Card.Description>
						</Card.Header>
						<Card.Content class="space-y-3 pt-4">
							{#each getYearlyGrowth as yearData}
								<div>
									<div class="mb-1 flex items-center justify-between text-sm">
										<span class="text-slate-600">{yearData.year}</span>
										<span class="font-medium text-slate-900">{yearData.count} theses</span>
									</div>
									<div class="h-1.5 w-full rounded-full bg-slate-100">
										<div
											class="h-1.5 rounded-full bg-indigo-500"
											style={`width: ${(yearData.count / getThesisStatistics.totalTheses) * 100}%`}
										></div>
									</div>
									<p class="mt-0.5 text-xs text-slate-400">
										{yearData.growthPercentage > 0 ? '+' : ''}{yearData.growthPercentage}% growth · {yearData.yearOverYearChange >
										0
											? '+'
											: ''}{yearData.yearOverYearChange} vs. prior year
									</p>
								</div>
							{/each}
						</Card.Content>
					</Card.Root>

					<Card.Root class="border-slate-200 shadow-sm">
						<Card.Header class="pb-0">
							<Card.Title class="text-base font-semibold">Recency</Card.Title>
							<Card.Description>How recent is the collection</Card.Description>
						</Card.Header>
						<Card.Content class="pt-3">
							<div class="grid grid-cols-2 gap-3">
								<div class="rounded-lg bg-emerald-50 p-3 text-center">
									<p class="text-xs text-slate-500">Recent theses</p>
									<p class="font-mono text-xl font-bold text-emerald-600">
										{getRecencyStatistics?.recentTheses || 0}
									</p>
									<p class="text-xs text-slate-400">
										{getRecencyStatistics?.percentageRecent || 0}%
									</p>
								</div>
								<div class="rounded-lg bg-slate-50 p-3 text-center">
									<p class="text-xs text-slate-500">Older theses</p>
									<p class="font-mono text-xl font-bold text-slate-400">
										{getRecencyStatistics?.olderTheses || 0}
									</p>
								</div>
								<div class="rounded-lg bg-blue-50 p-3 text-center">
									<p class="text-xs text-slate-500">Recent years</p>
									<p class="font-mono text-xl font-bold text-blue-600">
										{getRecencyStatistics?.recentYears || 0}
									</p>
								</div>
								<div class="rounded-lg bg-violet-50 p-3 text-center">
									<p class="text-xs text-slate-500">Total theses</p>
									<p class="font-mono text-xl font-bold text-violet-600">
										{getThesisStatistics.totalTheses}
									</p>
								</div>
							</div>
							{#if getRecencyStatistics?.yearlyBreakdown}
								<div class="mt-3 border-t border-slate-100 pt-3">
									<p class="mb-1 text-xs text-slate-500">Yearly breakdown</p>
									<div class="flex flex-wrap gap-1.5">
										{#each getRecencyStatistics.yearlyBreakdown as year}
											<Badge
												variant="outline"
												class="border-slate-200 bg-slate-50 text-xs text-slate-700"
											>
												{year.year}: {year.count}
											</Badge>
										{/each}
									</div>
								</div>
							{/if}
						</Card.Content>
					</Card.Root>
				</div>
			</Tabs.Content>

			<!-- ── Content library ──────────────────────────────────────── -->
			<Tabs.Content value="content" class="space-y-4 pt-4">
				<div class="grid grid-cols-1 gap-4 xl:grid-cols-2">
					<Card.Root class="border-slate-200 shadow-sm">
						<Card.Header class="pb-0">
							<Card.Title class="text-base font-semibold">Top categories</Card.Title>
							<Card.Description>Most populated thesis categories</Card.Description>
						</Card.Header>
						<Card.Content class="max-h-[260px] space-y-3 overflow-y-auto pt-4">
							{#each categoryCounts.slice(0, 8) as cat}
								<div>
									<div class="mb-1 flex items-center justify-between text-sm">
										<span class="max-w-[70%] truncate text-slate-600"
											>{cat.categoryName || 'Uncategorized'}</span
										>
										<span class="font-medium text-slate-900">{cat.thesisCount}</span>
									</div>
									<div class="h-1.5 w-full rounded-full bg-slate-100">
										<div
											class="h-1.5 rounded-full bg-violet-500"
											style={`width: ${(cat.thesisCount / maxCategoryCount) * 100}%`}
										></div>
									</div>
								</div>
							{/each}
							{#if categoryCounts.length === 0}
								<p class="py-6 text-center text-sm text-slate-400">No categories in use yet.</p>
							{/if}
						</Card.Content>
					</Card.Root>

					<Card.Root class="border-slate-200 shadow-sm">
						<Card.Header class="pb-0">
							<Card.Title class="text-base font-semibold">Program distribution</Card.Title>
							<Card.Description>Theses by academic program</Card.Description>
						</Card.Header>
						<Card.Content class="space-y-3 pt-4">
							{#each getProgramStatistics.slice(0, 5) as program}
								<div>
									<div class="mb-1 flex items-center justify-between text-sm">
										<span class="text-slate-600 uppercase">{program.program || 'Unknown'}</span>
										<span class="font-medium text-slate-900">{program.thesisCount}</span>
									</div>
									<div class="h-1.5 w-full rounded-full bg-slate-100">
										<div
											class="h-1.5 rounded-full bg-blue-500"
											style={`width: ${(program.thesisCount / getThesisStatistics.totalTheses) * 100}%`}
										></div>
									</div>
									<p class="mt-0.5 text-xs text-slate-400">
										Avg year {program.averageYear} · {program.yearSpan} year{program.yearSpan > 1
											? 's'
											: ''} span
									</p>
								</div>
							{/each}
						</Card.Content>
					</Card.Root>
				</div>

				<Card.Root class="border-slate-200 shadow-sm">
					<Card.Header class="flex flex-row items-center justify-between pb-0">
						<div>
							<Card.Title class="text-base font-semibold">Top keywords</Card.Title>
							<Card.Description>Most frequently used keywords across theses</Card.Description>
						</div>
						<Badge variant="outline" class="border-slate-200 bg-slate-50 text-slate-700">
							{getKeywordStatistics.totalUniqueKeywords} total
						</Badge>
					</Card.Header>
					<Card.Content class="pt-3">
						{#if getKeywordStatistics.topKeywords.length > 0}
							<div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
								{#each getKeywordStatistics.topKeywords.slice(0, 10) as keyword}
									<div
										class="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm"
									>
										<span class="max-w-[70%] truncate text-slate-700">{keyword.keywordName}</span>
										<Badge
											variant="outline"
											class="border-slate-200 bg-white text-xs text-slate-700"
										>
											{keyword.usageCount}×
										</Badge>
									</div>
								{/each}
							</div>
							<p class="mt-3 text-xs text-slate-400">
								Average {getKeywordStatistics.averageKeywordsPerThesis} keywords per thesis
							</p>
						{:else}
							<p class="py-6 text-center text-sm text-slate-400">No keywords recorded yet.</p>
						{/if}
					</Card.Content>
				</Card.Root>
			</Tabs.Content>

			<!-- ── System engine ─────────────────────────────────────────────── -->
			<Tabs.Content value="engine" class="space-y-4 pt-4">
				<Card.Root class="border-slate-200 shadow-sm">
					<Card.Header class="flex flex-row items-center justify-between pb-0">
						<div>
							<Card.Title class="text-base font-semibold">Engine configuration</Card.Title>
							<Card.Description>Current settings for topic generation</Card.Description>
						</div>
						<Badge
							variant="outline"
							class={getEngineStatistics.averageConfidenceScore > 70
								? 'border-emerald-200 bg-emerald-50 text-emerald-700'
								: 'border-amber-200 bg-amber-50 text-amber-700'}
						>
							{getEngineStatistics.averageConfidenceScore > 70 ? 'Optimal' : 'Needs tuning'}
						</Badge>
					</Card.Header>
					<Card.Content class="pt-3">
						<div class="grid grid-cols-2 gap-4 md:grid-cols-3">
							{#each engineConfigItems as item}
								<div class="rounded-lg bg-slate-50 p-3">
									<div class="flex items-center gap-2">
										<item.icon class="h-4 w-4 text-slate-500" />
										<p class="text-xs text-slate-500">{item.label}</p>
									</div>
									<p class="mt-1 font-mono text-lg font-bold text-slate-900">{item.value}</p>
									<p class="text-xs text-slate-400">{item.sub}</p>
								</div>
							{/each}
						</div>

						<div class="mt-4 border-t border-slate-100 pt-4">
							<div class="grid grid-cols-2 gap-3 md:grid-cols-4">
								<div>
									<p class="text-xs text-slate-500">Current cutoff</p>
									<p class="text-sm font-semibold text-slate-800">
										{getSimilarityStatistics.currentCutOff}%
									</p>
								</div>
								<div>
									<p class="text-xs text-slate-500">Average cutoff</p>
									<p class="text-sm font-semibold text-slate-800">
										{getSimilarityStatistics.averageCutOff}%
									</p>
								</div>
								<div>
									<p class="text-xs text-slate-500">Compare against</p>
									<p class="text-sm font-semibold text-slate-800">
										{getSimilarityStatistics.uniqueCompareAgainst.join(', ')}
									</p>
								</div>
								<div>
									<p class="text-xs text-slate-500">Total records</p>
									<p class="text-sm font-semibold text-slate-800">
										{getSimilarityStatistics.totalRecords}
									</p>
								</div>
							</div>
						</div>
					</Card.Content>
				</Card.Root>

				<div class="grid grid-cols-1 gap-4 xl:grid-cols-2">
					<Card.Root class="border-slate-200 shadow-sm">
						<Card.Header class="pb-0">
							<Card.Title class="text-base font-semibold">Confidence trend</Card.Title>
							<Card.Description>Engine confidence scores over recent runs</Card.Description>
						</Card.Header>
						<Card.Content class="pt-3">
							{#if getConfidenceTrend.outputs.length > 0}
								<div class="flex items-center gap-5">
									<div class="relative h-24 w-24 shrink-0">
										<svg viewBox="0 0 100 100" class="h-24 w-24 -rotate-90">
											<circle
												cx="50"
												cy="50"
												r={gaugeRadius}
												fill="none"
												stroke-width="8"
												class="stroke-slate-100"
											/>
											<circle
												cx="50"
												cy="50"
												r={gaugeRadius}
												fill="none"
												stroke-width="8"
												stroke-linecap="round"
												class="stroke-amber-500"
												stroke-dasharray={gaugeCircumference}
												stroke-dashoffset={gaugeOffset}
											/>
										</svg>
										<div class="absolute inset-0 flex flex-col items-center justify-center">
											<span class="font-mono text-lg font-bold text-slate-900">{gaugePercent}%</span
											>
											<span class="text-[10px] text-slate-400">avg</span>
										</div>
									</div>
									<div class="grid flex-1 grid-cols-3 gap-2">
										<div class="rounded-lg bg-slate-50 p-2 text-center">
											<p class="text-xs text-slate-500">Highest</p>
											<p class="font-mono text-lg font-bold text-emerald-600">
												{getConfidenceTrend.highestConfidence}%
											</p>
										</div>
										<div class="rounded-lg bg-slate-50 p-2 text-center">
											<p class="text-xs text-slate-500">Lowest</p>
											<p class="font-mono text-lg font-bold text-rose-600">
												{getConfidenceTrend.lowestConfidence}%
											</p>
										</div>
										<div class="rounded-lg bg-slate-50 p-2 text-center">
											<p class="text-xs text-slate-500">Records</p>
											<p class="font-mono text-lg font-bold text-slate-900">
												{getConfidenceTrend.totalRecords}
											</p>
										</div>
									</div>
								</div>
								<div class="mt-4 max-h-[150px] space-y-2 overflow-y-auto">
									{#each getConfidenceTrend.outputs as output}
										<div
											class="flex items-center justify-between rounded-lg bg-slate-50 p-2 text-sm"
										>
											<div>
												<span class="text-slate-500">Confidence</span>
												<span class="ml-1 font-semibold text-slate-800"
													>{output.confidence_score}%</span
												>
											</div>
											<div>
												<span class="text-slate-500">Topics</span>
												<span class="ml-1 font-semibold text-slate-800">{output.topics_out}</span>
											</div>
											<span class="text-xs text-slate-400">{formatDate(output.timestamp)}</span>
										</div>
									{/each}
								</div>
							{:else}
								<p class="py-6 text-center text-sm text-slate-400">No confidence data yet.</p>
							{/if}
						</Card.Content>
					</Card.Root>

					<Card.Root class="border-slate-200 shadow-sm">
						<Card.Header class="pb-0">
							<Card.Title class="text-base font-semibold">Stop words & templates</Card.Title>
							<Card.Description>Engine configuration details</Card.Description>
						</Card.Header>
						<Card.Content class="pt-3">
							<div class="space-y-4">
								<div>
									<div class="mb-2 flex items-center justify-between">
										<p class="text-sm font-medium text-slate-700">Stop words</p>
										<Badge variant="outline" class="border-slate-200 bg-slate-50 text-slate-700">
											{getStopWordStatistics.totalStopWords} total
										</Badge>
									</div>
									<div class="rounded-lg bg-slate-50 p-3">
										<div class="flex items-center justify-between text-sm">
											<span class="text-slate-600">Most recent</span>
											<span class="font-medium text-slate-800"
												>{getStopWordStatistics.mostRecentWord}</span
											>
										</div>
										<div class="mt-1 flex items-center justify-between text-sm">
											<span class="text-slate-600">Least recent</span>
											<span class="font-medium text-slate-800"
												>{getStopWordStatistics.leastRecentWord}</span
											>
										</div>
									</div>
								</div>

								<div>
									<div class="mb-2 flex items-center justify-between">
										<p class="text-sm font-medium text-slate-700">Templates</p>
										<Badge variant="outline" class="border-slate-200 bg-slate-50 text-slate-700">
											{getTemplateStatistics.totalTemplates} total
										</Badge>
									</div>
									<div class="rounded-lg bg-slate-50 p-3">
										<div class="flex items-center justify-between text-sm">
											<span class="text-slate-600">Last updated</span>
											<span class="font-medium text-slate-800"
												>{formatDate(getTemplateStatistics.lastUpdated)}</span
											>
										</div>
									</div>
								</div>

								<div class="rounded-lg border border-emerald-100 bg-emerald-50 p-3">
									<div class="flex items-center gap-2">
										<Zap class="h-4 w-4 text-emerald-600" />
										<div>
											<p class="text-xs font-medium text-emerald-700">Engine status</p>
											<p class="text-sm text-emerald-800">
												{getEngineStatistics.totalControls > 0 ? 'Active' : 'Inactive'} · {getEngineStatistics.totalOutputs}
												outputs generated
											</p>
										</div>
									</div>
								</div>
							</div>
						</Card.Content>
					</Card.Root>
				</div>
			</Tabs.Content>

			<!-- ── Insights ──────────────────────────────────────────────── -->
			<Tabs.Content value="insights" class="space-y-4 pt-4">
				<Card.Root class="border-slate-200 shadow-sm">
					<Card.Header class="pb-0">
						<Card.Title class="text-base font-semibold">System analytics</Card.Title>
						<Card.Description>Usage and engagement across the platform</Card.Description>
					</Card.Header>
					<Card.Content class="pt-3">
						<div class="grid grid-cols-2 gap-3 md:grid-cols-4">
							<div class="rounded-lg bg-slate-50 p-3">
								<p class="text-xs text-slate-500">Total requests</p>
								<p class="font-mono text-xl font-bold text-slate-900">
									{dashboardStats?.overview?.totalRequests || 0}
								</p>
							</div>
							<div class="rounded-lg bg-indigo-50 p-3">
								<p class="text-xs text-slate-500">Unique users</p>
								<p class="font-mono text-xl font-bold text-indigo-600">
									{dashboardStats?.overview?.uniqueUsers || 0}
								</p>
							</div>
							<div class="rounded-lg bg-emerald-50 p-3">
								<p class="text-xs text-slate-500">Topics selected</p>
								<p class="font-mono text-xl font-bold text-emerald-600">
									{dashboardStats?.overview?.topicsSelected || 0}
								</p>
							</div>
							<div class="rounded-lg bg-blue-50 p-3">
								<p class="text-xs text-slate-500">Success rate</p>
								<p class="font-mono text-xl font-bold text-blue-600">
									{dashboardStats?.overview?.successRate || '0%'}
								</p>
							</div>
						</div>
						<div class="mt-3 border-t border-slate-100 pt-3">
							<p class="mb-1 text-xs text-slate-500">Top categories</p>
							<div class="flex flex-wrap gap-1.5">
								{#each dashboardStats?.charts?.categories?.slice(0, 6) || [] as cat}
									<Badge
										variant="outline"
										class="border-slate-200 bg-slate-50 text-xs text-slate-700"
									>
										{cat.category}: {cat.total}
									</Badge>
								{/each}
							</div>
						</div>
					</Card.Content>
				</Card.Root>

				<Card.Root class="border-slate-200 shadow-sm">
					<Card.Header class="flex flex-row items-center justify-between pb-0">
						<div>
							<Card.Title class="text-base font-semibold">Recent topic suggestions</Card.Title>
							<Card.Description>Generated from the most active categories</Card.Description>
						</div>
						{#if searchQuery}
							<Badge variant="outline" class="border-slate-200 bg-slate-50 text-xs text-slate-700">
								{filteredSuggestions.length} match{filteredSuggestions.length === 1 ? '' : 'es'}
							</Badge>
						{/if}
					</Card.Header>
					<Card.Content class="pt-3">
						{#if filteredSuggestions.length > 0}
							<Table.Root>
								<Table.Header>
									<Table.Row>
										<Table.Head>Title</Table.Head>
										<Table.Head>Program</Table.Head>
										<Table.Head>Volume</Table.Head>
										<Table.Head>Submitted</Table.Head>
										<Table.Head class="text-right">Status</Table.Head>
									</Table.Row>
								</Table.Header>
								<Table.Body>
									{#each filteredSuggestions as row}
										<Table.Row>
											<Table.Cell class="font-medium text-slate-800">{row.title}</Table.Cell>
											<Table.Cell class="text-slate-600 uppercase">{row.program}</Table.Cell>
											<Table.Cell class="text-slate-600">{row.keywords}</Table.Cell>
											<Table.Cell class="text-slate-500">{row.submitted}</Table.Cell>
											<Table.Cell class="text-right">
												<Badge variant="outline" class={statusVariant(row.status)}
													>{row.status}</Badge
												>
											</Table.Cell>
										</Table.Row>
									{/each}
								</Table.Body>
							</Table.Root>
						{:else}
							<p class="py-6 text-center text-sm text-slate-400">
								No suggestions match "{searchQuery}".
							</p>
						{/if}
					</Card.Content>
				</Card.Root>
			</Tabs.Content>
		</Tabs.Root>
	</main>
</div>
