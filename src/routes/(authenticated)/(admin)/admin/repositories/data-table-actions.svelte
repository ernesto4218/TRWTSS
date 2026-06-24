<script lang="ts">
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu/index.js';
	import * as Dialog from '$lib/components/ui/dialog/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Label } from '$lib/components/ui/label/index.js';
	import {
		MoreHorizontal,
		FileText,
		Download,
		Edit,
		Copy,
		Users,
		Hash,
		Trash2
	} from '@lucide/svelte';
	import { toast } from 'svelte-sonner';
	import type { Thesis } from '$lib/types/Thesis';
	import EditRepository from '$lib/components/dialogs/admin/edit-repository.svelte';
	import DeleteRepository from '$lib/components/dialogs/admin/delete-repository.svelte';

	let { thesis }: { thesis: Thesis } = $props();

	// Dialog controls
	let isViewOpen = $state(false);
	let isEditOpen = $state(false);
	let isDeleteOpen = $state(false);

	// --- ACTION HANDLERS ---
	function copyId() {
		navigator.clipboard.writeText(thesis.id);
		toast.success('Thesis ID copied to clipboard');
	}

	function handleDownload() {
		const toastId = toast.loading(`Preparing download for ${thesis.fileName}...`);
		setTimeout(() => toast.success('Download complete!', { id: toastId }), 1500);
	}
</script>

<DropdownMenu.Root>
	<DropdownMenu.Trigger>
		{#snippet child({ props })}
			<Button
				{...props}
				variant="ghost"
				size="icon"
				class="h-8 w-8 p-0 hover:bg-muted/50 data-[state=open]:bg-muted"
			>
				<span class="sr-only">Open menu</span>
				<MoreHorizontal class="h-4 w-4" />
			</Button>
		{/snippet}
	</DropdownMenu.Trigger>
	<DropdownMenu.Content
		align="end"
		class="w-48 rounded-xl shadow-lg border-border/50 bg-background/95 backdrop-blur-md"
	>
		<DropdownMenu.Label
			class="text-xs font-semibold text-muted-foreground uppercase tracking-wider"
		>
			Actions
		</DropdownMenu.Label>
		<DropdownMenu.Item onclick={copyId} class="cursor-pointer">
			<Copy class="mr-2 h-4 w-4 text-muted-foreground" /> Copy ID
		</DropdownMenu.Item>
		<DropdownMenu.Separator class="bg-border/40" />
		<DropdownMenu.Item onclick={() => (isViewOpen = true)} class="cursor-pointer">
			<FileText class="mr-2 h-4 w-4 text-primary" /> View Details
		</DropdownMenu.Item>
		<DropdownMenu.Item onclick={() => (isEditOpen = true)} class="cursor-pointer">
			<Edit class="mr-2 h-4 w-4 text-muted-foreground" /> Edit Record
		</DropdownMenu.Item>
		<DropdownMenu.Separator class="bg-border/40" />
		<DropdownMenu.Item onclick={handleDownload} class="cursor-pointer">
			<Download class="mr-2 h-4 w-4 text-muted-foreground" /> Download File
		</DropdownMenu.Item>
		<DropdownMenu.Item
			onclick={() => (isDeleteOpen = true)}
			class="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50"
		>
			<Trash2 class="mr-2 h-4 w-4" /> Delete Record
		</DropdownMenu.Item>
	</DropdownMenu.Content>
</DropdownMenu.Root>

<Dialog.Root bind:open={isViewOpen}>
	<Dialog.Content class="flex w-full min-w-xl flex-col gap-0 overflow-hidden p-0">
		<Dialog.Header
			class="flex-shrink-0 border-b border-border/40 bg-muted/30 px-6 py-5 text-left relative"
		>
			<div class="flex items-start gap-4 pr-6">
				<div
					class="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10 border border-primary/20 shadow-inner mt-1"
				>
					<FileText class="h-6 w-6 text-primary" />
				</div>
				<div>
					<Dialog.Title class="text-xl font-bold tracking-tight leading-tight">
						{thesis.title}
					</Dialog.Title>
					<div class="flex items-center gap-3 mt-2 text-sm">
						<span
							class="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary"
						>
							{thesis.year}
						</span>
						<span class="text-muted-foreground font-medium">{thesis.category}</span>
					</div>
				</div>
			</div>
		</Dialog.Header>

		<div class="flex-1 space-y-6 overflow-y-auto px-6 py-6 custom-scrollbar">
			<div class="grid grid-cols-2 gap-6 p-4 rounded-xl border border-border/40 bg-muted/10">
				<div class="space-y-1.5">
					<Label
						class="text-xs font-bold tracking-wider text-muted-foreground uppercase flex items-center gap-1.5"
					>
						<Users class="h-3.5 w-3.5" /> Authors
					</Label>
					<p class="text-sm font-medium">{thesis.authors}</p>
				</div>
				<div class="space-y-1.5">
					<Label
						class="text-xs font-bold tracking-wider text-muted-foreground uppercase flex items-center gap-1.5"
					>
						<Users class="h-3.5 w-3.5" /> Adviser
					</Label>
					<p class="text-sm font-medium">{thesis.adviser}</p>
				</div>
			</div>

			<div class="space-y-4">
				<div class="space-y-2">
					<Label class="text-xs font-bold tracking-wider text-muted-foreground uppercase">
						Abstract
					</Label>
					<p class="text-sm text-foreground/90 bg-muted/20 p-4 rounded-xl border border-border/30">
						{thesis.abstract}
					</p>
				</div>
				{#if thesis.keywords}
					<div class="space-y-2">
						<Label
							class="text-xs font-bold tracking-wider text-muted-foreground uppercase flex items-center gap-1"
						>
							<Hash class="h-3.5 w-3.5" /> Keywords
						</Label>
						<div class="flex flex-wrap gap-2">
							{#each thesis.keywords.split(',') as keyword}
								<span
									class="inline-flex items-center rounded-lg bg-muted px-3 py-1 text-xs font-medium text-muted-foreground border border-border/50"
								>
									{keyword.trim()}
								</span>
							{/each}
						</div>
					</div>
				{/if}
			</div>
		</div>

		<Dialog.Footer class="border-t border-border/40 bg-muted/20 px-6 p-7 sm:justify-between">
			<p class="text-xs text-muted-foreground self-center">ID: {thesis.id.split('-')[0]}...</p>
			<div class="flex items-center gap-3">
				<Button variant="outline" onclick={() => (isViewOpen = false)}>Close</Button>
				<Button onclick={handleDownload} class="shadow-md">
					<Download class="mr-2 h-4 w-4" /> Download File
				</Button>
			</div>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>

<EditRepository bind:open={isEditOpen} {thesis} />
<DeleteRepository bind:open={isDeleteOpen} {thesis} />
