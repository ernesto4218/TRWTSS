<script lang="ts">
	import { Button } from '$lib/components/ui/button/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import {
		ArrowLeft,
		GraduationCap,
		Calendar,
		Users,
		BookOpen,
		FileText,
		Download,
		ExternalLink,
		Tag,
		Building2,
		Clock,
		AlertCircle,
		ChevronLeft
	} from '@lucide/svelte';
	import { goto } from '$app/navigation';

	// ── Types ──────────────────────────────────────────────────────────────
	type Keyword = {
		name: string;
	};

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
		keywords: Keyword[];
		active: boolean;
		createdAt: string;
		updatedAt: string;
		fileKey: string | null;
		fileName: string | null;
	};

	// ── Props ─────────────────────────────────────────────────────────────
	let { data } = $props();
	//@ts-ignore
	let thesis: Thesis | null = $state(data?.thesis || null);

	// ── Tab state ─────────────────────────────────────────────────────────
	type Tab = 'abstract' | 'introduction' | 'limitations';
	let activeTab = $state<Tab>('abstract');

	// ── Navigation ────────────────────────────────────────────────────────
	function goBack() {
		history.back();
	}

	function viewFullText() {
		if (thesis?.fileKey) {
			window.open(`/api/files/${thesis.fileKey}`, '_blank');
		}
	}

	function downloadPDF() {
		if (thesis?.fileKey) {
			window.open(`/api/files/${thesis.fileKey}/download`, '_blank');
		}
	}

	// ── Utils ─────────────────────────────────────────────────────────────
	function formatDate(dateStr: string) {
		return new Date(dateStr).toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'long',
			day: 'numeric'
		});
	}

	function formatDateTime(dateStr: string) {
		return new Date(dateStr).toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'long',
			day: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		});
	}
</script>

<svelte:head>
	<meta
		name="description"
		content={thesis?.abstract ? thesis.abstract.slice(0, 160) + '…' : 'View thesis details'}
	/>
</svelte:head>

