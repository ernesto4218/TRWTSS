<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageServerData } from './$types';

	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Textarea } from '$lib/components/ui/textarea';
	import { Button } from '$lib/components/ui/button';
	import * as Select from '$lib/components/ui/select/index.js';
	import { Save, FileText, BookMarked, Users, Hash, Upload, X, AlertCircle } from '@lucide/svelte';

	let formData = $state({
		title: '',
		authors: '',
		adviser: '',
		category: '',
		year: new Date().getFullYear().toString(),
		abstract: '',
		keywords: ''
	});

	type FieldName = 'title' | 'category' | 'year' | 'authors' | 'adviser' | 'abstract' | 'file';

	let errors = $state<Record<FieldName, string>>({
		title: '',
		category: '',
		year: '',
		authors: '',
		adviser: '',
		abstract: '',
		file: ''
	});

	let docxFile = $state<File | null>(null);
	let fileInputEl: HTMLInputElement;
	let isDraggingOver = $state(false);

	let { data }: { data: PageServerData } = $props();

	const fieldClasses =
		'h-12 px-4 text-[15px] rounded-xl border-stone-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] placeholder:text-stone-400 focus-visible:ring-[3px] focus-visible:ring-stone-900/8 focus-visible:border-stone-400';
	const errorFieldClasses =
		'h-12 px-4 text-[15px] rounded-xl border-red-300 bg-red-50/40 shadow-[0_1px_2px_rgba(0,0,0,0.04)] placeholder:text-stone-400 focus-visible:ring-[3px] focus-visible:ring-red-500/10 focus-visible:border-red-400';
	const labelClasses = 'text-[13px] font-medium text-stone-600';

	const categories = [
		{ value: 'web-dev', label: 'Web Development' },
		{ value: 'ai-ml', label: 'AI & Machine Learning' },
		{ value: 'data-science', label: 'Data Science' },
		{ value: 'network', label: 'Networking' }
	];

	const categoryLabel = $derived(
		categories.find((c) => c.value === formData.category)?.label ?? 'Select category'
	);

	const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

	function validateField(field: FieldName) {
		switch (field) {
			case 'title':
				errors.title = formData.title.trim() ? '' : 'Thesis title is required';
				break;
			case 'category':
				errors.category = formData.category ? '' : 'Select a category';
				break;
			case 'year': {
				const yearNum = Number(formData.year);
				errors.year =
					formData.year.trim() && yearNum >= 1900 && yearNum <= 2100 ? '' : 'Enter a valid year';
				break;
			}
			case 'authors':
				errors.authors = formData.authors.trim() ? '' : 'At least one author is required';
				break;
			case 'adviser':
				errors.adviser = formData.adviser.trim() ? '' : 'Adviser name is required';
				break;
			case 'abstract':
				errors.abstract = formData.abstract.trim() ? '' : 'Abstract is required';
				break;
			case 'file':
				errors.file = docxFile ? '' : 'Upload the thesis document';
				break;
		}
	}

	function validateAll() {
		(
			['title', 'category', 'year', 'authors', 'adviser', 'abstract', 'file'] as FieldName[]
		).forEach(validateField);
		return Object.values(errors).every((e) => e === '');
	}

	function acceptDocx(f: File | undefined | null) {
		if (!f) return;
		const isDocx = f.type === DOCX_MIME || f.name.toLowerCase().endsWith('.docx');
		if (!isDocx) {
			errors.file = 'Only .docx files are accepted';
			return;
		}
		docxFile = f;
		errors.file = '';
	}

	function handleFileChange(e: Event) {
		const target = e.target as HTMLInputElement;
		acceptDocx(target.files?.[0]);
	}

	function clearFile() {
		docxFile = null;
		fileInputEl.value = '';
	}

	function handleDrop(e: DragEvent) {
		e.preventDefault();
		isDraggingOver = false;
		acceptDocx(e.dataTransfer?.files?.[0]);
	}

	function handleDragOver(e: DragEvent) {
		e.preventDefault();
		isDraggingOver = true;
	}

	function handleDragLeave() {
		isDraggingOver = false;
	}

	function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		const valid = validateAll();
		if (!valid) return;
		console.log('Submitting research data:', formData, docxFile);
		// Add your Cloudflare D1 insertion logic here
	}
</script>

