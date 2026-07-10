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
	import ViewRepository from '$lib/components/dialogs/admin/view-repository.svelte';

	let { thesis }: { thesis: Thesis } = $props();

	// Dialog controls
	let isViewOpen = $state(false);
	let isEditOpen = $state(false);
	let isInfoOpen = $state(false);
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
		<DropdownMenu.Item onclick={() => (isInfoOpen = true)} class="cursor-pointer">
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

<ViewRepository bind:open={isInfoOpen} {thesis} />
<EditRepository bind:open={isEditOpen} {thesis} />
<DeleteRepository bind:open={isDeleteOpen} {thesis} />
