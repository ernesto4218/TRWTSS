<script lang="ts">
	import { GitMerge, Save } from '@lucide/svelte';
	import { Button } from '../ui/button';
	import { toast } from 'svelte-sonner';

	let { similarity } = $props();

	// Default values when no DB record exists
	const defaults = {
		cut_off: 80,
		compare_against: 'abstract' as 'title' | 'abstract' | 'both'
	};

	// Safe merged object
	const settings = $derived({
		...defaults,
		...(similarity ?? {})
	});

	let similarityThreshold = $state(settings.cut_off);
	let similarityScope = $state<'title' | 'abstract' | 'both'>(settings.compare_against);

	let isSaving = $state(false);

	async function handleSave() {
		isSaving = true;
		await new Promise((r) => setTimeout(r, 800));

		const data = {
			similarityThreshold,
			similarityScope
		};

		try {
			const res = await fetch('/api/admin/engine-similarity', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(data)
			});

			const result = await res.json();

			if (!res.ok) {
				//@ts-ignore
				toast.error(result.message ?? 'Could not save settings.');
				return;
			}

			toast.success('Engine configuration saved.');
		} catch {
			toast.error('Could not reach the server. Check your connection and try again.');
		} finally {
			isSaving = false;
		}
	}
</script>

<section
	class="flex flex-col gap-0 overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_4px_20px_-8px_rgba(0,0,0,0.06)] w-full"
>
	<div class="flex items-center gap-3 border-b border-stone-100 bg-stone-50/60 px-5 py-4">
		<div
			class="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-900 text-white shadow-sm"
		>
			<GitMerge class="h-4 w-4" strokeWidth={1.75} />
		</div>
		<div>
			<h2 class="text-[14px] font-bold text-stone-900 tracking-tight">Similarity Detection</h2>
			<p class="text-[12px] text-stone-500">
				Prevent suggestions that are too close to existing theses
			</p>
		</div>
	</div>

	<div class="p-5 space-y-5">
		<div class="space-y-2">
			<div class="flex items-center justify-between">
				<label for="sim" class="text-[13px] font-semibold text-stone-700">Similarity cutoff</label>
				<span class="text-[12px] font-medium text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md"
					>&ge;{similarityThreshold}% match</span
				>
			</div>
			<p class="text-[12px] text-stone-400 leading-relaxed">
				Suggested titles with a cosine similarity score at or above this value against any existing
				thesis are automatically suppressed.
			</p>
			<input
				type="range"
				id="sim"
				min="50"
				max="100"
				bind:value={similarityThreshold}
				class="w-full accent-amber-500"
			/>
		</div>

		<hr class="border-stone-100" />

		<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
			<div>
				<p class="text-[13px] font-semibold text-stone-700">Compare against</p>
				<p class="text-[12px] text-stone-400 mt-0.5">
					Which parts of existing theses are checked for similarity.
				</p>
			</div>
			<select
				bind:value={similarityScope}
				class="h-8 rounded-lg border border-stone-200 bg-stone-50 px-2 text-[12px] font-medium text-stone-700 outline-none focus:border-stone-400"
			>
				<option value="title">Titles only</option>
				<option value="abstract">Abstracts only</option>
				<option value="both">Titles + abstracts</option>
			</select>
		</div>
	</div>
	<Button
		onclick={handleSave}
		disabled={isSaving}
		class="h-10 w-full m-2 mr-5 self-end sm:w-auto gap-2 shrink-0 rounded-xl bg-indigo-600 px-5 text-[13px] font-semibold text-white shadow-sm shadow-indigo-900/20 hover:bg-indigo-700 disabled:opacity-70"
	>
		<Save class="h-4 w-4" />
		{isSaving ? 'Saving...' : 'Save settings'}
	</Button>
</section>
