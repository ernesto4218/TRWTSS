<script lang="ts">
	import {
		Sparkles,
		BrainCircuit,
		Code,
		MessageSquare,
		Paperclip,
		Image as ImageIcon,
		Globe,
		ArrowRight,
		RefreshCw
	} from '@lucide/svelte';
	let { data } = $props();

	const suggestions = [
		{ title: 'Write a to-do list for a personal project or task', icon: Sparkles },
		{ title: 'Generate an email to reply to a job offer', icon: MessageSquare },
		{ title: 'Summarise this article or text for me in one paragraph', icon: BrainCircuit },
		{ title: 'How does AI work in a technical capacity', icon: Code }
	];
</script>

<main
	class="flex flex-col items-center w-full h-full bg-zinc-900 rounded-tl-4xl p-6 text-zinc-100 justify-center"
>
	<div class="max-w-3xl w-full text-left space-y-2 mb-10">
		<h1 class="text-4xl font-semibold text-zinc-200">Hi there, {data.user.name}</h1>
		<h2 class="text-4xl font-semibold text-zinc-500">What would like to know?</h2>
	</div>

	<div class="max-w-3xl w-full mb-8">
		<p class="text-zinc-400 text-sm mb-4">
			Use one of the most common prompts below or use your own to begin
		</p>
		<div class="grid grid-cols-4 md:grid-cols-4 gap-3 w-full">
			{#each suggestions as s}
				<button
					class="p-4 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-all text-left flex flex-col justify-between h-32"
				>
					<p class="text-sm text-zinc-200">{s.title}</p>
					<svelte:component this={s.icon} class="w-5 h-5 text-zinc-500" />
				</button>
			{/each}
		</div>
		<button class="flex items-center gap-2 text-zinc-500 text-xs mt-4 hover:text-zinc-300">
			<RefreshCw class="w-3 h-3" /> Refresh Prompts
		</button>
	</div>

	<div class="w-full max-w-3xl bg-zinc-900 rounded-2xl border border-zinc-800 p-4 shadow-2xl">
		<textarea
			placeholder="Ask whatever you want..."
			class="w-full bg-transparent outline-none resize-none h-24 placeholder:text-zinc-600"
		></textarea>

		<div class="flex justify-between items-center mt-2">
			<div class="flex gap-4">
				<button class="flex items-center gap-2 text-zinc-400 text-sm hover:text-white"
					><Paperclip class="w-4 h-4" /> Add Attachment</button
				>
				<button class="flex items-center gap-2 text-zinc-400 text-sm hover:text-white"
					><ImageIcon class="w-4 h-4" /> Use Image</button
				>
			</div>
			<div class="flex items-center gap-4">
				<button
					class="flex items-center gap-1 text-zinc-400 text-sm bg-zinc-800 px-3 py-1 rounded-full"
					><Globe class="w-3 h-3" /> All Web</button
				>
				<span class="text-xs text-zinc-600">0/1000</span>
				<button class="p-2 bg-zinc-100 rounded-lg hover:bg-white"
					><ArrowRight class="w-4 h-4 text-zinc-900" /></button
				>
			</div>
		</div>
	</div>
</main>