<div class="min-h-screen bg-[#F0F5F2] text-slate-900">
	<!-- Header -->
	<header class="sticky top-0 z-20 border-b border-emerald-200/70 bg-white/80 backdrop-blur-sm">
		<div class="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
			<button
				onclick={goBack}
				class="flex items-center gap-1.5 text-sm text-slate-600 hover:text-emerald-700 transition-colors"
			>
				<ChevronLeft class="h-4 w-4" />
				<span class="hidden sm:inline">Back to Repository</span>
			</button>

			<div class="flex items-center gap-3">
				{#if thesis?.fileKey}
					<Button
						variant="outline"
						size="sm"
						class="gap-1.5 border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
						onclick={downloadPDF}
					>
						<Download class="h-3.5 w-3.5" />
						<span class="hidden sm:inline">Download</span>
					</Button>
					<Button
						size="sm"
						class="gap-1.5 bg-emerald-800 text-white hover:bg-emerald-700"
						onclick={viewFullText}
					>
						<ExternalLink class="h-3.5 w-3.5" />
						<span class="hidden sm:inline">View Full Text</span>
					</Button>
				{/if}
			</div>
		</div>
	</header>

	<!-- Content -->
	<main class="mx-auto max-w-5xl px-4 py-8 sm:px-6">
		{#if !thesis}
			<div class="flex flex-col items-center justify-center py-16 text-center">
				<AlertCircle class="h-12 w-12 text-slate-300" />
				<p class="mt-4 text-sm text-slate-500">Thesis not found</p>
				<Button variant="ghost" class="mt-2 text-emerald-700" onclick={goBack}>
					Back to Repository
				</Button>
			</div>
		{:else}
			<!-- Breadcrumb -->
			<nav class="mb-6 flex items-center gap-2 text-sm text-slate-500">
				<button onclick={goBack} class="hover:text-emerald-700 transition-colors">
					Repository
				</button>
				<span>/</span>
				<span class="text-slate-700">{thesis.category || 'Uncategorized'}</span>
				<span>/</span>
				<span class="text-slate-900 font-medium truncate">{thesis.title}</span>
			</nav>

			<article class="rounded-2xl border border-emerald-200/60 bg-white p-6 sm:p-8 lg:p-10">
				<!-- Status Badges -->
				<div class="mb-6 flex flex-wrap items-center gap-2">
					<Badge
						variant={thesis.active ? 'default' : 'secondary'}
						class={thesis.active
							? 'bg-emerald-100 text-emerald-800'
							: 'bg-slate-100 text-slate-600'}
					>
						{thesis.active ? 'Active' : 'Archived'}
					</Badge>
					{#if thesis.category}
						<Badge variant="outline" class="border-emerald-200 text-emerald-700">
							{thesis.category}
						</Badge>
					{/if}
					{#if thesis.program}
						<Badge variant="outline" class="border-slate-200 text-slate-600">
							{thesis.program}
						</Badge>
					{/if}
				</div>

				<!-- Title -->
				<h1
					class="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl"
				>
					{thesis.title}
				</h1>

				<!-- Meta Information -->
				<div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
					<div class="flex items-start gap-2.5">
						<Users class="mt-0.5 h-4 w-4 flex-shrink-0 text-slate-400" />
						<div>
							<p class="text-xs text-slate-500 font-medium uppercase tracking-wide">Authors</p>
							<p class="text-sm text-slate-900 mt-0.5">{thesis.authors}</p>
						</div>
					</div>

					<div class="flex items-start gap-2.5">
						<GraduationCap class="mt-0.5 h-4 w-4 flex-shrink-0 text-slate-400" />
						<div>
							<p class="text-xs text-slate-500 font-medium uppercase tracking-wide">Adviser</p>
							<p class="text-sm text-slate-900 mt-0.5">{thesis.adviser}</p>
						</div>
					</div>

					<div class="flex items-start gap-2.5">
						<Calendar class="mt-0.5 h-4 w-4 flex-shrink-0 text-slate-400" />
						<div>
							<p class="text-xs text-slate-500 font-medium uppercase tracking-wide">Year</p>
							<p class="text-sm text-slate-900 mt-0.5">{thesis.year}</p>
						</div>
					</div>

					<div class="flex items-start gap-2.5">
						<Building2 class="mt-0.5 h-4 w-4 flex-shrink-0 text-slate-400" />
						<div>
							<p class="text-xs text-slate-500 font-medium uppercase tracking-wide">Program</p>
							<p class="text-sm text-slate-900 mt-0.5">{thesis.program}</p>
						</div>
					</div>

					<div class="flex items-start gap-2.5">
						<Clock class="mt-0.5 h-4 w-4 flex-shrink-0 text-slate-400" />
						<div>
							<p class="text-xs text-slate-500 font-medium uppercase tracking-wide">Published</p>
							<p class="text-sm text-slate-900 mt-0.5">{formatDate(thesis.createdAt)}</p>
						</div>
					</div>

					<div class="flex items-start gap-2.5">
						<Clock class="mt-0.5 h-4 w-4 flex-shrink-0 text-slate-400" />
						<div>
							<p class="text-xs text-slate-500 font-medium uppercase tracking-wide">Last Updated</p>
							<p class="text-sm text-slate-900 mt-0.5">{formatDate(thesis.updatedAt)}</p>
						</div>
					</div>
				</div>

				<!-- File Info -->
				{#if thesis.fileName}
					<div
						class="mt-6 flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 p-3"
					>
						<FileText class="h-4 w-4 text-emerald-600" />
						<span class="text-sm text-emerald-800">
							Full text available: {thesis.fileName}
						</span>
						<Button
							variant="ghost"
							size="sm"
							class="ml-auto text-emerald-700 hover:bg-emerald-100"
							onclick={viewFullText}
						>
							View
						</Button>
					</div>
				{/if}

				<!-- Keywords -->
				{#if thesis.keywords?.length}
					<div class="mt-6">
						<h3 class="flex items-center gap-2 text-sm font-medium text-slate-700 mb-3">
							<Tag class="h-4 w-4" />
							Keywords
						</h3>
						<div class="flex flex-wrap gap-2">
							{#each thesis.keywords as keyword}
								<span
									class="inline-flex items-center px-3 py-1 rounded-full bg-slate-100 text-sm text-slate-700 hover:bg-slate-200 transition-colors cursor-default"
								>
									{keyword.name}
								</span>
							{/each}
						</div>
					</div>
				{/if}

				<!-- Tabs Navigation -->
				<div class="mt-8 border-b border-slate-200">
					<!-- svelte-ignore a11y_no_noninteractive_element_to_interactive_role -->
					<nav class="flex gap-6" role="tablist">
						<button
							role="tab"
							aria-selected={activeTab === 'abstract'}
							class="pb-3 text-sm font-medium transition-colors relative {activeTab === 'abstract'
								? 'text-emerald-700'
								: 'text-slate-500 hover:text-slate-700'}"
							onclick={() => (activeTab = 'abstract')}
						>
							Abstract
							{#if activeTab === 'abstract'}
								<span class="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600"></span>
							{/if}
						</button>
						<button
							role="tab"
							aria-selected={activeTab === 'introduction'}
							class="pb-3 text-sm font-medium transition-colors relative {activeTab ===
							'introduction'
								? 'text-emerald-700'
								: 'text-slate-500 hover:text-slate-700'}"
							onclick={() => (activeTab = 'introduction')}
						>
							Introduction
							{#if activeTab === 'introduction'}
								<span class="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600"></span>
							{/if}
						</button>
						<button
							role="tab"
							aria-selected={activeTab === 'limitations'}
							class="pb-3 text-sm font-medium transition-colors relative {activeTab ===
							'limitations'
								? 'text-emerald-700'
								: 'text-slate-500 hover:text-slate-700'}"
							onclick={() => (activeTab = 'limitations')}
						>
							Limitations & Gaps
							{#if activeTab === 'limitations'}
								<span class="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600"></span>
							{/if}
						</button>
					</nav>
				</div>

				<!-- Tab Content -->
				<div class="mt-6" role="tabpanel">
					{#if activeTab === 'abstract'}
						<div class="prose prose-slate max-w-none">
							<h2 class="font-display text-xl font-semibold text-slate-900 mb-4">Abstract</h2>
							<div class="text-slate-700 leading-relaxed whitespace-pre-line">
								{thesis.abstract || 'No abstract available.'}
							</div>
						</div>
					{:else if activeTab === 'introduction'}
						<div class="prose prose-slate max-w-none">
							<h2 class="font-display text-xl font-semibold text-slate-900 mb-4">Introduction</h2>
							<div class="text-slate-700 leading-relaxed whitespace-pre-line">
								{thesis.introduction || 'No introduction available.'}
							</div>
						</div>
					{:else if activeTab === 'limitations'}
						<div class="prose prose-slate max-w-none">
							<h2 class="font-display text-xl font-semibold text-slate-900 mb-4">
								Limitations & Research Gaps
							</h2>
							<div class="text-slate-700 leading-relaxed whitespace-pre-line">
								{thesis.limitations || 'No limitations documented.'}
							</div>
						</div>
					{/if}
				</div>

				<!-- Footer -->
				<div
					class="mt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-slate-200 pt-6"
				>
					<div class="text-xs text-slate-500">
						Created on {formatDateTime(thesis.createdAt)}
						{#if thesis.updatedAt !== thesis.createdAt}
							· Updated on {formatDateTime(thesis.updatedAt)}
						{/if}
					</div>
					<div class="flex gap-2">
						<Button variant="outline" size="sm" class="border-slate-200" onclick={goBack}>
							<ChevronLeft class="h-3.5 w-3.5 mr-1" />
							Back
						</Button>
						{#if thesis.fileKey}
							<Button
								size="sm"
								class="bg-emerald-800 text-white hover:bg-emerald-700"
								onclick={viewFullText}
							>
								<BookOpen class="h-3.5 w-3.5 mr-1" />
								Read Full Text
							</Button>
						{/if}
					</div>
				</div>
			</article>
		{/if}
	</main>

	<!-- Footer -->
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
	.prose {
		line-height: 1.75;
	}
</style>
