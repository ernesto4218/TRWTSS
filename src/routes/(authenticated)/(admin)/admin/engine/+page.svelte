<script lang="ts">
	import { BrainCircuit } from '@lucide/svelte';
	import * as Tabs from '$lib/components/ui/tabs/index.js';
	import Controls from '$lib/components/engine/controls.svelte';
	import Similarity from '$lib/components/engine/similarity.svelte';
	import Templates from '$lib/components/engine/templates.svelte';
	import Output from '$lib/components/engine/output.svelte';
	import Stop from '$lib/components/engine/stop.svelte';

	let { data } = $props();
	console.log(data);
</script>

<div
	class="min-h-screen bg-stone-50 rounded-tl-[2rem] p-6 md:p-8 lg:p-12 font-sans relative overflow-hidden"
>
	<div
		class="absolute inset-0 opacity-[0.025] pointer-events-none"
		style="background-image: radial-gradient(circle, #064e3b 1px, transparent 1px); background-size: 24px 24px;"
	></div>

	<div class="mx-auto max-w-7xl space-y-8 relative z-10">
		<header class="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
			<div class="flex items-center gap-4">
				<div
					class="flex items-center justify-center h-14 w-14 rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-700 shadow-lg shadow-indigo-900/20 ring-1 ring-indigo-900/10 shrink-0"
				>
					<BrainCircuit class="h-6.5 w-6.5 text-indigo-50" strokeWidth={1.75} />
				</div>
				<div>
					<div class="flex items-center gap-2.5">
						<h1 class="text-3xl md:text-4xl font-extrabold tracking-tight text-stone-900">
							Engine Configuration
						</h1>
					</div>
					<p class="mt-1.5 text-sm text-stone-500 font-medium">
						Control how the system discovers research gaps, scores keywords, and generates thesis
						topic suggestions.
					</p>
				</div>
			</div>
		</header>

		<Tabs.Root value="controls" class="w-4xl overflow-x-auto">
			<Tabs.List>
				<Tabs.Trigger value="controls">Controls</Tabs.Trigger>
				<Tabs.Trigger value="output">Output</Tabs.Trigger>
				<Tabs.Trigger value="similarity">Similarity</Tabs.Trigger>
				<Tabs.Trigger value="templates">Templates</Tabs.Trigger>
				<Tabs.Trigger value="stop">Stop Words</Tabs.Trigger>
			</Tabs.List>
			<Tabs.Content value="controls"><Controls control={data.control} /></Tabs.Content>
			<Tabs.Content value="output"><Output output={data.output} /></Tabs.Content>
			<Tabs.Content value="similarity"><Similarity similarity={data.similarity} /></Tabs.Content>
			<Tabs.Content value="templates"><Templates templatesprop={data.templates} /></Tabs.Content>
			<Tabs.Content value="stop"><Stop blacklistprop={data.blacklist} /></Tabs.Content>
		</Tabs.Root>
	</div>
</div>