<main class="flex w-full justify-center bg-stone-50 p-6 sm:p-10 rounded-tl-4xl">
	<div class="w-full max-w-3xl">
		<!-- Header -->
		<div class="mb-10 flex items-start justify-between">
			<div class="flex items-center gap-4">
				<div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-900 shadow-sm">
					<BookMarked class="h-5 w-5 text-stone-50" />
				</div>
				<div>
					<h1 class="text-2xl font-semibold tracking-tight text-stone-900">Register new thesis</h1>
					<p class="mt-0.5 text-[15px] text-stone-500">
						Add a completed research record to the repository
					</p>
				</div>
			</div>
		</div>

		<form
			onsubmit={handleSubmit}
			class="space-y-1 rounded-3xl border border-stone-200 bg-white p-2 shadow-[0_1px_3px_rgba(0,0,0,0.06)] sm:p-3"
		>
			<!-- Section: Identity -->
			<section class="rounded-2xl p-5 sm:p-6">
				<h2 class="mb-5 text-[15px] font-semibold text-stone-900">Identity</h2>

				<div class="space-y-5">
					<div class="space-y-2">
						<Label for="title" class={labelClasses}>Thesis title</Label>
						<Input
							id="title"
							bind:value={formData.title}
							onblur={() => validateField('title')}
							placeholder="Enter the full research title…"
							class={errors.title ? errorFieldClasses : fieldClasses}
							aria-invalid={!!errors.title}
						/>
						{#if errors.title}
							<p class="flex items-center gap-1.5 text-[13px] text-red-600">
								<AlertCircle class="h-3.5 w-3.5" />
								{errors.title}
							</p>
						{/if}
					</div>

					<div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
						<div class="space-y-2">
							<Label for="category" class={labelClasses}>Category</Label>
							<Select.Root
								type="single"
								bind:value={formData.category}
								onValueChange={() => validateField('category')}
							>
								<Select.Trigger
									id="category"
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
								<p class="flex items-center gap-1.5 text-[13px] text-red-600">
									<AlertCircle class="h-3.5 w-3.5" />
									{errors.category}
								</p>
							{/if}
						</div>
						<div class="space-y-2">
							<Label for="year" class={labelClasses}>Year completed</Label>
							<Input
								id="year"
								type="number"
								bind:value={formData.year}
								onblur={() => validateField('year')}
								placeholder="2026"
								class={errors.year ? errorFieldClasses : fieldClasses}
								aria-invalid={!!errors.year}
							/>
							{#if errors.year}
								<p class="flex items-center gap-1.5 text-[13px] text-red-600">
									<AlertCircle class="h-3.5 w-3.5" />
									{errors.year}
								</p>
							{/if}
						</div>
					</div>
				</div>
			</section>

			<div class="mx-5 h-px bg-stone-100"></div>

			<!-- Section: People -->
			<section class="rounded-2xl p-5 sm:p-6">
				<h2 class="mb-5 flex items-center gap-2 text-[15px] font-semibold text-stone-900">
					<Users class="h-4 w-4 text-stone-400" />
					People
				</h2>

				<div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
					<div class="space-y-2">
						<Label for="authors" class={labelClasses}>Authors</Label>
						<Input
							id="authors"
							bind:value={formData.authors}
							onblur={() => validateField('authors')}
							placeholder="e.g. Dela Cruz, Santos"
							class={errors.authors ? errorFieldClasses : fieldClasses}
							aria-invalid={!!errors.authors}
						/>
						{#if errors.authors}
							<p class="flex items-center gap-1.5 text-[13px] text-red-600">
								<AlertCircle class="h-3.5 w-3.5" />
								{errors.authors}
							</p>
						{:else}
							<p class="text-[13px] text-stone-400">Separate multiple authors with commas</p>
						{/if}
					</div>
					<div class="space-y-2">
						<Label for="adviser" class={labelClasses}>Adviser</Label>
						<Input
							id="adviser"
							bind:value={formData.adviser}
							onblur={() => validateField('adviser')}
							placeholder="Faculty name"
							class={errors.adviser ? errorFieldClasses : fieldClasses}
							aria-invalid={!!errors.adviser}
						/>
						{#if errors.adviser}
							<p class="flex items-center gap-1.5 text-[13px] text-red-600">
								<AlertCircle class="h-3.5 w-3.5" />
								{errors.adviser}
							</p>
						{/if}
					</div>
				</div>
			</section>

			<div class="mx-5 h-px bg-stone-100"></div>

			<!-- Section: Content -->
			<section class="rounded-2xl p-5 sm:p-6">
				<h2 class="mb-5 text-[15px] font-semibold text-stone-900">Content</h2>

				<div class="space-y-5">
					<div class="space-y-2">
						<div class="flex items-baseline justify-between">
							<Label for="abstract" class={labelClasses}>Abstract</Label>
							<span class="text-[12px] text-stone-400">{formData.abstract.length} characters</span>
						</div>
						<Textarea
							id="abstract"
							bind:value={formData.abstract}
							onblur={() => validateField('abstract')}
							placeholder="Paste the research abstract here…"
							class={`min-h-36 rounded-xl px-4 py-3 text-[15px] shadow-[0_1px_2px_rgba(0,0,0,0.04)] placeholder:text-stone-400 focus-visible:ring-[3px] ${errors.abstract ? 'border-red-300 bg-red-50/40 focus-visible:ring-red-500/10 focus-visible:border-red-400' : 'border-stone-200 bg-white focus-visible:ring-stone-900/8 focus-visible:border-stone-400'}`}
						/>
						{#if errors.abstract}
							<p class="flex items-center gap-1.5 text-[13px] text-red-600">
								<AlertCircle class="h-3.5 w-3.5" />
								{errors.abstract}
							</p>
						{/if}
					</div>

					<div class="space-y-2">
						<Label for="keywords" class={`flex items-center gap-1.5 ${labelClasses}`}>
							<Hash class="h-3.5 w-3.5" />
							Keywords
						</Label>
						<Input
							id="keywords"
							bind:value={formData.keywords}
							placeholder="e.g. Svelte 5, Cloudflare, AI"
							class={fieldClasses}
						/>
					</div>
				</div>
			</section>

			<div class="mx-5 h-px bg-stone-100"></div>

			<!-- Section: Document -->
			<section class="rounded-2xl p-5 sm:p-6">
				<h2 class="mb-5 text-[15px] font-semibold text-stone-900">Document</h2>

				<div class="space-y-2">
					<Label for="docx" class={labelClasses}>Full thesis (.docx)</Label>

					<input
						bind:this={fileInputEl}
						id="docx"
						type="file"
						accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
						class="hidden"
						onchange={handleFileChange}
					/>

					{#if docxFile}
						<div
							class="flex h-12 items-center justify-between rounded-xl border border-stone-200 bg-white px-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
						>
							<div class="flex items-center gap-2.5 text-[15px] text-stone-700">
								<FileText class="h-4 w-4 text-stone-400" />
								<span class="truncate">{docxFile.name}</span>
							</div>
							<button
								type="button"
								onclick={clearFile}
								class="text-stone-400 transition-colors hover:text-stone-700"
								aria-label="Remove file"
							>
								<X class="h-4 w-4" />
							</button>
						</div>
					{:else}
						<button
							type="button"
							onclick={() => fileInputEl.click()}
							ondrop={handleDrop}
							ondragover={handleDragOver}
							ondragleave={handleDragLeave}
							onblur={() => validateField('file')}
							class={`flex h-24 w-full flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed px-4 text-[15px] font-medium transition-colors ${
								isDraggingOver
									? 'border-stone-400 bg-stone-100 text-stone-700'
									: errors.file
										? 'border-red-300 bg-red-50/40 text-red-600 hover:border-red-400'
										: 'border-stone-300 bg-stone-50 text-stone-500 hover:border-stone-400 hover:bg-stone-100 hover:text-stone-700'
							}`}
						>
							<Upload class="h-4 w-4" />
							<span>Drop a .docx file or click to browse</span>
						</button>
						{#if errors.file}
							<p class="flex items-center gap-1.5 text-[13px] text-red-600">
								<AlertCircle class="h-3.5 w-3.5" />
								{errors.file}
							</p>
						{/if}
					{/if}
				</div>
			</section>
		</form>

		<!-- Actions -->
		<div class="mt-6 flex justify-end gap-3">
			<Button type="button" variant="ghost" class="h-11 px-5 text-[15px] text-stone-600"
				>Discard</Button
			>
			<Button
				type="submit"
				class="h-11 gap-2 rounded-xl bg-stone-900 px-6 text-[15px] font-medium shadow-sm hover:bg-stone-800"
				onclick={handleSubmit}
			>
				<Save class="h-4 w-4" />
				Save to repository
			</Button>
		</div>
	</div>
</main>
