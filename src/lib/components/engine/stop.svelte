<script lang="ts">
	import { Shield, X } from '@lucide/svelte';
	import { Input } from '../ui/input';
	import { Button } from '../ui/button';
	import { toast } from 'svelte-sonner';

	type BlacklistWord = {
		id: string;
		word: string;
	};

	let { blacklistprop }: { blacklistprop: BlacklistWord[] | null | undefined } = $props();

	// Ensure safe default array
	const safeBlacklist = $derived(blacklistprop ?? []);

	let blacklistedWordInput = $state('');
	let blacklistedWords = $state<BlacklistWord[]>(safeBlacklist);

	async function removeBlacklistWord(index: number) {
		const item = blacklistedWords[index];
		if (!item) return;

		try {
			const res = await fetch('/api/admin/engine-blacklist', {
				method: 'DELETE',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ id: item.id })
			});

			const result = await res.json();

			if (!res.ok) {
				//@ts-ignore
				toast.error(result.message ?? 'Could not delete stop word.');
				return;
			}

			blacklistedWords = blacklistedWords.filter((_, i) => i !== index);

			toast.success('Stop word deleted.');
		} catch {
			toast.error('Could not reach the server.');
		}
	}

	async function addBlacklistWord(e: SubmitEvent) {
		e.preventDefault();

		const value = blacklistedWordInput.trim();
		if (!value) return;

		if (blacklistedWords.some((w) => w.word.toLowerCase() === value.toLowerCase())) return;

		try {
			const res = await fetch('/api/admin/engine-blacklist', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ word: value })
			});

			const result = await res.json();

			if (!res.ok) {
				//@ts-ignore
				toast.error(result.message ?? 'Could not add stop word.');
				return;
			}

			//@ts-ignore
			blacklistedWords = [...blacklistedWords, result.word];

			blacklistedWordInput = '';

			toast.success('Stop word added.');
		} catch {
			toast.error('Could not reach the server.');
		}
	}
</script>

<section
	class="group/card flex flex-col overflow-hidden rounded-2xl border border-red-100 bg-white shadow-[0_4px_20px_-8px_rgba(0,0,0,0.06)] transition-shadow duration-300 hover:shadow-[0_8px_28px_-10px_rgba(239,68,68,0.12)] w-full"
>
	<div class="flex items-center justify-between border-b border-red-100 bg-red-50/30 px-5 py-4">
		<div class="flex items-center gap-3">
			<div
				class="flex h-9 w-9 items-center justify-center rounded-xl bg-red-500 text-white shadow-sm shadow-red-900/20"
			>
				<Shield class="h-4 w-4" strokeWidth={1.75} />
			</div>
			<div>
				<h2 class="text-[14px] font-bold text-stone-900 tracking-tight">Stop Words & Blacklist</h2>
				<p class="text-[12px] text-stone-500">Excluded from keyword extraction entirely</p>
			</div>
		</div>
		<span
			class="rounded-full bg-red-100/70 px-2.5 py-0.5 text-[12px] font-semibold text-red-600 ring-1 ring-red-500/15 hidden sm:block"
		>
			{blacklistedWords.length} words
		</span>
	</div>

	<div class="p-5 space-y-4">
		<p class="text-[12px] text-stone-400 leading-relaxed">
			Generic, overly broad, or academically hollow terms. These are stripped from thesis titles
			before keyword extraction runs.
		</p>

		<div class="flex flex-wrap gap-2">
			{#each blacklistedWords as item, i (item.id)}
				<span
					class="inline-flex items-center gap-1 rounded-lg border border-stone-200/60 bg-stone-100 px-2.5 py-1 text-[12px] font-medium text-stone-700"
				>
					{item.word}

					<button
						type="button"
						onclick={() => removeBlacklistWord(i)}
						class="text-stone-400 transition-colors hover:text-stone-900"
					>
						<X class="h-3 w-3" />
					</button>
				</span>
			{/each}
		</div>

		<form onsubmit={addBlacklistWord} class="flex gap-2 pt-1">
			<Input
				bind:value={blacklistedWordInput}
				placeholder="Add stop word..."
				class="h-9 text-[13px] rounded-lg border-stone-200 bg-white/50"
			/>
			<Button
				type="submit"
				class="h-9 shrink-0 rounded-lg bg-stone-900 px-3 text-[13px] text-white hover:bg-stone-800"
			>
				Add
			</Button>
		</form>
	</div>
</section>
