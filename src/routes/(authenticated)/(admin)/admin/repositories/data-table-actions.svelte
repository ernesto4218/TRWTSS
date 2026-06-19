<script lang="ts">
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu/index.js';
	import * as Dialog from '$lib/components/ui/dialog/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Label } from '$lib/components/ui/label/index.js';
	import { Textarea } from '$lib/components/ui/textarea/index.js';
	import * as Select from '$lib/components/ui/select/index.js';
	import {
		MoreHorizontal,
		FileText,
		Download,
		Edit,
		Copy,
		BookMarked,
		Users,
		Hash,
		Save,
		AlertCircle,
		X,
		Upload
	} from '@lucide/svelte';
	import { toast } from 'svelte-sonner';
	import type { Thesis } from './column';

	let { thesis }: { thesis: Thesis } = $props();

	// Dialog controls
	let isViewOpen = $state(false);
	let isEditOpen = $state(false);
	let isSubmitting = $state(false);

	// Form state for editing
	let editForm = $state({
		title: thesis.title,
		authors: thesis.authors,
		adviser: thesis.adviser,
		category: thesis.category,
		year: thesis.year.toString(),
		abstract: thesis.abstract,
		keywords: thesis.keywords || ''
	});

	// File upload state for Edit
	let docxFile = $state<File | null>(null);
	let fileInputEl: HTMLInputElement;
	let isDraggingOver = $state(false);

	const fieldClasses =
		'h-10 px-3 text-[14px] rounded-lg border-stone-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] placeholder:text-stone-400 focus-visible:ring-[3px] focus-visible:ring-stone-900/8 focus-visible:border-stone-400';
	const errorFieldClasses =
		'h-10 px-3 text-[14px] rounded-lg border-red-300 bg-red-50/40 shadow-[0_1px_2px_rgba(0,0,0,0.04)] placeholder:text-stone-400 focus-visible:ring-[3px] focus-visible:ring-red-500/10 focus-visible:border-red-400';
	const labelClasses = 'text-[13px] font-medium text-stone-600';
	const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

	// Validation state
	type FieldName = 'title' | 'category' | 'year' | 'authors' | 'adviser' | 'abstract';
	let errors = $state<Record<FieldName | 'file', string>>({
		title: '',
		category: '',
		year: '',
		authors: '',
		adviser: '',
		abstract: '',
		file: ''
	});

	const categories = [
		{ value: 'web-dev', label: 'Web Development' },
		{ value: 'ai-ml', label: 'AI & Machine Learning' },
		{ value: 'data-science', label: 'Data Science' },
		{ value: 'network', label: 'Networking' },
		{ value: 'Web Architecture', label: 'Web Architecture' },
		{ value: 'Database Systems', label: 'Database Systems' },
		{ value: 'Artificial Intelligence', label: 'Artificial Intelligence' }
	];

	const categoryLabel = $derived(
		categories.find((c) => c.value === editForm.category)?.label ?? editForm.category
	);

	// --- VALIDATION & FILE LOGIC ---
	function validateField(field: FieldName | 'file') {
		switch (field) {
			case 'title':
				errors.title = editForm.title.trim() ? '' : 'Thesis title is required';
				break;
			case 'category':
				errors.category = editForm.category ? '' : 'Select a category';
				break;
			case 'year': {
				const yearNum = Number(editForm.year);
				errors.year =
					editForm.year.trim() !== '' && yearNum >= 1900 && yearNum <= 2100
						? ''
						: 'Enter a valid year';
				break;
			}
			case 'authors':
				errors.authors = editForm.authors.trim() ? '' : 'At least one author is required';
				break;
			case 'adviser':
				errors.adviser = editForm.adviser.trim() ? '' : 'Adviser name is required';
				break;
			case 'abstract':
				errors.abstract = editForm.abstract.trim() ? '' : 'Abstract is required';
				break;
		}
	}

	function validateAll() {
		(['title', 'category', 'year', 'authors', 'adviser', 'abstract'] as FieldName[]).forEach(
			validateField
		);
		return Object.values(errors).every((e) => e === '');
	}

	function acceptDocx(f: File | undefined | null) {
		if (!f) return;
		const isDocx = f.type === DOCX_MIME || f.name.toLowerCase().endsWith('.docx');
		if (!isDocx) {
			toast.error('Invalid file format. Please upload a .docx file.');
			return;
		}
		docxFile = f;
	}

	function handleFileChange(e: Event) {
		const target = e.target as HTMLInputElement;
		acceptDocx(target.files?.[0]);
	}

	function clearFile() {
		docxFile = null;
		if (fileInputEl) fileInputEl.value = '';
	}

	function handleDrop(e: DragEvent) {
		e.preventDefault();
		isDraggingOver = false;
		acceptDocx(e.dataTransfer?.files?.[0]);
	}

	// --- ACTION HANDLERS ---
	function copyId() {
		navigator.clipboard.writeText(thesis.id);
		toast.success('Thesis ID copied to clipboard');
	}

	function handleDownload() {
		const toastId = toast.loading(`Preparing download for ${thesis.fileName}...`);
		setTimeout(() => toast.success('Download complete!', { id: toastId }), 1500);
	}

	async function handleSave(e: SubmitEvent) {
		e.preventDefault();

		if (!validateAll()) {
			toast.error('Please fix the errors in the form.');
			return;
		}

		isSubmitting = true;
		const toastId = toast.loading('Saving changes...');

		try {
			// In a real scenario:
			// const body = new FormData();
			// body.append('title', editForm.title); ...
			// if (docxFile) body.append('file', docxFile);
			// await fetch(`/api/admin/repository/${thesis.id}`, { method: 'PUT', body });

			await new Promise((resolve) => setTimeout(resolve, 1000));

			toast.success('Thesis updated successfully!', { id: toastId });
			isEditOpen = false;
		} catch (error) {
			toast.error('Failed to save changes. Please try again.', { id: toastId });
		} finally {
			isSubmitting = false;
		}
	}
