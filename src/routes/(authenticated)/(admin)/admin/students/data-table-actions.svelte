<script lang="ts">
	import EllipsisIcon from '@lucide/svelte/icons/ellipsis';
	import { Button } from '$lib/components/ui/button/index.js';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu/index.js';
	import * as Dialog from '$lib/components/ui/dialog/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Label } from '$lib/components/ui/label/index.js';
	import { Switch } from '$lib/components/ui/switch/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import { toast } from 'svelte-sonner';
	import type { Account } from './account';
	import { LoaderCircle } from '@lucide/svelte';

	let { account }: { account: Account } = $props();

	let viewOpen = $state(false);
	let editOpen = $state(false);
	let isSaving = $state(false);

	// Local editable copy so we don't mutate the row directly
	let editName = $derived(account.name);
	let editEmail = $derived(account.email);
	let editActive = $derived(account.status === 'Active');

	function openEdit() {
		// reset fields to current values each time the dialog opens
		editName = account.name;
		editEmail = account.email;
		editActive = account.status === 'Active';
		editOpen = true;
	}

	async function handleSave() {
		if (isSaving) return;

		if (!editName.trim()) {
			toast.error('Name is required.');
			return;
		}

		isSaving = true;

		const payload = {
			id: account.id,
			name: editName,
			email: editEmail,
			active: editActive ? 'Active' : 'Inactive' // Convert boolean to string
		};
		try {
			const res = await fetch('/api/admin/edit-student-account', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify(payload)
			});

			const result = await res.json();

			if (!res.ok) {
				//@ts-ignore
				if (result.errors) {
					//@ts-ignore
					toast.error('Something went wrong. ', result.error);
				} else {
					toast.error('Something went wrong. Please try again.');
				}
				return;
			}

			toast.success(`Student information edited successfully.`);
			editOpen = false;
		} catch (err) {
			toast.error('Network error. Could not connect to the server.');
			console.error('Failed to add keyword:', err);
		} finally {
			isSaving = false;
		}
	}
</script>

<DropdownMenu.Root>
	<DropdownMenu.Trigger>
		{#snippet child({ props })}
			<Button {...props} variant="ghost" size="icon" class="relative size-8 p-0">
				<span class="sr-only">Open menu</span>
				<EllipsisIcon />
			</Button>
		{/snippet}
	</DropdownMenu.Trigger>
	<DropdownMenu.Content>
		<DropdownMenu.Group>
			<DropdownMenu.Label>Actions</DropdownMenu.Label>
			<DropdownMenu.Item onclick={() => navigator.clipboard.writeText(account.id)}>
				Copy account ID
			</DropdownMenu.Item>
		</DropdownMenu.Group>
		<DropdownMenu.Separator />
		<DropdownMenu.Item onclick={() => (viewOpen = true)}>View account</DropdownMenu.Item>
		<DropdownMenu.Item onclick={openEdit}>Edit account</DropdownMenu.Item>
	</DropdownMenu.Content>
</DropdownMenu.Root>

<!-- ========================= -->
<!-- VIEW DIALOG -->
<!-- ========================= -->
<Dialog.Root open={viewOpen} onOpenChange={(open) => (viewOpen = open)}>
	<Dialog.Content class="sm:max-w-md">
		<Dialog.Header>
			<Dialog.Title>Account details</Dialog.Title>
			<Dialog.Description>Read-only information for this account.</Dialog.Description>
		</Dialog.Header>

		<div class="grid gap-3 py-2">
			<div class="grid grid-cols-3 items-center gap-4">
				<span class="text-muted-foreground text-sm">Name</span>
				<span class="col-span-2 text-sm">{account.name}</span>
			</div>
			<div class="grid grid-cols-3 items-center gap-4">
				<span class="text-muted-foreground text-sm">Email</span>
				<span class="col-span-2 text-sm">{account.email}</span>
			</div>
			<div class="grid grid-cols-3 items-center gap-4">
				<span class="text-muted-foreground text-sm">Status</span>
				<span class="col-span-2 text-sm">
					<Badge variant={account.status === 'Active' ? 'default' : 'secondary'}>
						{account.status}
					</Badge>
				</span>
			</div>
			<div class="grid grid-cols-3 items-center gap-4">
				<span class="text-muted-foreground text-sm">Created</span>
				<span class="col-span-2 text-sm">
					{new Date(account.createdAt).toLocaleDateString()}
				</span>
			</div>
			<div class="grid grid-cols-3 items-center gap-4">
				<span class="text-muted-foreground text-sm">Updated</span>
				<span class="col-span-2 text-sm">
					{new Date(account.updatedAt).toLocaleDateString()}
				</span>
			</div>
		</div>

		<Dialog.Footer>
			<Button variant="outline" onclick={() => (viewOpen = false)}>Close</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>

<!-- ========================= -->
<!-- EDIT DIALOG -->
<!-- ========================= -->
<Dialog.Root
	open={editOpen}
	onOpenChange={(open) => {
		// Prevent closing while saving
		if (isSaving) return;
		editOpen = open;
	}}
>
	<Dialog.Content class="sm:max-w-md">
		<Dialog.Header>
			<Dialog.Title>Edit account</Dialog.Title>
			<Dialog.Description>Make changes to this account, then save.</Dialog.Description>
		</Dialog.Header>

		<div class="grid gap-4 py-2">
			<div class="grid gap-2">
				<Label for="edit-name">Name</Label>
				<Input id="edit-name" bind:value={editName} disabled={isSaving} />
			</div>
			<div class="grid gap-2">
				<Label for="edit-email">Email</Label>
				<Input disabled id="edit-email" type="email" bind:value={editEmail} />
			</div>
			<div class="flex items-center justify-between rounded-md border p-3">
				<div class="space-y-0.5">
					<Label for="edit-active">Active</Label>
					<p class="text-muted-foreground text-sm">
						{editActive ? 'This account is currently active.' : 'This account is deactivated.'}
					</p>
				</div>
				<Switch id="edit-active" bind:checked={editActive} disabled={isSaving} />
			</div>
		</div>

		<Dialog.Footer>
			<Button
				variant="outline"
				onclick={() => {
					if (!isSaving) editOpen = false;
				}}
				disabled={isSaving}
			>
				Cancel
			</Button>
			<Button onclick={handleSave} disabled={isSaving}>
				{#if isSaving}
					<LoaderCircle class="mr-2 h-4 w-4 animate-spin" />
					Saving...
				{:else}
					Save changes
				{/if}
			</Button>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>
