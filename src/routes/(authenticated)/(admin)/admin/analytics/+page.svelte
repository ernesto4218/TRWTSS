<script lang="ts">
	import { Button } from '$lib/components/ui/button/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import * as Card from '$lib/components/ui/card/index.js';
	import * as Table from '$lib/components/ui/table/index.js';
	import * as Tabs from '$lib/components/ui/tabs/index.js';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu/index.js';
	import { Separator } from '$lib/components/ui/separator/index.js';
	import {
		Search,
		Download,
		RefreshCw,
		ChevronDown,
		Calendar,
		TrendingUp,
		TrendingDown,
		Activity,
		Percent,
		Layers,
		Target
	} from '@lucide/svelte';
	import { invalidateAll } from '$app/navigation';

	// ── Types (same backend contract as the dashboard page) ─────────────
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

	const { data: dashboardData } = data;
	const {
		getThesisStatistics,
		getKeywordStatistics,
		getRecencyStatistics,
		getCategoryStatistics,
		getProgramStatistics,
		getYearlyGrowth,
		getEngineStatistics,
		getConfidenceTrend,
		getSimilarityStatistics,
		dashboardStats
	} = dashboardData;

	let searchQuery = $state('');
	let period = $state('All time');
	const periods = ['This month', 'This quarter', 'This year', 'All time'];
	let isRefreshing = $state(false);

	// ── Palette (consistent series colors across every chart) ──────────
	const palette = ['#4f46e5', '#8b5cf6', '#0d9488', '#f59e0b', '#e11d48', '#94a3b8'];

	// ── Chart helpers ────────────────────────────────────────────────────

	/** Builds an SVG line + filled-area path from a numeric series. */
	function chartGeometry(
		values: number[],
		opts: {
			width?: number;
			height?: number;
			padTop?: number;
			padBottom?: number;
			padX?: number;
		} = {}
	) {
		const { width = 640, height = 220, padTop = 16, padBottom = 28, padX = 10 } = opts;
		const innerW = width - padX * 2;
		const innerH = height - padTop - padBottom;
		const safe = values.length ? values : [0];
		const max = Math.max(...safe, 1);
		const min = Math.min(...safe, 0);
		const range = max - min || 1;
		const stepX = safe.length > 1 ? innerW / (safe.length - 1) : 0;
		const points = safe.map((v, i) => ({
			x: padX + i * stepX,
			y: padTop + innerH - ((v - min) / range) * innerH,
			v
		}));
		const linePath = points
			.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
			.join(' ');
		const baseline = padTop + innerH;
		const areaPath =
			points.length > 0
				? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${baseline.toFixed(1)} L ${points[0].x.toFixed(1)} ${baseline.toFixed(1)} Z`
				: '';
		return { points, linePath, areaPath, width, height, baseline };
	}

	/** Builds conic-gradient segments (for donut charts) from labeled values. */
	function buildDonut(items: { label: string; value: number }[]) {
		const total = items.reduce((s, i) => s + i.value, 0) || 1;
		let cum = 0;
		const segments = items.map((it, idx) => {
			const pct = (it.value / total) * 100;
			const start = cum;
			cum += pct;
			return {
				label: it.label,
				value: it.value,
				pct: Math.round(pct * 10) / 10,
				start: +start.toFixed(2),
				end: +cum.toFixed(2),
				color: palette[idx % palette.length]
			};
		});
		const gradient = segments.map((s) => `${s.color} ${s.start}% ${s.end}%`).join(', ');
		return { segments, gradient, total };
	}

	function shortDate(date: string) {
		const d = new Date(date);
		if (isNaN(d.getTime())) return '—';
		return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
	}

	function periodStartDate(p: string): Date | null {
		const now = new Date();
		switch (p) {
			case 'This month':
				return new Date(now.getFullYear(), now.getMonth(), 1);
			case 'This quarter': {
				const q = Math.floor(now.getMonth() / 3);
				return new Date(now.getFullYear(), q * 3, 1);
			}
			case 'This year':
				return new Date(now.getFullYear(), 0, 1);
			default:
				return null; // "All time"
		}
	}

	function handleExport() {
		const rows = [
			['Category', 'Theses', 'Share %', 'Year span'],
			...categoryTable.map((c) => [
				c.categoryName || 'Uncategorized',
				c.thesisCount,
				Math.round((c.thesisCount / getThesisStatistics.totalTheses) * 1000) / 10,
				c.yearSpan
			])
		];
		const csv = rows
			.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
			.join('\n');
		const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = `analytics-${period.toLowerCase().replace(/\s+/g, '-')}-${new Date().toISOString().slice(0, 10)}.csv`;
		document.body.appendChild(a);
		a.click();
		a.remove();
		URL.revokeObjectURL(url);
	}

	async function handleRefresh() {
		isRefreshing = true;
		await invalidateAll();
		isRefreshing = false;
	}

	// ── Derived chart data ───────────────────────────────────────────────

	// 1. Thesis growth over time (hero chart)
	const growthValues = getYearlyGrowth.map((y) => y.count);
	const growthGeometry = chartGeometry(growthValues, {
		width: 680,
		height: 240,
		padTop: 20,
		padBottom: 30
	});
	const growthMaxIdx = growthValues.length - 1;

	// 2. Year-over-year growth % (diverging bars)
	const maxAbsGrowth = Math.max(...getYearlyGrowth.map((y) => Math.abs(y.growthPercentage)), 1);

	// 3. Category share donut (top 5 + other)
	const categoryDonutSource = (() => {
		const sorted = [...getCategoryStatistics]
			.filter((c) => c.thesisCount > 0)
			.sort((a, b) => b.thesisCount - a.thesisCount);
		const top = sorted
			.slice(0, 5)
			.map((c) => ({ label: c.categoryName || 'Uncategorized', value: c.thesisCount }));
		const restTotal = sorted.slice(5).reduce((s, c) => s + c.thesisCount, 0);
		if (restTotal > 0) top.push({ label: 'Other', value: restTotal });
		return top;
	})();
	const categoryDonut = buildDonut(categoryDonutSource);

	// 4. Program share donut (top 5 + other)
	const programDonutSource = (() => {
		const sorted = [...getProgramStatistics].sort((a, b) => b.thesisCount - a.thesisCount);
		const top = sorted
			.slice(0, 5)
			.map((p) => ({ label: (p.program || 'Unknown').toUpperCase(), value: p.thesisCount }));
		const restTotal = sorted.slice(5).reduce((s, p) => s + p.thesisCount, 0);
		if (restTotal > 0) top.push({ label: 'Other', value: restTotal });
		return top;
	})();
	const programDonut = buildDonut(programDonutSource);

	// 5. Recency donut
	const recencyDonut = buildDonut([
		{ label: 'Recent', value: getRecencyStatistics?.recentTheses || 0 },
		{ label: 'Older', value: getRecencyStatistics?.olderTheses || 0 }
	]);

	// 6. Top keywords bar chart
	const topKeywordsChart = getKeywordStatistics.topKeywords.slice(0, 10);
	const maxKeywordUsage = Math.max(...topKeywordsChart.map((k) => k.usageCount), 1);

	// 7. Confidence trend over time (line chart)
	let filteredOutputs = $derived.by(() => {
		const start = periodStartDate(period);
		if (!start) return getConfidenceTrend.outputs;
		return getConfidenceTrend.outputs.filter((o) => new Date(o.timestamp) >= start);
	});

	let confidenceValues = $derived(filteredOutputs.map((o) => o.confidence_score));
	let confidenceGeometry = $derived.by(() =>
		chartGeometry(confidenceValues, { width: 640, height: 200, padTop: 16, padBottom: 26 })
	);
	let confidenceLabels = $derived(filteredOutputs.map((o) => shortDate(o.timestamp)));
	let avgConfidenceY = $derived.by(() => {
		const min = Math.min(...confidenceValues, 0);
		const max = Math.max(...confidenceValues, 1);
		return (
			confidenceGeometry.baseline -
			((getConfidenceTrend.averageConfidence - min) / (max - min || 1)) *
				(confidenceGeometry.baseline - 16)
		);
	});

	let recentOutputs = $derived(filteredOutputs.slice(-8));
	let maxTopicsOut = $derived(Math.max(...recentOutputs.map((o) => o.topics_out), 1));

	// 9. Similarity cutoff range widget
	const cutoffMarkers = [
		{ label: 'Oldest', value: getSimilarityStatistics.oldestCutOff, color: 'bg-slate-400' },
		{ label: 'Average', value: getSimilarityStatistics.averageCutOff, color: 'bg-indigo-500' },
		{ label: 'Newest', value: getSimilarityStatistics.newestCutOff, color: 'bg-teal-500' },
		{ label: 'Current', value: getSimilarityStatistics.currentCutOff, color: 'bg-amber-500' }
	];

	// 10. Category performance table (precise numbers behind the donut)
	const categoryTable = [...getCategoryStatistics]
		.filter((c) => c.thesisCount > 0)
		.sort((a, b) => b.thesisCount - a.thesisCount);

	let filteredCategoryTable = $derived(
		searchQuery.trim()
			? categoryTable.filter((c) =>
					(c.categoryName || 'Uncategorized').toLowerCase().includes(searchQuery.toLowerCase())
				)
			: categoryTable
	);
</script>

<div class="min-h-screen w-full rounded-tl-[2rem] bg-slate-50 text-slate-900">
	<main class="flex-1 space-y-6 p-4 sm:p-6">
		<!-- Toolbar -->
		<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
			<div>
				<h1 class="text-2xl font-semibold tracking-tight text-slate-900">Analytics</h1>
				<p class="text-sm text-slate-500">
					Trends across {getThesisStatistics.totalTheses} theses and {getEngineStatistics.totalOutputs}
					engine runs
				</p>
			</div>

			<div class="flex flex-wrap items-center gap-2">
				<div class="relative">
					<Search
						class="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
					/>
					<Input
						bind:value={searchQuery}
						placeholder="Search categories…"
						class="h-9 w-44 border-slate-200 bg-white pl-8 text-sm sm:w-56"
					/>
				</div>

				<DropdownMenu.Root>
					<DropdownMenu.Trigger>
						<Button
							variant="outline"
							size="sm"
							class="h-9 gap-1.5 border-slate-200 bg-white text-slate-700"
						>
							<Calendar class="h-3.5 w-3.5 text-slate-400" />
							{period}
							<ChevronDown class="h-3.5 w-3.5 text-slate-400" />
						</Button>
					</DropdownMenu.Trigger>
					<DropdownMenu.Content align="end">
						{#each periods as p}
							<DropdownMenu.Item onclick={() => (period = p)}>{p}</DropdownMenu.Item>
						{/each}
					</DropdownMenu.Content>
				</DropdownMenu.Root>

				<Button
					variant="outline"
					size="sm"
					class="h-9 gap-1.5 border-slate-200 bg-white text-slate-700"
					onclick={handleExport}
				>
					<Download class="h-3.5 w-3.5" />
					Export
				</Button>
				<Button
					size="sm"
					class="h-9 gap-1.5 bg-slate-900 text-white hover:bg-slate-800"
					onclick={handleRefresh}
					disabled={isRefreshing}
				>
					<RefreshCw class={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
					{isRefreshing ? 'Refreshing…' : 'Refresh'}
				</Button>
			</div>
		</div>

		<!-- Stat strip -->
		<div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
			<div
				class="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm"
			>
				<div
					class="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600"
				>
					<Layers class="h-4.5 w-4.5" />
				</div>
				<div>
					<p class="font-mono text-lg font-bold leading-none text-slate-900">
						{getThesisStatistics.totalTheses}
					</p>
					<p class="text-xs text-slate-500">Total theses</p>
				</div>
			</div>
			<div
				class="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm"
			>
				<div class="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
					<Target class="h-4.5 w-4.5" />
				</div>
				<div>
					<p class="font-mono text-lg font-bold leading-none text-slate-900">
						{getEngineStatistics.averageConfidenceScore}%
					</p>
					<p class="text-xs text-slate-500">Avg. confidence</p>
				</div>
			</div>
			<div
				class="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm"
			>
				<div
					class="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600"
				>
					<Percent class="h-4.5 w-4.5" />
				</div>
				<div>
					<p class="font-mono text-lg font-bold leading-none text-slate-900">
						{dashboardStats?.overview?.successRate || '0%'}
					</p>
					<p class="text-xs text-slate-500">Success rate</p>
				</div>
			</div>
			<div
				class="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm"
			>
				<div class="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
					<Activity class="h-4.5 w-4.5" />
				</div>
				<div>
					<p class="font-mono text-lg font-bold leading-none text-slate-900">
						{dashboardStats?.overview?.uniqueUsers || 0}
					</p>
					<p class="text-xs text-slate-500">Unique users</p>
				</div>
			</div>
		</div>

		<Tabs.Root value="growth">
			<Tabs.List class="border border-slate-200 bg-white">
				<Tabs.Trigger value="growth">Growth</Tabs.Trigger>
				<Tabs.Trigger value="composition">Composition</Tabs.Trigger>
				<Tabs.Trigger value="engine">Engine performance</Tabs.Trigger>
				<Tabs.Trigger value="usage">Usage</Tabs.Trigger>
			</Tabs.List>

			<!-- ── Growth ────────────────────────────────────────────────── -->
			<Tabs.Content value="growth" class="space-y-4 pt-4">
				<Card.Root class="border-slate-200 shadow-sm">
					<Card.Header class="flex flex-row items-center justify-between pb-0">
						<div>
							<Card.Title class="text-base font-semibold">Thesis submissions over time</Card.Title>
							<Card.Description>
								{getThesisStatistics.yearRange.min}–{getThesisStatistics.yearRange.max}
							</Card.Description>
						</div>
						<Badge variant="outline" class="border-indigo-200 bg-indigo-50 text-indigo-700">
							{getThesisStatistics.totalTheses} total
						</Badge>
					</Card.Header>
					<Card.Content class="pt-4">
						<svg viewBox={`0 0 ${growthGeometry.width} ${growthGeometry.height}`} class="w-full">
							<!-- gridlines -->
							{#each [0.25, 0.5, 0.75, 1] as f}
								<line
									x1="0"
									x2={growthGeometry.width}
									y1={growthGeometry.baseline - f * (growthGeometry.baseline - 20)}
									y2={growthGeometry.baseline - f * (growthGeometry.baseline - 20)}
									class="stroke-slate-100"
									stroke-width="1"
								/>
							{/each}
							<defs>
								<linearGradient id="growthFill" x1="0" y1="0" x2="0" y2="1">
									<stop offset="0%" stop-color="#4f46e5" stop-opacity="0.25" />
									<stop offset="100%" stop-color="#4f46e5" stop-opacity="0" />
								</linearGradient>
							</defs>
							<path d={growthGeometry.areaPath} fill="url(#growthFill)" />
							<path
								d={growthGeometry.linePath}
								fill="none"
								stroke="#4f46e5"
								stroke-width="2.5"
								stroke-linejoin="round"
							/>
							{#each growthGeometry.points as p, i}
								<circle
									cx={p.x}
									cy={p.y}
									r={i === growthMaxIdx ? 4.5 : 3}
									fill="#4f46e5"
									stroke="white"
									stroke-width="1.5"
								/>
								<text
									x={p.x}
									y={growthGeometry.height - 6}
									text-anchor="middle"
									class="fill-slate-400 text-[10px]"
								>
									{getYearlyGrowth[i]?.year}
								</text>
								<text
									x={p.x}
									y={p.y - 8}
									text-anchor="middle"
									class="fill-slate-600 text-[10px] font-medium"
								>
									{p.v}
								</text>
							{/each}
						</svg>
					</Card.Content>
				</Card.Root>

				<Card.Root class="border-slate-200 shadow-sm">
					<Card.Header class="pb-0">
						<Card.Title class="text-base font-semibold">Year-over-year growth</Card.Title>
						<Card.Description
							>Percentage change in submissions versus the prior year</Card.Description
						>
					</Card.Header>
					<Card.Content class="pt-6">
						<div class="flex h-40 items-end gap-3 sm:gap-6">
							{#each getYearlyGrowth as yearData}
								{@const h = Math.max(4, (Math.abs(yearData.growthPercentage) / maxAbsGrowth) * 100)}
								<div class="flex flex-1 flex-col items-center gap-1.5">
									<span
										class={`text-xs font-medium ${yearData.growthPercentage >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}
									>
										{yearData.growthPercentage > 0 ? '+' : ''}{yearData.growthPercentage}%
									</span>
									<div class="flex h-28 w-full items-end">
										<div
											class={`w-full rounded-t-md ${yearData.growthPercentage >= 0 ? 'bg-emerald-400' : 'bg-rose-400'}`}
											style={`height:${h}%`}
										></div>
									</div>
									<span class="text-xs text-slate-500">{yearData.year}</span>
								</div>
							{/each}
						</div>
					</Card.Content>
				</Card.Root>
			</Tabs.Content>

			<!-- ── Composition ──────────────────────────────────────────── -->
			<Tabs.Content value="composition" class="space-y-4 pt-4">
				<div class="grid grid-cols-1 gap-4 xl:grid-cols-2">
					<Card.Root class="border-slate-200 shadow-sm">
						<Card.Header class="pb-0">
							<Card.Title class="text-base font-semibold">Category share</Card.Title>
							<Card.Description>Distribution of theses across top categories</Card.Description>
						</Card.Header>
						<Card.Content class="flex items-center gap-6 pt-4">
							<div
								class="relative h-36 w-36 shrink-0 rounded-full"
								style={`background: conic-gradient(${categoryDonut.gradient})`}
							>
								<div
									class="absolute inset-3 flex flex-col items-center justify-center rounded-full bg-white"
								>
									<span class="font-mono text-lg font-bold text-slate-900"
										>{categoryDonut.total}</span
									>
									<span class="text-[10px] text-slate-400">theses</span>
								</div>
							</div>
							<div class="flex-1 space-y-1.5">
								{#each categoryDonut.segments as s}
									<div class="flex items-center justify-between text-sm">
										<div class="flex items-center gap-2 truncate">
											<span
												class="h-2.5 w-2.5 shrink-0 rounded-full"
												style={`background:${s.color}`}
											></span>
											<span class="truncate text-slate-600">{s.label}</span>
										</div>
										<span class="ml-2 shrink-0 font-medium text-slate-900">{s.pct}%</span>
									</div>
								{/each}
							</div>
						</Card.Content>
					</Card.Root>

					<Card.Root class="border-slate-200 shadow-sm">
						<Card.Header class="pb-0">
							<Card.Title class="text-base font-semibold">Program share</Card.Title>
							<Card.Description>Distribution of theses across academic programs</Card.Description>
						</Card.Header>
						<Card.Content class="flex items-center gap-6 pt-4">
							<div
								class="relative h-36 w-36 shrink-0 rounded-full"
								style={`background: conic-gradient(${programDonut.gradient})`}
							>
								<div
									class="absolute inset-3 flex flex-col items-center justify-center rounded-full bg-white"
								>
									<span class="font-mono text-lg font-bold text-slate-900"
										>{programDonut.total}</span
									>
									<span class="text-[10px] text-slate-400">theses</span>
								</div>
							</div>
							<div class="flex-1 space-y-1.5">
								{#each programDonut.segments as s}
									<div class="flex items-center justify-between text-sm">
										<div class="flex items-center gap-2 truncate">
											<span
												class="h-2.5 w-2.5 shrink-0 rounded-full"
												style={`background:${s.color}`}
											></span>
											<span class="truncate text-slate-600">{s.label}</span>
										</div>
										<span class="ml-2 shrink-0 font-medium text-slate-900">{s.pct}%</span>
									</div>
								{/each}
							</div>
						</Card.Content>
					</Card.Root>
				</div>

				<Card.Root class="border-slate-200 shadow-sm">
					<Card.Header class="pb-0">
						<Card.Title class="text-base font-semibold">Top keywords</Card.Title>
						<Card.Description>Usage frequency across the collection</Card.Description>
					</Card.Header>
					<Card.Content class="pt-4">
						{#if topKeywordsChart.length > 0}
							<div class="space-y-3">
								{#each topKeywordsChart as kw}
									<div
										class="grid grid-cols-[minmax(0,140px)_1fr_40px] items-center gap-3 text-sm sm:grid-cols-[180px_1fr_48px]"
									>
										<span class="truncate text-slate-600">{kw.keywordName}</span>
										<div class="relative h-2.5 w-full rounded-full bg-slate-100">
											<div
												class="absolute inset-y-0 left-0 rounded-full bg-indigo-500"
												style={`width:${(kw.usageCount / maxKeywordUsage) * 100}%`}
											></div>
										</div>
										<span class="text-right font-mono font-medium text-slate-900"
											>{kw.usageCount}</span
										>
									</div>
								{/each}
							</div>
						{:else}
							<p class="py-6 text-center text-sm text-slate-400">No keyword usage recorded yet.</p>
						{/if}
					</Card.Content>
				</Card.Root>

				<Card.Root class="border-slate-200 shadow-sm">
					<Card.Header class="flex flex-row items-center justify-between pb-0">
						<div>
							<Card.Title class="text-base font-semibold">Category performance</Card.Title>
							<Card.Description>Exact counts behind the share chart above</Card.Description>
						</div>
						{#if searchQuery}
							<Badge variant="outline" class="border-slate-200 bg-slate-50 text-xs text-slate-700">
								{filteredCategoryTable.length} match{filteredCategoryTable.length === 1 ? '' : 'es'}
							</Badge>
						{/if}
					</Card.Header>
					<Card.Content class="pt-3">
						{#if filteredCategoryTable.length > 0}
							<Table.Root>
								<Table.Header>
									<Table.Row>
										<Table.Head>Category</Table.Head>
										<Table.Head class="text-right">Theses</Table.Head>
										<Table.Head class="text-right">Share</Table.Head>
										<Table.Head class="text-right">Year span</Table.Head>
									</Table.Row>
								</Table.Header>
								<Table.Body>
									{#each filteredCategoryTable as cat}
										<Table.Row>
											<Table.Cell class="font-medium text-slate-800"
												>{cat.categoryName || 'Uncategorized'}</Table.Cell
											>
											<Table.Cell class="text-right font-mono text-slate-700"
												>{cat.thesisCount}</Table.Cell
											>
											<Table.Cell class="text-right text-slate-500">
												{Math.round((cat.thesisCount / getThesisStatistics.totalTheses) * 1000) /
													10}%
											</Table.Cell>
											<Table.Cell class="text-right text-slate-500">{cat.yearSpan}y</Table.Cell>
										</Table.Row>
									{/each}
								</Table.Body>
							</Table.Root>
						{:else}
							<p class="py-6 text-center text-sm text-slate-400">
								No categories match "{searchQuery}".
							</p>
						{/if}
					</Card.Content>
				</Card.Root>
			</Tabs.Content>

			<!-- ── Engine performance ───────────────────────────────────── -->
			<Tabs.Content value="engine" class="space-y-4 pt-4">
				<Card.Root class="border-slate-200 shadow-sm">
					<Card.Header class="flex flex-row items-center justify-between pb-0">
						<div>
							<Card.Title class="text-base font-semibold">Confidence trend</Card.Title>
							<Card.Description>Score of each engine run, with the running average</Card.Description
							>
						</div>
						<span
							class={`flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
								getEngineStatistics.latestConfidenceScore >= getConfidenceTrend.averageConfidence
									? 'bg-emerald-50 text-emerald-600'
									: 'bg-rose-50 text-rose-600'
							}`}
						>
							{#if getEngineStatistics.latestConfidenceScore >= getConfidenceTrend.averageConfidence}
								<TrendingUp class="h-3 w-3" />
							{:else}
								<TrendingDown class="h-3 w-3" />
							{/if}
							latest {getEngineStatistics.latestConfidenceScore}%
						</span>
					</Card.Header>
					<Card.Content class="pt-4">
						{#if confidenceValues.length > 0}
							<svg
								viewBox={`0 0 ${confidenceGeometry.width} ${confidenceGeometry.height}`}
								class="w-full"
							>
								<line
									x1="0"
									x2={confidenceGeometry.width}
									y1={avgConfidenceY}
									y2={avgConfidenceY}
									class="stroke-amber-400"
									stroke-width="1.5"
									stroke-dasharray="4 3"
								/>
								<text
									x={confidenceGeometry.width - 4}
									y={avgConfidenceY - 5}
									text-anchor="end"
									class="fill-amber-500 text-[10px]"
								>
									avg {getConfidenceTrend.averageConfidence}%
								</text>
								<defs>
									<linearGradient id="confFill" x1="0" y1="0" x2="0" y2="1">
										<stop offset="0%" stop-color="#0d9488" stop-opacity="0.25" />
										<stop offset="100%" stop-color="#0d9488" stop-opacity="0" />
									</linearGradient>
								</defs>
								<path d={confidenceGeometry.areaPath} fill="url(#confFill)" />
								<path
									d={confidenceGeometry.linePath}
									fill="none"
									stroke="#0d9488"
									stroke-width="2.5"
									stroke-linejoin="round"
								/>
								{#each confidenceGeometry.points as p, i}
									<circle
										cx={p.x}
										cy={p.y}
										r="3"
										fill="#0d9488"
										stroke="white"
										stroke-width="1.5"
									/>
									<text
										x={p.x}
										y={confidenceGeometry.height - 6}
										text-anchor="middle"
										class="fill-slate-400 text-[10px]"
									>
										{confidenceLabels[i]}
									</text>
								{/each}
							</svg>
						{:else}
							<p class="py-6 text-center text-sm text-slate-400">No confidence data yet.</p>
						{/if}
					</Card.Content>
				</Card.Root>

				<div class="grid grid-cols-1 gap-4 xl:grid-cols-2">
					<Card.Root class="border-slate-200 shadow-sm">
						<Card.Header class="pb-0">
							<Card.Title class="text-base font-semibold">Confidence vs. topics per run</Card.Title>
							<Card.Description>Last {recentOutputs.length} engine outputs</Card.Description>
						</Card.Header>
						<Card.Content class="pt-4">
							{#if recentOutputs.length > 0}
								<div class="flex h-36 items-end gap-3">
									{#each recentOutputs as output}
										<div class="flex flex-1 items-end justify-center gap-1">
											<div
												class="w-2.5 rounded-t-sm bg-amber-400"
												style={`height:${output.confidence_score}%`}
												title={`Confidence ${output.confidence_score}%`}
											></div>
											<div
												class="w-2.5 rounded-t-sm bg-indigo-400"
												style={`height:${(output.topics_out / maxTopicsOut) * 100}%`}
												title={`Topics ${output.topics_out}`}
											></div>
										</div>
									{/each}
								</div>
								<div class="mt-3 flex items-center gap-4 text-xs text-slate-500">
									<span class="flex items-center gap-1.5"
										><span class="h-2 w-2 rounded-full bg-amber-400"></span>Confidence %</span
									>
									<span class="flex items-center gap-1.5"
										><span class="h-2 w-2 rounded-full bg-indigo-400"></span>Topics out</span
									>
								</div>
							{:else}
								<p class="py-6 text-center text-sm text-slate-400">No engine runs yet.</p>
							{/if}
						</Card.Content>
					</Card.Root>

					<Card.Root class="border-slate-200 shadow-sm">
						<Card.Header class="pb-0">
							<Card.Title class="text-base font-semibold">Similarity cutoff range</Card.Title>
							<Card.Description
								>Compared against {getSimilarityStatistics.uniqueCompareAgainst.join(', ') ||
									'—'}</Card.Description
							>
						</Card.Header>
						<Card.Content class="pt-8 pb-4">
							<div class="relative h-1.5 w-full rounded-full bg-slate-100">
								{#each cutoffMarkers as m}
									<div
										class={`absolute top-1/2 h-3 w-3 -translate-y-1/2 -translate-x-1/2 rounded-full border-2 border-white shadow ${m.color}`}
										style={`left:${m.value}%`}
										title={`${m.label}: ${m.value}%`}
									></div>
								{/each}
							</div>
							<div class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
								{#each cutoffMarkers as m}
									<div class="text-center">
										<div class="mx-auto mb-1 h-2 w-2 rounded-full {m.color}"></div>
										<p class="font-mono text-sm font-semibold text-slate-800">{m.value}%</p>
										<p class="text-xs text-slate-400">{m.label}</p>
									</div>
								{/each}
							</div>
						</Card.Content>
					</Card.Root>
				</div>
			</Tabs.Content>

			<!-- ── Usage ────────────────────────────────────────────────── -->
			<Tabs.Content value="usage" class="space-y-4 pt-4">
				<div class="grid grid-cols-1 gap-4 xl:grid-cols-2">
					<Card.Root class="border-slate-200 shadow-sm">
						<Card.Header class="pb-0">
							<Card.Title class="text-base font-semibold">Recency</Card.Title>
							<Card.Description>Share of theses considered recent</Card.Description>
						</Card.Header>
						<Card.Content class="flex items-center gap-6 pt-4">
							<div
								class="relative h-36 w-36 shrink-0 rounded-full"
								style={`background: conic-gradient(${recencyDonut.gradient})`}
							>
								<div
									class="absolute inset-3 flex flex-col items-center justify-center rounded-full bg-white"
								>
									<span class="font-mono text-lg font-bold text-slate-900">
										{getRecencyStatistics?.percentageRecent || 0}%
									</span>
									<span class="text-[10px] text-slate-400">recent</span>
								</div>
							</div>
							<div class="flex-1 space-y-1.5">
								{#each recencyDonut.segments as s}
									<div class="flex items-center justify-between text-sm">
										<div class="flex items-center gap-2">
											<span class="h-2.5 w-2.5 rounded-full" style={`background:${s.color}`}></span>
											<span class="text-slate-600">{s.label}</span>
										</div>
										<span class="font-medium text-slate-900">{s.value}</span>
									</div>
								{/each}
							</div>
						</Card.Content>
					</Card.Root>

					<Card.Root class="border-slate-200 shadow-sm">
						<Card.Header class="pb-0">
							<Card.Title class="text-base font-semibold">Platform usage</Card.Title>
							<Card.Description>Requests and topic selections</Card.Description>
						</Card.Header>
						<Card.Content class="pt-4">
							<div class="grid grid-cols-2 gap-3">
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
							<Separator class="my-4" />
							<p class="mb-1.5 text-xs text-slate-500">Requests by category</p>
							<div class="flex flex-wrap gap-1.5">
								{#each dashboardStats?.charts?.categories?.slice(0, 8) || [] as cat}
									<Badge
										variant="outline"
										class="border-slate-200 bg-slate-50 text-xs text-slate-700"
									>
										{cat.category}: {cat.total}
									</Badge>
								{/each}
							</div>
						</Card.Content>
					</Card.Root>
				</div>
			</Tabs.Content>
		</Tabs.Root>
	</main>
</div>
