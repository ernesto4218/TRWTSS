<script lang="ts">
	import { Lightbulb, Save } from '@lucide/svelte';
	import { Button } from '../ui/button';
	import { toast } from 'svelte-sonner';

	let { output } = $props();

	// Default values when no configuration exists yet
	const defaults = {
		topics_out: 5,
		confidence_score: 70
	};

	// Merge defaults with database values
	const settings = $derived({
		...defaults,
		...(output ?? {})
	});

	let suggestionsPerStudent = $state(settings.topics_out);
	let minConfidenceScore = $state(settings.confidence_score);

	let isSaving = $state(false);

	async function handleSave() {
		isSaving = true;
		await new Promise((r) => setTimeout(r, 800));

		const data = {
			suggestionsPerStudent,
			minConfidenceScore
		};

		try {
			const res = await fetch('/api/admin/engine-output', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(data)
			});

			const result = await res.json();

			if (!res.ok) {
				//@ts-ignore
				toast.error(result.message ?? 'Could not save the configuration.');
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
	class="flex flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_4px_20px_-8px_rgba(0,0,0,0.06)] transition-shadow duration-300 hover:shadow-[0_8px_28px_-10px_rgba(0,0,0,0.1)] w-full"
>
	<div class="flex items-center gap-3 border-b border-stone-100 bg-stone-50/60 px-5 py-4">
		<div
			class="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-900/20"
		>
			<Lightbulb class="h-4 w-4" strokeWidth={1.75} />
		</div>
		<div>
			<h2 class="text-[14px] font-bold text-stone-900 tracking-tight">Suggestion Output</h2>
			<p class="text-[12px] text-stone-500">What students receive from the engine</p>
		</div>
	</div>

	<div class="divide-y divide-stone-100">
		<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4">
			<div>
				<p class="text-[13px] font-semibold text-stone-800">Topics per student</p>
				<p class="text-[12px] text-stone-400 mt-0.5">Max number of suggestions shown per run.</p>
			</div>
			<select
				bind:value={suggestionsPerStudent}
				class="h-8 rounded-lg border border-stone-200 bg-stone-50 px-2 text-[12px] font-medium text-stone-700 outline-none focus:border-stone-400"
			>
				<option value={3}>3 topics</option>
				<option value={5}>5 topics</option>
				<option value={8}>8 topics</option>
				<option value={10}>10 topics</option>
			</select>
		</div>

		<div class="px-5 py-4 space-y-2">
			<div class="flex items-center justify-between">
				<label for="confidence" class="text-[13px] font-semibold text-stone-800"
					>Minimum confidence score</label
				>
				<span class="text-[12px] font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md"
					>{minConfidenceScore}%</span
				>
			</div>
			<p class="text-[12px] text-stone-400">
				Suggestions scoring below this threshold are discarded.
			</p>
			<input
				type="range"
				id="confidence"
				min="10"
				max="95"
				bind:value={minConfidenceScore}
				class="w-full accent-emerald-600"
			/>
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
