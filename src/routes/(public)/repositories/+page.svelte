<script lang="ts">
	import { Button } from '$lib/components/ui/button/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import {
		Search,
		Filter,
		ChevronDown,
		ChevronUp,
		BookOpen,
		GraduationCap,
		Calendar,
		Users,
		Layers,
		FileText,
		Sparkles,
		RefreshCw,
		AlertCircle,
		ArrowRight
	} from '@lucide/svelte';
	import { onMount } from 'svelte';

	// ── Types ──────────────────────────────────────────────────────────────
	type Thesis = {
		id: string;
		title: string;
		authors: string;
		adviser: string;
		year: number;
		abstract: string;
		introduction: string;
		limitations: string;
		program: string;
		category: string;
		categoryId: string;
		keywords: { name: string }[];
		active: boolean;
		createdAt: string;
		updatedAt: string;
		fileKey: string | null;
		fileName: string | null;
	};

	// ── Props from +page.server.ts ──────────────────────────────────────
	let { data } = $props();

	// ── State ───────────────────────────────────────────────────────────
	//@ts-ignore
	let theses: Thesis[] = $derived(data?.thesis || []);
	let loading = $state(false);
	let error = $state('');
	let searchQuery = $state('');
	let selectedCategory = $state('');
	let selectedProgram = $state('');
	let selectedYear = $state('');
	let sortBy = $state<'recent' | 'oldest' | 'title'>('recent');
	let showFilters = $state(false);
	let currentPage = $state(1);

	// ── Filter options ──────────────────────────────────────────────────
	let categories: string[] = $state([]);
	let programs: string[] = $state([]);
	let years: string[] = $state([]);

	const ITEMS_PER_PAGE = 12;

	// Initialize filter options
	$effect(() => {
		const catSet = new Set<string>();
		const progSet = new Set<string>();
		const yearSet = new Set<string>();

		theses.forEach((t) => {
			if (t.category) catSet.add(t.category);
			if (t.program) progSet.add(t.program);
			if (t.year) yearSet.add(String(t.year));
		});

		categories = Array.from(catSet).sort();
		programs = Array.from(progSet).sort();
		years = Array.from(yearSet).sort((a, b) => Number(b) - Number(a));
	});

	// ── Filtered theses ─────────────────────────────────────────────────
	let filteredTheses = $derived.by(() => {
		let result = theses;

		// Search
		if (searchQuery.trim()) {
			const q = searchQuery.trim().toLowerCase();
			result = result.filter(
				(t) =>
					t.title.toLowerCase().includes(q) ||
					t.authors.toLowerCase().includes(q) ||
					t.abstract.toLowerCase().includes(q) ||
					t.keywords?.some((k) => k.name.toLowerCase().includes(q)) ||
					t.program.toLowerCase().includes(q)
			);
		}

		// Filters
		if (selectedCategory) result = result.filter((t) => t.category === selectedCategory);
		if (selectedProgram) result = result.filter((t) => t.program === selectedProgram);
		if (selectedYear) result = result.filter((t) => String(t.year) === selectedYear);

		// Sort
		result = [...result];
		if (sortBy === 'recent') {
			result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
		} else if (sortBy === 'oldest') {
			result.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
		} else if (sortBy === 'title') {
			result.sort((a, b) => a.title.localeCompare(b.title));
		}

		return result;
	});

	// ── Pagination ──────────────────────────────────────────────────────
	let totalPages = $derived(Math.ceil(filteredTheses.length / ITEMS_PER_PAGE) || 1);

	let paginatedTheses = $derived(
		filteredTheses.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)
	);

	// Reset page when filters change
	$effect(() => {
		// Track filter changes
		searchQuery;
		selectedCategory;
		selectedProgram;
		selectedYear;
		sortBy;

		currentPage = 1;
	});

	// Adjust page if current page exceeds total pages
	$effect(() => {
		if (currentPage > totalPages) {
			currentPage = totalPages;
		}
	});

	// ── Handlers ────────────────────────────────────────────────────────
	function handleSearchInput(event: Event) {
		const target = event.target as HTMLInputElement;
		searchQuery = target.value;
	}

	function handleSortChange(event: Event) {
		const target = event.target as HTMLSelectElement;
		sortBy = target.value as 'recent' | 'oldest' | 'title';
	}

	function handleCategoryChange(event: Event) {
		const target = event.target as HTMLSelectElement;
		selectedCategory = target.value;
	}

	function handleProgramChange(event: Event) {
		const target = event.target as HTMLSelectElement;
		selectedProgram = target.value;
	}

	function handleYearChange(event: Event) {
		const target = event.target as HTMLSelectElement;
		selectedYear = target.value;
	}

	function toggleFilters() {
		showFilters = !showFilters;
	}

	function nextPage() {
		if (currentPage < totalPages) {
			currentPage++;
		}
	}

	function prevPage() {
		if (currentPage > 1) {
			currentPage--;
		}
	}

	function resetFilters() {
		searchQuery = '';
		selectedCategory = '';
		selectedProgram = '';
		selectedYear = '';
		sortBy = 'recent';
		showFilters = false;
	}

	// ── Utils ───────────────────────────────────────────────────────────
	function truncateText(text: string, max: number) {
		return text.length > max ? text.slice(0, max) + '…' : text;
	}

	function formatDate(dateStr: string) {
		return new Date(dateStr).toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric'
		});
	}
