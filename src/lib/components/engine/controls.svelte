<script lang="ts">
	import { BookOpen, BrainCircuit, Clock, GraduationCap, Save } from '@lucide/svelte';
	import { toast } from 'svelte-sonner';
	import { Button } from '../ui/button';

	let { control } = $props();

	// Default values when no configuration exists yet
	const defaults = {
		engine: true,
		recency: 5,
		depth: 'abstracts' as 'titles' | 'abstracts' | 'full',
		scope: 'global' as 'global' | 'per_department'
	};

	// Merge defaults with the database values
	const settings = $derived({
		...defaults,
		...(control ?? {})
	});

	let engineEnabled = $state(settings.engine);
	let recencyYears = $state(settings.recency);
	let analysisDepth = $state<'titles' | 'abstracts' | 'full'>(settings.depth);
	let scopeMode = $state<'global' | 'per_department'>(settings.scope);

	let isSaving = $state(false);

	async function handleSave() {
		isSaving = true;
		await new Promise((r) => setTimeout(r, 800));

		const data = {
			enabled: engineEnabled,
			recencyYears,
			analysisDepth,
			scopeMode
		};

		try {
			const res = await fetch('/api/admin/engine-controls', {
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
	class="flex flex-col gap-0 overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_4px_20px_-8px_rgba(0,0,0,0.06)] w-full"
>
	<div class="flex items-center gap-3 border-b border-stone-100 bg-stone-50/60 px-5 py-4">
		<div
			class="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-900 text-white shadow-sm"
		>
			<BrainCircuit class="h-4 w-4" strokeWidth={1.75} />
		</div>
		<div>
			<h2 class="text-[14px] font-bold text-stone-900 tracking-tight">Engine Controls</h2>
			<p class="text-[12px] text-stone-500">Core on/off and behavioural settings</p>
		</div>
	</div>

	<div class="divide-y divide-stone-100 flex flex-col">
		<div class="flex items-center justify-between px-5 py-4">
			<div>
				<p class="text-[13px] font-semibold text-stone-800">Topic suggestion engine</p>
				<p class="text-[12px] text-stone-400 mt-0.5">
					Students see AI-generated thesis topic suggestions.
				</p>
			</div>
			<button
				type="button"
				onclick={() => (engineEnabled = !engineEnabled)}
				class={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${engineEnabled ? 'bg-indigo-600' : 'bg-stone-200'}`}
			>
				<span
					class={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ${engineEnabled ? 'translate-x-4' : 'translate-x-0'}`}
				></span>
			</button>
		</div>

		<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4">
			<div>
				<p class="text-[13px] font-semibold text-stone-800 flex items-center gap-1.5">
					<Clock class="h-3.5 w-3.5 text-stone-400" strokeWidth={1.75} /> Recency window
				</p>
				<p class="text-[12px] text-stone-400 mt-0.5">
					Only theses submitted within this period are analyzed.
				</p>
			</div>
			<select
				bind:value={recencyYears}
				class="h-8 rounded-lg border border-stone-200 bg-stone-50 px-2 text-[12px] font-medium text-stone-700 outline-none focus:border-stone-400"
			>
				<option value={1}>Last 1 year</option>
				<option value={3}>Last 3 years</option>
				<option value={5}>Last 5 years</option>
				<option value={10}>Last 10 years</option>
				<option value={0}>All time</option>
			</select>
		</div>

		<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4">
			<div>
				<p class="text-[13px] font-semibold text-stone-800 flex items-center gap-1.5">
					<BookOpen class="h-3.5 w-3.5 text-stone-400" strokeWidth={1.75} /> Analysis depth
				</p>
				<p class="text-[12px] text-stone-400 mt-0.5">
					How deeply each thesis is scanned for keywords.
				</p>
			</div>
			<select
				bind:value={analysisDepth}
				class="h-8 rounded-lg border border-stone-200 bg-stone-50 px-2 text-[12px] font-medium text-stone-700 outline-none focus:border-stone-400"
			>
				<option value="titles">Titles only</option>
				<option value="abstracts">Titles + abstracts</option>
				<option value="full">Full text</option>
			</select>
		</div>

		<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4">
			<div>
				<p class="text-[13px] font-semibold text-stone-800 flex items-center gap-1.5">
					<GraduationCap class="h-3.5 w-3.5 text-stone-400" strokeWidth={1.75} /> Gap detection scope
				</p>
				<p class="text-[12px] text-stone-400 mt-0.5">
					Measure keyword gaps across all theses or within each department.
				</p>
			</div>
			<select
				bind:value={scopeMode}
				class="h-8 rounded-lg border border-stone-200 bg-stone-50 px-2 text-[12px] font-medium text-stone-700 outline-none focus:border-stone-400"
			>
				<option value="global">Global</option>
				<option value="per_department">Per department</option>
			</select>
		</div>

		<Button
			onclick={handleSave}
			disabled={isSaving}
			class="h-10 w-full m-2 mr-5 self-end sm:w-auto gap-2 shrink-0 rounded-xl bg-indigo-600 px-5 text-[13px] font-semibold text-white shadow-sm shadow-indigo-900/20 hover:bg-indigo-700 disabled:opacity-70"
		>
			<Save class="h-4 w-4" />
			{isSaving ? 'Saving...' : 'Save settings'}
		</Button>
	</div>
</section>