</script>

<!-- Row Actions Dropdown -->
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
		<DropdownMenu.Label class="text-xs font-semibold text-muted-foreground uppercase tracking-wider"
			>Actions</DropdownMenu.Label
		>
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
			<Download class="mr-2 h-4 w-4 text-muted-foreground" /> Download PDF
		</DropdownMenu.Item>
	</DropdownMenu.Content>
</DropdownMenu.Root>

<!-- VIEW DIALOG (Kept as is, beautiful read-only layout) -->
<Dialog.Root bind:open={isViewOpen}>
	<Dialog.Content class="flex  w-full min-w-xl flex-col gap-0 overflow-hidden p-0">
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
					<Dialog.Title class="text-xl font-bold tracking-tight leading-tight"
						>{thesis.title}</Dialog.Title
					>
					<div class="flex items-center gap-3 mt-2 text-sm">
						<span
							class="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary"
							>{thesis.year}</span
						>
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
						><Users class="h-3.5 w-3.5" /> Authors</Label
					>
					<p class="text-sm font-medium">{thesis.authors}</p>
				</div>
				<div class="space-y-1.5">
					<Label
						class="text-xs font-bold tracking-wider text-muted-foreground uppercase flex items-center gap-1.5"
						><Users class="h-3.5 w-3.5" /> Adviser</Label
					>
					<p class="text-sm font-medium">{thesis.adviser}</p>
				</div>
			</div>

			<div class="space-y-4">
				<div class="space-y-2">
					<Label class="text-xs font-bold tracking-wider text-muted-foreground uppercase"
						>Abstract</Label
					>
					<p class="text-sm text-foreground/90 bg-muted/20 p-4 rounded-xl border border-border/30">
						{thesis.abstract}
					</p>
				</div>
				{#if thesis.keywords}
					<div class="space-y-2">
						<Label
							class="text-xs font-bold tracking-wider text-muted-foreground uppercase flex items-center gap-1"
							><Hash class="h-3.5 w-3.5" /> Keywords</Label
						>
						<div class="flex flex-wrap gap-2">
							{#each thesis.keywords.split(',') as keyword}
								<span
									class="inline-flex items-center rounded-lg bg-muted px-3 py-1 text-xs font-medium text-muted-foreground border border-border/50"
									>{keyword.trim()}</span
								>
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
				<Button onclick={handleDownload} class="shadow-md"
					><Download class="mr-2 h-4 w-4" /> Download File</Button
				>
			</div>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>

<!-- PREMIUM EDIT DIALOG (1:1 Match with Add Repository) -->
<Dialog.Root bind:open={isEditOpen}>
	<Dialog.Content class="flex max-h-[85vh] w-full min-w-xl flex-col gap-0 overflow-hidden p-0">
		<Dialog.Header class="flex-shrink-0 border-b border-stone-100 px-5 py-4 text-left">
			<div class="flex items-center gap-3">
				<div class="flex h-9 w-9 items-center justify-center rounded-lg bg-stone-900 shadow-sm">
					<Edit class="h-4 w-4 text-stone-50" />
				</div>
				<div>
					<Dialog.Title class="text-base font-semibold tracking-tight text-stone-900">
						Edit Thesis Record
					</Dialog.Title>
					<Dialog.Description class="text-[13px] text-stone-500">
						Update the metadata or replace the document for this entry
					</Dialog.Description>
				</div>
			</div>
		</Dialog.Header>

		<form onsubmit={handleSave} class="flex flex-1 flex-col overflow-hidden">
			<div class="flex-1 space-y-6 overflow-y-auto px-5 py-5">
				<div class="space-y-3">
					<h2 class="text-[12px] font-semibold tracking-wide text-stone-400 uppercase">Identity</h2>

					<div class="space-y-1.5">
						<Label for="edit-title" class={labelClasses}>Thesis title</Label>
						<Input
							id="edit-title"
							bind:value={editForm.title}
							onblur={() => validateField('title')}
							placeholder="Enter the full research title…"
							class={errors.title ? errorFieldClasses : fieldClasses}
							aria-invalid={!!errors.title}
						/>
						{#if errors.title}
							<p class="flex items-center gap-1 text-[12px] text-red-600">
								<AlertCircle class="h-3 w-3" />
								{errors.title}
							</p>
						{/if}
					</div>

					<div class="grid grid-cols-2 gap-3">
						<div class="space-y-1.5">
							<Label for="edit-category" class={labelClasses}>Category</Label>
							<Select.Root
								type="single"
								bind:value={editForm.category}
								onValueChange={() => validateField('category')}
							>
								<Select.Trigger
									id="edit-category"
									class={`w-full ${errors.category ? errorFieldClasses : fieldClasses}`}
								>
									{categoryLabel}
								</Select.Trigger>
								<Select.Content>
									{#each categories as c (c.value)}
										<Select.Item value={c.value}>{c.label}</Select.Item>
									{/each}
								</Select.Content>
							</Select.Root>
							{#if errors.category}
								<p class="flex items-center gap-1 text-[12px] text-red-600">
									<AlertCircle class="h-3 w-3" />
									{errors.category}
								</p>
							{/if}
						</div>
						<div class="space-y-1.5">
							<Label for="edit-year" class={labelClasses}>Year</Label>
							<Input
								id="edit-year"
								type="number"
								bind:value={editForm.year}
								onblur={() => validateField('year')}
								placeholder="2026"
								class={errors.year ? errorFieldClasses : fieldClasses}
								aria-invalid={!!errors.year}
							/>
							{#if errors.year}
								<p class="flex items-center gap-1 text-[12px] text-red-600">
									<AlertCircle class="h-3 w-3" />
									{errors.year}
								</p>
							{/if}
						</div>
					</div>
				</div>

				<div class="space-y-3">
					<h2
						class="flex items-center gap-1.5 text-[12px] font-semibold tracking-wide text-stone-400 uppercase"
					>
						<Users class="h-3 w-3" />
						People
					</h2>

					<div class="grid grid-cols-2 gap-3">
						<div class="space-y-1.5">
							<Label for="edit-authors" class={labelClasses}>Authors</Label>
							<Input
								id="edit-authors"
								bind:value={editForm.authors}
								onblur={() => validateField('authors')}
								placeholder="Dela Cruz, Santos"
								class={errors.authors ? errorFieldClasses : fieldClasses}
								aria-invalid={!!errors.authors}
							/>
							{#if errors.authors}
								<p class="flex items-center gap-1 text-[12px] text-red-600">
									<AlertCircle class="h-3 w-3" />
									{errors.authors}
								</p>
							{/if}
						</div>
						<div class="space-y-1.5">
							<Label for="edit-adviser" class={labelClasses}>Adviser</Label>
							<Input
								id="edit-adviser"
								bind:value={editForm.adviser}
								onblur={() => validateField('adviser')}
								placeholder="Faculty name"
								class={errors.adviser ? errorFieldClasses : fieldClasses}
								aria-invalid={!!errors.adviser}
							/>
							{#if errors.adviser}
								<p class="flex items-center gap-1 text-[12px] text-red-600">
									<AlertCircle class="h-3 w-3" />
									{errors.adviser}
								</p>
							{/if}
						</div>
					</div>
				</div>

				<div class="space-y-3">
					<h2 class="text-[12px] font-semibold tracking-wide text-stone-400 uppercase">Content</h2>

					<div class="space-y-1.5">
						<div class="flex items-baseline justify-between">
							<Label for="edit-abstract" class={labelClasses}>Abstract</Label>
							<span class="text-[11px] text-stone-400">{editForm.abstract.length} chars</span>
						</div>
						<Textarea
							id="edit-abstract"
							bind:value={editForm.abstract}
							onblur={() => validateField('abstract')}
							placeholder="Paste the research abstract here…"
							class={`min-h-24 rounded-lg px-3 py-2 text-[14px] shadow-[0_1px_2px_rgba(0,0,0,0.04)] placeholder:text-stone-400 focus-visible:ring-[3px] ${errors.abstract ? 'border-red-300 bg-red-50/40 focus-visible:ring-red-500/10 focus-visible:border-red-400' : 'border-stone-200 bg-white focus-visible:ring-stone-900/8 focus-visible:border-stone-400'}`}
						/>
						{#if errors.abstract}
							<p class="flex items-center gap-1 text-[12px] text-red-600">
								<AlertCircle class="h-3 w-3" />
								{errors.abstract}
							</p>
						{/if}
					</div>

					<div class="space-y-1.5">
						<Label for="edit-keywords" class={`flex items-center gap-1 ${labelClasses}`}>
							<Hash class="h-3 w-3" />
							Keywords
						</Label>
						<Input
							id="edit-keywords"
							bind:value={editForm.keywords}
							placeholder="Svelte 5, Cloudflare, AI"
							class={fieldClasses}
						/>
					</div>
				</div>

				<div class="space-y-3">
					<h2 class="text-[12px] font-semibold tracking-wide text-stone-400 uppercase">Document</h2>

					{#if !docxFile}
						<div
							class="mb-3 flex h-10 items-center justify-between rounded-lg border border-stone-200 bg-stone-50 px-3"
						>
							<div class="flex items-center gap-2 text-[14px] text-stone-500">
								<FileText class="h-3.5 w-3.5 text-stone-400" />
								<span class="text-[12px] font-semibold uppercase tracking-wide text-stone-400"
									>Current:</span
								>
								<span class="max-w-[200px] truncate">{thesis.fileName}</span>
							</div>
						</div>
					{/if}

					<input
						bind:this={fileInputEl}
						id="docx-edit"
						type="file"
						accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
						class="hidden"
						onchange={handleFileChange}
					/>

					{#if docxFile}
						<div
							class="flex h-10 items-center justify-between rounded-lg border border-stone-200 bg-white px-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
						>
							<div class="flex items-center gap-2 text-[14px] text-stone-700">
								<FileText class="h-3.5 w-3.5 text-stone-400" />
								<span class="max-w-[280px] truncate">{docxFile.name}</span>
							</div>
							<button
								type="button"
								onclick={clearFile}
								class="text-stone-400 transition-colors hover:text-stone-700"
								aria-label="Remove file"
							>
								<X class="h-3.5 w-3.5" />
							</button>
						</div>
					{:else}
						<button
							type="button"
							onclick={() => fileInputEl.click()}
							ondrop={handleDrop}
							ondragover={(e) => {
								e.preventDefault();
								isDraggingOver = true;
							}}
							ondragleave={() => (isDraggingOver = false)}
							class={`flex h-16 w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed px-3 text-[13px] font-medium transition-colors ${
								isDraggingOver
									? 'border-stone-400 bg-stone-100 text-stone-700'
									: 'border-stone-300 bg-stone-50 text-stone-500 hover:border-stone-400 hover:bg-stone-100 hover:text-stone-700'
							}`}
						>
							<Upload class="h-3.5 w-3.5" />
							<span>Drop a .docx file or click to replace</span>
						</button>
					{/if}
				</div>
			</div>

			<div
				class="flex flex-shrink-0 justify-end gap-2 border-t border-stone-100 bg-stone-50/60 px-5 py-3"
			>
				<Button
					type="button"
					variant="ghost"
					class="h-9 px-4 text-[14px] text-stone-600"
					onclick={() => {
						isEditOpen = false;
						editForm = {
							title: thesis.title,
							authors: thesis.authors,
							adviser: thesis.adviser,
							category: thesis.category,
							year: thesis.year.toString(),
							abstract: thesis.abstract,
							keywords: thesis.keywords || ''
						};
						clearFile();
					}}
					disabled={isSubmitting}
				>
					Cancel
				</Button>
				<Button
					type="submit"
					class="h-9 gap-1.5 rounded-lg bg-stone-900 px-4 text-[14px] font-medium shadow-sm hover:bg-stone-800 disabled:opacity-60"
					disabled={isSubmitting}
				>
					<Save class="h-3.5 w-3.5" />
					{isSubmitting ? 'Saving…' : 'Save'}
				</Button>
			</div>
		</form>
	</Dialog.Content>
</Dialog.Root>
