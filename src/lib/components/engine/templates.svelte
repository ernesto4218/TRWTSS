<script lang="ts">
	import { CheckCircle2, Plus, Type, X } from '@lucide/svelte';
	import Input from '../ui/input/input.svelte';
	import { Button } from '../ui/button';
	import { toast } from 'svelte-sonner';

	type Template = {
		id: string;
		template: string;
	};

	let { templatesprop }: { templatesprop: Template[] | null | undefined } = $props();

	// Safe default
	const safeTemplates = $derived(templatesprop ?? []);

	// Local mutable state
	let templates = $state<Template[]>(safeTemplates);

	let newTemplate = $state('');

	async function removeTemplate(index: number) {
		const template = templates[index];
		if (!template) return;

		try {
			const res = await fetch('/api/admin/engine-template', {
				method: 'DELETE',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ id: template.id })
			});

			const result = await res.json();

			if (!res.ok) {
				//@ts-ignore
				toast.error(result.message ?? 'Could not delete the template.');
				return;
			}

			templates = templates.filter((_, i) => i !== index);
			toast.success('Template deleted successfully.');
		} catch {
			toast.error('Could not reach the server. Check your connection and try again.');
		}
	}

	async function addTemplate(e: SubmitEvent) {
		e.preventDefault();

		const value = newTemplate.trim();
		if (!value) return;

		try {
			const res = await fetch('/api/admin/engine-template', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ newTemplate: value })
			});

			const result = await res.json();

			if (!res.ok) {
				//@ts-ignore
				toast.error(result.message ?? 'Could not save the template.');
				return;
			}

			//@ts-ignore
			if (result?.id && result?.template) {
				//@ts-ignore
				templates = [...templates, result];
			} else {
				templates = [
					...templates,
					{
						id: crypto.randomUUID(),
						template: value
					}
				];
			}

			newTemplate = '';
			toast.success('Template added successfully.');
		} catch {
			toast.error('Could not reach the server. Check your connection and try again.');
		}
	}
</script>

<section
	class="flex w-full flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_4px_20px_-8px_rgba(0,0,0,0.06)] transition-shadow duration-300 hover:shadow-[0_8px_28px_-10px_rgba(0,0,0,0.1)]"
>
	<div class="flex items-center gap-3 border-b border-stone-100 bg-stone-50/60 px-5 py-4">
		<div
			class="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-900 text-white shadow-sm"
		>
			<Type class="h-4 w-4" strokeWidth={1.75} />
		</div>

		<div>
			<h2 class="text-[14px] font-bold tracking-tight text-stone-900">
				Title Generation Templates
			</h2>
			<p class="text-[12px] text-stone-500">
				Sentence frames the engine uses to construct suggestions.
			</p>
		</div>

		<span
			class="ml-auto hidden rounded-full bg-stone-100 px-2.5 py-0.5 text-[12px] font-semibold text-stone-600 sm:block"
		>
			{templates.length} templates
		</span>
	</div>

	<div class="space-y-4 p-5">
		<p class="leading-relaxed text-[12px] text-stone-400">
			Placeholders:
			<code class="rounded bg-stone-100 px-1 py-0.5 text-[11px] text-stone-600">
				[Gap Keyword]
			</code>
			— the underexplored topic ·
			<code class="rounded bg-stone-100 px-1 py-0.5 text-[11px] text-stone-600">
				[User Interest]
			</code>
			— the student's area of interest ·
			<code class="rounded bg-stone-100 px-1 py-0.5 text-[11px] text-stone-600">
				[Department]
			</code>
			— the student's department.
		</p>

		<ul class="space-y-2">
			{#each templates as template, i (template.id)}
				<li
					class="flex items-center justify-between gap-2 rounded-xl border border-stone-200 bg-stone-50/70 px-3 py-2.5"
				>
					<div class="flex min-w-0 items-center gap-2">
						<CheckCircle2 class="h-3.5 w-3.5 shrink-0 text-emerald-500" strokeWidth={2} />

						<span class="truncate text-[13px] text-stone-700">
							{template.template}
						</span>
					</div>

					<button
						type="button"
						onclick={() => removeTemplate(i)}
						class="shrink-0 text-stone-400 transition-colors hover:text-red-500"
					>
						<X class="h-4 w-4" />
					</button>
				</li>
			{/each}
		</ul>

		<form onsubmit={addTemplate} class="flex gap-2 pt-1">
			<Input
				bind:value={newTemplate}
				placeholder="e.g., A [Gap Keyword] Framework..."
				class="h-9 rounded-lg border-stone-200 bg-white/50 text-[13px]"
			/>

			<Button
				type="submit"
				class="h-9 shrink-0 gap-1.5 rounded-lg bg-stone-900 px-3 text-[13px] text-white hover:bg-stone-800"
			>
				<Plus class="h-3.5 w-3.5" />
				Add
			</Button>
		</form>
	</div>
</section>