</script>

<svelte:head>
	<title>Public Thesis Repository · Topic Suggestion System</title>
	<meta
		name="description"
		content="Browse the complete collection of indexed theses, filter by category, program, year, and discover research gaps."
	/>
</svelte:head>

<!-- ─── MAIN LAYOUT ────────────────────────────────────────────────────── -->
<div class="min-h-screen bg-[#F0F5F2] text-slate-900">
	<!-- ─── Header ────────────────────────────────────────────────────────── -->
	<header class="sticky top-0 z-20 border-b border-emerald-200/70 bg-white/80 backdrop-blur-sm">
		<div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
			<div class="flex items-center gap-2.5">
				<div class="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-800 text-white">
					<GraduationCap class="h-4.5 w-4.5" />
				</div>
				<div>
					<p class="font-display text-sm font-semibold tracking-tight text-slate-900">
						Thesis Repository
					</p>
					<p class="text-[10px] tracking-wide text-emerald-700 uppercase">Public collection</p>
				</div>
			</div>
			<div class="flex items-center gap-3">
				<Button href="/auth" variant="ghost" class="text-sm text-slate-600 hover:text-slate-900">
					Sign in
				</Button>
				<Button href="/auth" class="gap-1.5 bg-emerald-800 text-sm text-white hover:bg-emerald-700">
					Get started
					<Sparkles class="h-3.5 w-3.5" />
				</Button>
			</div>
		</div>
	</header>

	<!-- ─── HERO BANNER ──────────────────────────────────────────────────── -->
	<section class="border-b border-emerald-200/60 bg-gradient-to-br from-emerald-50 to-white py-10">
		<div class="mx-auto max-w-7xl px-4 sm:px-6">
			<div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
				<div>
					<h1 class="font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
						Public Thesis Repository
					</h1>
					<p class="mt-1 text-sm text-slate-600">
						Explore <span class="font-medium text-emerald-700"
							>{theses.length.toLocaleString()}</span
						> indexed theses across programs and categories.
					</p>
				</div>
				<div class="flex items-center gap-2 text-xs text-slate-500">
					<RefreshCw class="h-4 w-4" />
					<span>Updated {new Date().toLocaleDateString()}</span>
				</div>
			</div>
		</div>
	</section>

	<!-- ─── FILTERS BAR ──────────────────────────────────────────────────── -->
	<section
		class="sticky top-[61px] z-10 border-b border-emerald-200/50 bg-white/80 backdrop-blur-sm py-3"
	>
		<div class="mx-auto max-w-7xl px-4 sm:px-6">
			<div class="flex flex-wrap items-center gap-3">
				<!-- Search -->
				<div class="relative flex-1 min-w-[180px]">
					<Search class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
					<Input
						value={searchQuery}
						oninput={handleSearchInput}
						placeholder="Search titles, authors, keywords…"
						class="h-9 w-full border-slate-200 bg-white pl-9 pr-3 text-sm placeholder:text-slate-400 focus:border-emerald-500 focus:ring-emerald-500"
					/>
				</div>

				<!-- Filter toggles -->
				<Button
					variant="outline"
					size="sm"
					class="gap-1.5 border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
					onclick={toggleFilters}
				>
					<Filter class="h-3.5 w-3.5" />
					Filters
					{#if showFilters}
						<ChevronUp class="h-3.5 w-3.5" />
					{:else}
						<ChevronDown class="h-3.5 w-3.5" />
					{/if}
				</Button>

				<!-- Sort -->
				<div class="flex items-center gap-2 text-sm">
					<span class="text-slate-500 hidden sm:inline">Sort:</span>
					<select
						value={sortBy}
						onchange={handleSortChange}
						class="h-9 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-sm text-slate-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
					>
						<option value="recent">Most recent</option>
						<option value="oldest">Oldest first</option>
						<option value="title">Alphabetical</option>
					</select>
				</div>

				<!-- Result count -->
				<span class="ml-auto text-xs text-slate-500">
					{filteredTheses.length} result{filteredTheses.length !== 1 ? 's' : ''}
				</span>
			</div>

			<!-- Expanded filters -->
			{#if showFilters}
				<div class="mt-3 flex flex-wrap items-center gap-3 border-t border-emerald-100 pt-3">
					<div class="flex items-center gap-2 text-sm">
						<span class="text-slate-500">Category:</span>
						<select
							value={selectedCategory}
							onchange={handleCategoryChange}
							class="h-8 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-sm text-slate-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
						>
							<option value="">All categories</option>
							{#each categories as cat}
								<option value={cat}>{cat}</option>
							{/each}
						</select>
					</div>
					<div class="flex items-center gap-2 text-sm">
						<span class="text-slate-500">Program:</span>
						<select
							value={selectedProgram}
							onchange={handleProgramChange}
							class="h-8 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-sm text-slate-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
						>
							<option value="">All programs</option>
							{#each programs as prog}
								<option value={prog}>{prog}</option>
							{/each}
						</select>
					</div>
					<div class="flex items-center gap-2 text-sm">
						<span class="text-slate-500">Year:</span>
						<select
							value={selectedYear}
							onchange={handleYearChange}
							class="h-8 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-sm text-slate-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
						>
							<option value="">All years</option>
							{#each years as y}
								<option value={y}>{y}</option>
							{/each}
						</select>
					</div>
					<Button
						variant="ghost"
						size="sm"
						class="text-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
						onclick={resetFilters}
					>
						Reset filters
					</Button>
				</div>
			{/if}
		</div>
	</section>

	<!-- ─── THESIS GRID ──────────────────────────────────────────────────── -->
	<section class="mx-auto max-w-7xl px-4 py-8 sm:px-6">
		{#if theses.length === 0}
			<div class="flex flex-col items-center justify-center py-16 text-center">
				<BookOpen class="h-12 w-12 text-slate-300" />
				<p class="mt-4 text-sm text-slate-500">No theses found in the repository.</p>
			</div>
		{:else if filteredTheses.length === 0}
			<div class="flex flex-col items-center justify-center py-16 text-center">
				<BookOpen class="h-12 w-12 text-slate-300" />
				<p class="mt-4 text-sm text-slate-500">No theses match your filters.</p>
				<Button variant="ghost" class="mt-2 text-emerald-700" onclick={resetFilters}>
					Clear filters
				</Button>
			</div>
		{:else}
			<!-- Grid -->
			<div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
				{#each paginatedTheses as thesis (thesis.id)}
					<div
						class="group flex flex-col rounded-xl border border-emerald-200/60 bg-white p-5 transition-all hover:shadow-lg hover:border-emerald-300"
					>
						<!-- Badge: active / archived -->
						<div class="mb-3 flex items-center justify-between">
							<Badge
								variant={thesis.active ? 'default' : 'secondary'}
								class={thesis.active
									? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
									: 'bg-slate-100 text-slate-600'}
							>
								{thesis.active ? 'Active' : 'Archived'}
							</Badge>
							<span class="text-xs text-slate-400">{thesis.year}</span>
						</div>

						<!-- Title -->
						<h3
							class="font-display line-clamp-2 text-base font-semibold leading-snug text-slate-900 group-hover:text-emerald-800"
						>
							{thesis.title}
						</h3>

						<!-- Authors -->
						<div class="mt-2 flex items-start gap-1.5 text-sm text-slate-600">
							<Users class="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-slate-400" />
							<span class="line-clamp-2">{thesis.authors}</span>
						</div>

						<!-- Adviser -->
						<div class="mt-1 flex items-start gap-1.5 text-sm text-slate-600">
							<GraduationCap class="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-slate-400" />
							<span class="line-clamp-1">{thesis.adviser}</span>
						</div>

						<!-- Category & Program pills -->
						<div class="mt-3 flex flex-wrap gap-1.5">
							{#if thesis.category}
								<Badge variant="outline" class="border-emerald-200 text-emerald-700 text-[10px]">
									{thesis.category}
								</Badge>
							{/if}
							{#if thesis.program}
								<Badge variant="outline" class="border-slate-200 text-slate-600 text-[10px]">
									{thesis.program}
								</Badge>
							{/if}
						</div>

						<!-- Abstract snippet -->
						<p class="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-500">
							{thesis.abstract}
						</p>

						<!-- Keywords -->
						{#if thesis.keywords?.length}
							<div class="mt-3 flex flex-wrap gap-1">
								{#each thesis.keywords.slice(0, 3) as kw}
									<span class="text-[10px] text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
										{kw.name}
									</span>
								{/each}
								{#if thesis.keywords.length > 3}
									<span class="text-[10px] text-slate-400">+{thesis.keywords.length - 3}</span>
								{/if}
							</div>
						{/if}

						<!-- Footer: date + detail link -->
						<div
							class="mt-4 flex items-center justify-between border-t border-emerald-100 pt-3 text-xs text-slate-400"
						>
							<span>{formatDate(thesis.createdAt)}</span>
							<a
								href={`/thesis/${thesis.id}`}
								class="flex items-center gap-1 text-emerald-700 hover:text-emerald-800 transition-colors"
							>
								<span>View</span>
								<ArrowRight class="h-3 w-3" />
							</a>
						</div>
					</div>
				{/each}
			</div>

			<!-- ─── PAGINATION ──────────────────────────────────────────────────── -->
			{#if totalPages > 1}
				<div class="mt-10 flex items-center justify-center gap-2">
					<Button
						variant="outline"
						size="sm"
						class="border-slate-200"
						disabled={currentPage === 1}
						onclick={prevPage}
					>
						Previous
					</Button>
					<span class="text-sm text-slate-600">
						Page {currentPage} of {totalPages}
					</span>
					<Button
						variant="outline"
						size="sm"
						class="border-slate-200"
						disabled={currentPage === totalPages}
						onclick={nextPage}
					>
						Next
					</Button>
				</div>
			{/if}
		{/if}
	</section>

	<!-- ─── FOOTER ─────────────────────────────────────────────────────────── -->
	<footer class="border-t border-emerald-200/60 bg-white/80 mt-8">
		<div
			class="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 sm:flex-row sm:px-6"
		>
			<div class="flex items-center gap-2 text-sm text-slate-500">
				<GraduationCap class="h-4 w-4 text-emerald-600" />
				Thesis Repository &amp; Topic Suggestion System
			</div>
			<p class="text-xs text-slate-400">© {new Date().getFullYear()} All rights reserved.</p>
		</div>
	</footer>
</div>

<style>
	.font-display {
		font-family: 'Fraunces', ui-serif, Georgia, serif;
	}
	.line-clamp-2 {
		display: -webkit-box;
		-webkit-line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	.line-clamp-3 {
		display: -webkit-box;
		-webkit-line-clamp: 3;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	.line-clamp-1 {
		display: -webkit-box;
		-webkit-line-clamp: 1;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
</style>
