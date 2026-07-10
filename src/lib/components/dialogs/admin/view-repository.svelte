<script lang="ts">
	import * as Dialog from '$lib/components/ui/dialog/index.js';
	import { Button } from '$lib/components/ui/button';
	import { Badge } from '$lib/components/ui/badge';
	import { FileText, Eye, Users, Hash } from '@lucide/svelte';
	import { toast } from 'svelte-sonner';
	import { programs } from '$lib/constants';

	// --- Props ---
	type Thesis = {
		id: string;
		title: string;
		program: string;
		authors: string;
		adviser: string;
		categoryId: string;
		year: number | string;
		abstract: string;
		limitations: string;
		introduction: string;
		keywords: string[] | { id: string; name: string }[];
		fileKey?: string;
		fileName?: string;
	};

	let {
		thesis,
		open = $bindable(false)
	}: {
		thesis: Thesis;
		open?: boolean;
	} = $props();

	// --- Local state ---
	let categories = $state<{ value: string; label: string }[]>([]);
	let availableKeywords = $state<{ id: string; name: string }[]>([]);

	// --- Derived helpers ---
	const categoryLabel = $derived(
		categories.find((c) => c.value === thesis.categoryId)?.label ?? 'Loading category...'
	);

	const programLabel = $derived(
		programs.find((p) => p.id === thesis.program)?.label ?? thesis.program
	);

	function getKeywordName(k: any) {
		// Handle both expanded object or string ID
		if (typeof k === 'object' && k.name) return k.name;
		const id = typeof k === 'string' ? k : k.id;
		const found = availableKeywords.find((kw) => kw.id === id);
		return found ? found.name : id;
	}

	// --- Metadata ---
	// We still fetch metadata to resolve category and keyword IDs into human-readable names.
	async function fetchMetadata() {
		try {
			const res = await fetch('/api/admin/get-metadata', { method: 'GET' });
			const result = await res.json();

			if (!res.ok) {
				toast.error('Failed to load metadata.');
				return;
			}

			//@ts-ignore
			categories = result.categories.map((c: { id: string; name: string }) => ({
				value: c.id,
				label: c.name
			}));
			//@ts-ignore
			availableKeywords = result.keywords;
		} catch {
			toast.error('Could not reach the server to load metadata.');
		}
	}

	$effect(() => {
		if (open && categories.length === 0) {
			fetchMetadata();
		}
	});

	// --- Styling constants ---
	const sectionTitleClasses = 'text-[12px] font-semibold tracking-wide text-stone-400 uppercase';
	const labelClasses = 'text-[12px] font-medium text-stone-500 mb-1 block';
	const valueClasses = 'text-[14px] text-stone-900 leading-relaxed';
	const textBlockClasses =
		'text-[14px] text-stone-700 leading-relaxed whitespace-pre-wrap rounded-lg border border-stone-100 bg-stone-50/50 p-4';
</script>

<Dialog.Root bind:open>
	<Dialog.Content class="flex max-h-[85vh] w-full min-w-xl flex-col gap-0 overflow-hidden p-0">
		<Dialog.Header class="flex-shrink-0 border-b border-stone-100 px-5 py-4 text-left">
			<div class="flex items-center gap-3">
				<div class="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500 shadow-sm">
					<Eye class="h-4 w-4 text-emerald-50" />
				</div>
				<div>
					<Dialog.Title class="text-base font-semibold tracking-tight text-stone-900">
						View Thesis Details
					</Dialog.Title>
					<Dialog.Description class="text-[13px] text-stone-500">
						Read-only view of the thesis record
					</Dialog.Description>
				</div>
			</div>
		</Dialog.Header>

		<div class="flex flex-1 flex-col overflow-hidden">
			<div class="flex-1 space-y-8 overflow-y-auto px-5 py-6">
				<div class="space-y-4">
					<h2 class={sectionTitleClasses}>Identity</h2>

					<div>
						<span class={labelClasses}>Thesis title</span>
						<p class="text-[16px] font-medium text-stone-900">{thesis.title}</p>
					</div>

					<div class="grid grid-cols-3 gap-4">
						<div>
							<span class={labelClasses}>Program</span>
							<Badge
								variant="outline"
								class="text-[13px] font-medium text-stone-700 border-stone-200 bg-white"
							>
								{programLabel}
							</Badge>
						</div>
						<div>
							<span class={labelClasses}>Category</span>
							<p class={valueClasses}>{categoryLabel}</p>
						</div>
						<div>
							<span class={labelClasses}>Year</span>
							<p class={valueClasses}>{thesis.year}</p>
						</div>
					</div>
				</div>

				<div class="space-y-4">
					<h2 class={`flex items-center gap-1.5 ${sectionTitleClasses}`}>
						<Users class="h-3.5 w-3.5" />
						People
					</h2>

					<div class="grid grid-cols-2 gap-4">
						<div>
							<span class={labelClasses}>Authors</span>
							<p class={valueClasses}>{thesis.authors}</p>
						</div>
						<div>
							<span class={labelClasses}>Adviser</span>
							<p class={valueClasses}>{thesis.adviser}</p>
						</div>
					</div>
				</div>

				<div class="space-y-6">
					<h2 class={sectionTitleClasses}>Content</h2>

					<div>
						<span class={labelClasses}>Introduction</span>
						<div class={textBlockClasses}>
							{thesis.introduction || 'No introduction provided.'}
						</div>
					</div>

					<div>
						<span class={labelClasses}>Abstract</span>
						<div class={textBlockClasses}>
							{thesis.abstract || 'No abstract provided.'}
						</div>
					</div>

					<div>
						<span class={labelClasses}>Limitations</span>
						<div class={textBlockClasses}>
							{thesis.limitations || 'No limitations provided.'}
						</div>
					</div>

					<div class="space-y-2">
						<span class={`flex items-center gap-1 ${labelClasses}`}>
							<Hash class="h-3 w-3" />
							Keywords
						</span>

						{#if thesis.keywords && thesis.keywords.length > 0}
							<div class="flex w-full flex-wrap gap-1.5 pb-1">
								{#each thesis.keywords as kw}
									<Badge variant="secondary" class="text-[13px] text-stone-600 bg-stone-100">
										{getKeywordName(kw)}
									</Badge>
								{/each}
							</div>
						{:else}
							<p class="text-[13px] text-stone-500 italic">No keywords assigned.</p>
						{/if}
					</div>
				</div>

				<div class="space-y-3">
					<h2 class={sectionTitleClasses}>Document</h2>

					{#if thesis.fileName}
						<div
							class="flex items-center gap-3 rounded-lg border border-stone-200 bg-white p-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
						>
							<div
								class="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-stone-100"
							>
								<FileText class="h-5 w-5 text-stone-500" />
							</div>
							<div class="flex flex-col min-w-0">
								<span class="truncate text-[14px] font-medium text-stone-900"
									>{thesis.fileName}</span
								>
								<span class="text-[12px] text-stone-500">Document attached</span>
							</div>
						</div>
					{:else}
						<div
							class="flex h-16 w-full items-center justify-center rounded-lg border border-dashed border-stone-200 bg-stone-50 text-[13px] text-stone-500"
						>
							No document file attached to this record.
						</div>
					{/if}
				</div>
			</div>

			<div
				class="flex flex-shrink-0 justify-end border-t border-stone-100 bg-stone-50/60 px-5 py-3"
			>
				<Button
					type="button"
					variant="outline"
					class="h-9 px-6 text-[14px] bg-white text-stone-700"
					onclick={() => (open = false)}
				>
					Close
				</Button>
			</div>
		</div>
	</Dialog.Content>
</Dialog.Root>
