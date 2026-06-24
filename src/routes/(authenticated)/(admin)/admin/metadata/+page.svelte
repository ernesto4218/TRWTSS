<script lang="ts">
	import { Input } from '$lib/components/ui/input';
	import { Button } from '$lib/components/ui/button';
	import { FolderTree, Hash, Search, PlusIcon, Trash2, Edit2, AlertCircle } from '@lucide/svelte';
	import { toast } from 'svelte-sonner';

	let { data } = $props();

	// Svelte 5 State Management
	let searchQuery = $state('');
	let newCategoryName = $state('');
	let newKeywordName = $state('');

	let categories = $state(data.categories || []);
	let keywords = $state(data.keywords || []);

	// Reactive Filters using Svelte 5 $derived
	const filteredCategories = $derived(
		categories.filter((c: any) => c.name.toLowerCase().includes(searchQuery.toLowerCase()))
	);

	const filteredKeywords = $derived(
		keywords.filter((k: any) => k.name.toLowerCase().includes(searchQuery.toLowerCase()))
	);

	const totalTags = $derived(categories.length + keywords.length);

	// Consistent UI Classes
	const inputClasses =
		'h-9 px-3 text-[13px] rounded-lg border-stone-200 bg-white/50 shadow-[0_1px_2px_rgba(0,0,0,0.04)] placeholder:text-stone-400 focus-visible:ring-[3px] focus-visible:ring-stone-900/8 focus-visible:border-stone-400 transition-all';

	// Handlers (Updating local UI state - needs Form Actions to persist to DB)
	async function handleAddCategory(e: Event) {
		e.preventDefault();
		if (!newCategoryName.trim()) return;

		try {
			const res = await fetch('/api/admin/post-category', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ newCategoryName: newCategoryName })
			});

			const result = await res.json();

			if (!res.ok) {
				//@ts-ignore
				if (result.errors) {
					toast.error('Please fix the highlighted fields.');
				} else {
					toast.error('Something went wrong. Please try again.');
				}
				return;
			}

			categories = [
				...categories,
				{
					//@ts-ignore
					id: result.category.id,
					//@ts-ignore
					name: result.category.name
				}
			];

			toast.success(`Category "${newCategoryName}" added successfully.`);
		} catch (err) {
			toast.error('Network error. Could not connect to the server.');
			console.error('Failed to add keyword:', err);
		}
	}

	async function handleAddKeyword(e: Event) {
		e.preventDefault();
		if (!newKeywordName.trim()) return;

		try {
			const res = await fetch('/api/admin/post-keyword', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ newKeywordName: newKeywordName })
			});

			const result = await res.json();

			if (!res.ok) {
				//@ts-ignore
				if (result.errors) {
					toast.error('Please fix the highlighted fields.');
				} else {
					toast.error('Something went wrong. Please try again.');
				}
				return;
			}

			keywords = [
				...keywords,
				{
					//@ts-ignore
					id: result.keyword.id,
					//@ts-ignore
					name: result.keyword.name
				}
			];

			toast.success(`Keyword "${newKeywordName}" added successfully.`);
		} catch (err) {
			toast.error('Network error. Could not connect to the server.');
			console.error('Failed to add keyword:', err);
		}
	}

	async function deleteCategory(id: string) {
		try {
			const res = await fetch('/api/admin/delete-category', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ id: id })
			});

			const result = await res.json();

			if (!res.ok) {
				//@ts-ignore
				if (result.errors) {
					toast.error('Please fix the highlighted fields.');
				} else {
					toast.error('Something went wrong. Please try again.');
				}
				return;
			}

			categories = categories.filter((c: any) => c.id !== id);
			toast.info('Keyword removed.');
		} catch (err) {
			toast.error('Network error. Could not connect to the server.');
			console.error('Failed to add keyword:', err);
		}
	}

	async function deleteKeyword(id: string) {
		try {
			const res = await fetch('/api/admin/delete-keyword', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ id: id })
			});

			const result = await res.json();

			if (!res.ok) {
				//@ts-ignore
				if (result.errors) {
					toast.error('Please fix the highlighted fields.');
				} else {
					toast.error('Something went wrong. Please try again.');
				}
				return;
			}

			keywords = keywords.filter((k: any) => k.id !== id);
			toast.info('Keyword removed.');
		} catch (err) {
			toast.error('Network error. Could not connect to the server.');
			console.error('Failed to add keyword:', err);
		}
	}
