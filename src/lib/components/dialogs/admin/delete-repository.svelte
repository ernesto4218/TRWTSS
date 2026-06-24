<script lang="ts">
	import * as Dialog from '$lib/components/ui/dialog/index.js';
	import { Button } from '$lib/components/ui/button';
	import { Trash2, AlertTriangle } from '@lucide/svelte';
	import { toast } from 'svelte-sonner';
	import type { Thesis } from '$lib/types/Thesis';

	let {
		thesis,
		open = $bindable(false),
		onDeleted
	}: {
		thesis: Thesis;
		open?: boolean;
		onDeleted?: (id: string) => void;
	} = $props();

	let isDeleting = $state(false);

	async function handleDelete() {
		isDeleting = true;

		try {
			const res = await fetch('/api/admin/delete-repository', {
				method: 'DELETE',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ id: thesis.id })
			});

			const result = await res.json();

			if (!res.ok) {
				//@ts-ignore
				toast.error(result.message ?? 'Could not delete the thesis. Please try again.');
				return;
			}

			toast.success('Thesis deleted from the repository');
			onDeleted?.(thesis.id);
			open = false;
		} catch {
			toast.error('Could not reach the server. Check your connection and try again.');
		} finally {
			isDeleting = false;
			setTimeout(() => {
				location.reload();
			}, 1000);
		}
	}
</script>

<Dialog.Root bind:open>
	<Dialog.Content class="flex w-full max-w-md flex-col gap-0 overflow-hidden p-0">
		<Dialog.Header class="flex-shrink-0 border-b border-stone-100 px-5 py-4 text-left">
			<div class="flex items-center gap-3">
				<div class="flex h-9 w-9 items-center justify-center rounded-lg bg-red-100 shadow-sm">
					<Trash2 class="h-4 w-4 text-red-600" />
				</div>
				<div>
					<Dialog.Title class="text-base font-semibold tracking-tight text-stone-900">
						Delete thesis
					</Dialog.Title>
					<Dialog.Description class="text-[13px] text-stone-500">
						This action cannot be undone
					</Dialog.Description>
				</div>
			</div>
		</Dialog.Header>

		<div class="px-5 py-5 space-y-4">
			<div class="flex gap-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-3">
				<AlertTriangle class="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
				<p class="text-[13px] text-amber-800 leading-relaxed">
					The thesis document and all associated metadata will be permanently removed from the
					repository and storage.
				</p>
			</div>

			<div class="rounded-lg border border-stone-200 bg-stone-50 px-4 py-3 space-y-1">
				<p class="text-[13px] font-semibold text-stone-800 leading-snug line-clamp-2">
					{thesis.title}
				</p>
				<p class="text-[12px] text-stone-500">
					{thesis.authors} · {thesis.year}
				</p>
			</div>
		</div>

		<div
			class="flex flex-shrink-0 justify-end gap-2 border-t border-stone-100 bg-stone-50/60 px-5 py-3"
		>
			<Button
				type="button"
				variant="ghost"
				class="h-9 px-4 text-[14px] text-stone-600"
				onclick={() => (open = false)}
				disabled={isDeleting}
			>
				Cancel
			</Button>
			<Button
				type="button"
				class="h-9 gap-1.5 rounded-lg bg-red-600 px-4 text-[14px] font-medium text-white shadow-sm hover:bg-red-700 disabled:opacity-60"
				onclick={handleDelete}
				disabled={isDeleting}
			>
				<Trash2 class="h-3.5 w-3.5" />
				{isDeleting ? 'Deleting…' : 'Delete'}
			</Button>
		</div>
	</Dialog.Content>
</Dialog.Root>