</script>

<div
	class="min-h-screen bg-stone-50 rounded-tl-[2rem] p-6 md:p-8 lg:p-12 font-sans relative overflow-hidden"
>
	<!-- Faint dot-grid texture -->
	<div
		class="absolute inset-0 opacity-[0.025] pointer-events-none"
		style="background-image: radial-gradient(circle, #064e3b 1px, transparent 1px); background-size: 24px 24px;"
	></div>

	<div class="mx-auto space-y-8 relative z-10">
		<!-- Header -->
		<header class="flex flex-col gap-5">
			<div class="flex items-center gap-4 w-full">
				<div
					class="flex items-center justify-center h-14 w-14 rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-700 shadow-lg shadow-emerald-900/20 ring-1 ring-emerald-900/10"
				>
					<Hash class="h-6.5 w-6.5 text-emerald-50" strokeWidth={1.75} />
				</div>
				<div>
					<div class="flex items-center gap-2.5">
						<h1 class="text-3xl md:text-4xl font-extrabold tracking-tight text-stone-900">
							Metadata Management
						</h1>
						<span
							class="hidden sm:inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700 ring-1 ring-emerald-600/15"
						>
							{totalTags} tags
						</span>
					</div>
					<p class="mt-1.5 text-sm md:text-base text-stone-500 font-medium">
						Control the categories and keywords that power the topic suggestion engine.
					</p>
				</div>
			</div>

			<div class="relative w-xl">
				<Search class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
				<Input
					bind:value={searchQuery}
					placeholder="Search metadata..."
					class="h-10 w-full rounded-xl border-stone-200 bg-white pl-9 text-[13px] focus-visible:border-emerald-400 focus-visible:ring-emerald-600"
				/>
			</div>
		</header>

		<div class="flex flex-row items-stretch gap-5 w-full">
			<!-- Categories: neutral panel -->
			<section
				class="group/card w-full max-w-xl min-w-0 flex flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_4px_20px_-8px_rgba(0,0,0,0.06)] transition-shadow duration-300 hover:shadow-[0_8px_28px_-10px_rgba(0,0,0,0.1)]"
			>
				<div
					class="flex items-center justify-between border-b border-stone-100 bg-stone-50/60 px-5 py-4"
				>
					<div class="flex items-center gap-3">
						<div
							class="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-900 text-white shadow-sm"
						>
							<FolderTree class="h-4 w-4" strokeWidth={1.75} />
						</div>
						<div>
							<h2 class="text-[14px] font-bold text-stone-900 tracking-tight">Categories</h2>
							<p class="text-[12px] text-stone-500">Academic programs &amp; tracks</p>
						</div>
					</div>
					<span
						class="rounded-full bg-stone-100 px-2.5 py-0.5 text-[12px] font-semibold text-stone-600"
					>
						{categories.length} total
					</span>
				</div>

				<div class=" flex-1 overflow-y-auto" style="max-height: 20rem;">
					{#if filteredCategories.length === 0}
						<div class="flex flex-col my-5 h-48 items-center justify-center text-stone-400">
							<AlertCircle class="mb-2 h-5 w-5 opacity-50" />
							<p class="text-[13px]">No categories found.</p>
						</div>
					{:else}
						<ul class="divide-y divide-stone-100 w-full">
							{#each filteredCategories as category (category.id)}
								<li
									class="group w-full flex items-center justify-between px-5 py-3 transition-colors hover:bg-stone-50/70"
								>
									<div class="flex flex-col min-w-0">
										<span class="text-[13px] font-medium text-stone-800 truncate"
											>{category.name}</span
										>
									</div>
									<div
										class="flex items-center gap-1 shrink-0 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100"
									>
										<Button
											variant="ghost"
											size="icon"
											onclick={() => deleteCategory(category.id)}
											class="h-7 w-7 text-stone-400 hover:bg-red-50 hover:text-red-600"
										>
											<Trash2 class="h-3.5 w-3.5" />
										</Button>
									</div>
								</li>
							{/each}
						</ul>
					{/if}
				</div>

				<div class="border-t border-stone-100 bg-stone-50/60 p-4">
					<form onsubmit={handleAddCategory} class="flex gap-2">
						<Input
							bind:value={newCategoryName}
							placeholder="New category name..."
							class={inputClasses}
						/>
						<Button
							type="submit"
							class="h-9 shrink-0 gap-1.5 rounded-lg bg-stone-900 px-3 text-[13px] text-white hover:bg-stone-800"
						>
							<PlusIcon class="h-3.5 w-3.5" /> Add
						</Button>
					</form>
				</div>
			</section>

			<!-- Keywords: emerald accent panel -->
			<section
				class="group/card w-full max-w-xl min-w-0 relative flex flex-col rounded-2xl border border-emerald-600/20 bg-gradient-to-br from-emerald-50/60 to-white shadow-[0_4px_20px_-8px_rgba(0,0,0,0.06)] transition-shadow duration-300 hover:shadow-[0_10px_32px_-10px_rgba(5,150,105,0.22)]"
			>
				<div
					class="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl -translate-y-8 translate-x-8 pointer-events-none"
				></div>

				<div
					class="relative flex items-center justify-between border-b border-emerald-100 bg-emerald-50/40 px-5 py-4"
				>
					<div class="flex items-center gap-3">
						<div
							class="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-900/20"
						>
							<Hash class="h-4 w-4" strokeWidth={1.75} />
						</div>
						<div>
							<h2 class="text-[14px] font-bold text-stone-900 tracking-tight">Keywords</h2>
							<p class="text-[12px] text-stone-500">Tags used for topic suggestion</p>
						</div>
					</div>
					<span
						class="rounded-full bg-emerald-100/70 px-2.5 py-0.5 text-[12px] font-semibold text-emerald-700 ring-1 ring-emerald-600/15"
					>
						{keywords.length} total
					</span>
				</div>

				<div class="relative overflow-y-auto" style="max-height: 20rem;">
					{#if filteredKeywords.length === 0}
						<div class="flex flex-col my-5 h-48 items-center justify-center text-stone-400">
							<AlertCircle class="mb-2 h-5 w-5 opacity-50" />
							<p class="text-[13px]">No keywords found.</p>
						</div>
					{:else}
						<ul class="divide-y divide-emerald-100/60 w-full">
							{#each filteredKeywords as keyword (keyword.id)}
								<li
									class="group flex items-center justify-between px-5 py-3 transition-colors hover:bg-emerald-50/50"
								>
									<div class="flex flex-col min-w-0">
										<span class="text-[13px] font-medium text-stone-800 truncate"
											>{keyword.name}</span
										>
										<!-- usageCount display removed here -->
									</div>
									<div
										class="flex items-center gap-1 shrink-0 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100"
									>
										<Button
											variant="ghost"
											size="icon"
											onclick={() => deleteKeyword(keyword.id)}
											class="h-7 w-7 text-stone-400 hover:bg-red-50 hover:text-red-600"
										>
											<Trash2 class="h-3.5 w-3.5" />
										</Button>
									</div>
								</li>
							{/each}
						</ul>
					{/if}
				</div>

				<div class="relative border-t border-emerald-100 bg-emerald-50/40 p-4">
					<form onsubmit={handleAddKeyword} class="flex gap-2">
						<Input
							bind:value={newKeywordName}
							placeholder="New keyword tag..."
							class={inputClasses}
						/>
						<Button
							type="submit"
							class="h-9 shrink-0 gap-1.5 rounded-lg bg-emerald-600 px-3 text-[13px] text-white hover:bg-emerald-700"
						>
							<PlusIcon class="h-3.5 w-3.5" /> Add
						</Button>
					</form>
				</div>
			</section>
		</div>
	</div>
</div>
