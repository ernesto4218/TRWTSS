<script lang="ts">
	import * as Dialog from '$lib/components/ui/dialog/index.js';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Textarea } from '$lib/components/ui/textarea';
	import { Button } from '$lib/components/ui/button';
	import * as Select from '$lib/components/ui/select/index.js';
	import { Save, FileText, BookMarked, Users, Hash, Upload, X, AlertCircle } from '@lucide/svelte';
	import { toast } from 'svelte-sonner';
	import { Badge } from '$lib/components/ui/badge';
	import * as RadioGroup from '$lib/components/ui/radio-group/index.js';
	import { programs } from '$lib/constants';
	import { Switch } from '$lib/components/ui/switch';

	// --- Props ---
	// Pass the existing thesis record to pre-populate the form.
	type Thesis = {
		id: string;
		title: string;
		program: string;
		authors: string;
		adviser: string;
		categoryId: string;
		year: number | string;
		abstract: string;
		limitations: string;
		introduction: string;
		keywords: string[] | { id: string; name: string }[];
		fileKey?: string;
		fileName?: string;
		active: boolean;
	};

	let {
		thesis,
		open = $bindable(false),
		onUpdated
	}: {
		thesis: Thesis;
		open?: boolean;
		onUpdated?: (updated: Thesis) => void;
	} = $props();

	// --- Local state ---
	let categorySearch = $derived('');
	let keywordSearch = $derived('');

	let formData = $state({
		title: thesis.title,
		program: thesis.program,
		authors: thesis.authors,
		adviser: thesis.adviser,
		category: thesis.categoryId,
		year: String(thesis.year),
		abstract: thesis.abstract,
		limitations: thesis.limitations,
		introduction: thesis.introduction,
		keywords: thesis.keywords.map((k: any) => (typeof k === 'string' ? k : k.id)),
		active: thesis.active
	});

	type FieldName =
		| 'title'
		| 'program'
		| 'category'
		| 'year'
		| 'authors'
		| 'adviser'
		| 'abstract'
		| 'limitations'
		| 'introduction'
		| 'file';

	let errors = $state<Record<FieldName, string>>({
		title: '',
		program: '',
		category: '',
		year: '',
		authors: '',
		adviser: '',
		abstract: '',
		introduction: '',
		limitations: '',
		file: ''
	});

	// null  = keep existing file
	// File  = user chose a replacement
	let replacementFile = $state<File | null>(null);
	let keepExistingFile = $state(true); // true as long as user hasn't explicitly replaced/removed
	let fileInputEl: HTMLInputElement;
	let isDraggingOver = $state(false);

	let isSubmitting = $state(false);
	let submitError = $state('');

	let categories = $state<{ value: string; label: string }[]>([]);
	let availableKeywords = $state<{ id: string; name: string }[]>([]);

	const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

	const fieldClasses =
		'h-10 px-3 text-[14px] rounded-lg border-stone-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] placeholder:text-stone-400 focus-visible:ring-[3px] focus-visible:ring-stone-900/8 focus-visible:border-stone-400';
	const errorFieldClasses =
		'h-10 px-3 text-[14px] rounded-lg border-red-300 bg-red-50/40 shadow-[0_1px_2px_rgba(0,0,0,0.04)] placeholder:text-stone-400 focus-visible:ring-[3px] focus-visible:ring-red-500/10 focus-visible:border-red-400';
	const labelClasses = 'text-[13px] font-medium text-stone-600';

	const categoryLabel = $derived(
		categories.find((c) => c.value === formData.category)?.label ?? 'Select category'
	);

	// --- Keyword helpers ---
	function removeKeyword(kwId: string) {
		formData.keywords = formData.keywords.filter((k) => k !== kwId);
	}

	function getKeywordName(id: string) {
		const found = availableKeywords.find((k) => k.id === id);
		return found ? found.name : id;
	}

	// --- Validation ---
	function validateField(field: FieldName) {
		switch (field) {
			case 'title':
				errors.title = formData.title.trim() ? '' : 'Thesis title is required';
				break;
			case 'program':
				errors.program = formData.program.trim() ? '' : 'Thesis program is required';
				break;
			case 'category':
				errors.category = formData.category ? '' : 'Select a category';
				break;
			case 'year': {
				const yearNum = Number(formData.year);
				errors.year =
					String(formData.year).trim() !== '' && yearNum >= 1900 && yearNum <= 2100
						? ''
						: 'Enter a valid year';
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
			case 'introduction':
				errors.introduction = formData.introduction.trim() ? '' : 'Introduction is required';
				break;
			case 'limitations':
				errors.limitations = formData.limitations.trim() ? '' : 'Limitations is required';
				break;
			case 'file':
				// File is optional on edit — the existing file is kept unless replaced.
				errors.file = '';
				break;
		}
	}

	function validateAll() {
		(
			[
				'title',
				'program',
				'category',
				'year',
				'authors',
				'adviser',
				'introduction',
				'limitations',
				'abstract'
			] as FieldName[]
		).forEach(validateField);
		return Object.values(errors).every((e) => e === '');
	}

	// --- File handling ---
	function acceptDocx(f: File | undefined | null) {
		if (!f) return;
		const isDocx = f.type === DOCX_MIME || f.name.toLowerCase().endsWith('.docx');
		if (!isDocx) {
			errors.file = 'Only .docx files are accepted';
			return;
		}
		if (f.size === 0) {
			errors.file = 'The uploaded file is empty';
			return;
		}
		if (f.size > 25 * 1024 * 1024) {
			errors.file = 'File exceeds the 25 MB limit';
			return;
		}
		replacementFile = f;
		keepExistingFile = false;
		errors.file = '';
	}

	function handleFileChange(e: Event) {
		acceptDocx((e.target as HTMLInputElement).files?.[0]);
	}

	function clearReplacementFile() {
		replacementFile = null;
		keepExistingFile = true; // revert to keeping the original
		if (fileInputEl) fileInputEl.value = '';
		errors.file = '';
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

	// --- Submit ---
	async function handleSubmit(e: SubmitEvent) {
		e.preventDefault();
		submitError = '';

		if (!validateAll()) return;

		isSubmitting = true;

		try {
			const body = new FormData();
			body.append('id', thesis.id);
			body.append('title', formData.title);
			body.append('program', formData.program);
			body.append('authors', formData.authors);
			body.append('adviser', formData.adviser);
			body.append('category', formData.category);
			body.append('year', formData.year);
			body.append('abstract', formData.abstract);
			body.append('introduction', formData.introduction);
			body.append('limitations', formData.limitations);
			body.append('keywords', formData.keywords.join(','));
			body.append('active', String(formData.active));

			if (replacementFile) {
				body.append('file', replacementFile);
			}
			// If no replacementFile, backend keeps the existing file.

			const res = await fetch(`/api/admin/edit-repository`, {
				method: 'PUT',
				body
			});

			const result = await res.json();

			if (!res.ok) {
				//@ts-ignore
				if (result.errors) {
					//@ts-ignore
					errors = { ...errors, ...result.errors };
					submitError = 'Please fix the highlighted fields.';
					toast.error(submitError);
				} else {
					//@ts-ignore
					submitError = result.message ?? 'Something went wrong. Please try again.';
					toast.error(submitError);
				}
				return;
			}

			toast.success('Thesis record updated');
			//@ts-ignore
			onUpdated?.(result.thesis);
			open = false;
		} catch (err) {
			console.error('Failed to update thesis:', err);
			submitError = 'Could not reach the server. Check your connection and try again.';
			toast.error(submitError);
		} finally {
			isSubmitting = false;
		}
	}

	// --- Metadata ---
	async function fetchMetadata() {
		try {
			const res = await fetch('/api/admin/get-metadata', { method: 'GET' });
			const result = await res.json();

			if (!res.ok) {
				toast.error('Failed to load metadata.');
				return;
			}

			//@ts-ignore
			categories = result.categories.map((c: { id: string; name: string }) => ({
				value: c.id,
				label: c.name
			}));
			//@ts-ignore
			availableKeywords = result.keywords;
		} catch {
			toast.error('Could not reach the server. Check your connection and try again.');
		}
	}

	$effect(() => {
		if (open && categories.length === 0) {
			fetchMetadata();
		}
	});

	// Reset form to original thesis values whenever the dialog opens.
	$effect(() => {
		if (open) {
			formData = {
				title: thesis.title,
				program: thesis.program,
				authors: thesis.authors,
				adviser: thesis.adviser,
				category: thesis.categoryId,
				year: String(thesis.year),
				abstract: thesis.abstract,
				limitations: thesis.limitations,
				introduction: thesis.introduction,
				keywords: thesis.keywords.map((k: any) => (typeof k === 'string' ? k : k.id)),
				active: thesis.active
			};
			replacementFile = null;
			keepExistingFile = true;
			submitError = '';
			errors = {
				title: '',
				program: '',
				category: '',
				year: '',
				authors: '',
				adviser: '',
				abstract: '',
				limitations: '',
				introduction: '',
				file: ''
			};
		}
	});

	let filteredCategories = $derived(
		categories.filter((c) => c.label.toLowerCase().includes(categorySearch.toLowerCase()))
	);

	let filteredKeywords = $derived(
		availableKeywords.filter(
			(kw) =>
				!formData.keywords.includes(kw.id) &&
				kw.name.toLowerCase().includes(keywordSearch.toLowerCase())
		)
	);

	// Display label for the current file state
	const currentFileName = $derived(
		replacementFile ? replacementFile.name : (thesis.fileName ?? thesis.fileKey ?? '')
	);
</script>

<Dialog.Root bind:open>
	<Dialog.Content class="flex max-h-[85vh] w-full min-w-xl flex-col gap-0 overflow-hidden p-0">
		<Dialog.Header class="shrink-0 border-b border-stone-100 px-5 py-4 text-left">
			<div class="flex items-center gap-3">
				<div class="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500 shadow-sm">
					<BookMarked class="h-4 w-4 text-stone-50" />
				</div>
				<div>
					<Dialog.Title class="text-base font-semibold tracking-tight text-stone-900">
						Edit thesis
					</Dialog.Title>
					<Dialog.Description class="text-[13px] text-stone-500">
						Update the record — unchanged fields stay as-is
					</Dialog.Description>
				</div>
			</div>
		</Dialog.Header>

		<form onsubmit={handleSubmit} class="flex flex-1 flex-col overflow-hidden">
			<div class="flex-1 space-y-6 overflow-y-auto px-5 py-5">
				<!-- Identity -->
				<div class="space-y-3">
					<h2 class="text-[12px] font-semibold tracking-wide text-stone-400 uppercase">Identity</h2>

					<div class="space-y-1.5">
						<Label for="edit-title" class={labelClasses}>Thesis title</Label>
						<Input
							id="edit-title"
							bind:value={formData.title}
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

					<div class="space-y-1.5">
						<Label class={labelClasses}>Program</Label>

						<RadioGroup.Root class="grid grid-cols-2 gap-2" bind:value={formData.program}>
							{#each programs as { id, label }}
								<label
									for={id}
									class="group flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 transition-all duration-150
														{formData.program === id
										? 'border-emerald-600/40 bg-emerald-50/60 text-emerald-800'
										: 'border-stone-200 bg-white text-stone-600 hover:border-stone-300 hover:bg-stone-50'}"
								>
									<div
										class="h-1.5 w-1.5 rounded-full shrink-0 {formData.program === id
											? 'bg-emerald-600'
											: 'bg-transparent'}"
									></div>
									<span class="text-[13px] font-medium leading-none">{label}</span>
									<RadioGroup.Item {id} value={id} class="sr-only" />
								</label>
							{/each}
						</RadioGroup.Root>

						{#if errors.program}
							<p class="flex items-center gap-1 text-[12px] text-red-600">
								<AlertCircle class="h-3 w-3" />
								{errors.program}
							</p>
						{/if}
					</div>

					<div class="grid grid-cols-2 gap-3">
						<div class="space-y-1.5">
							<Label for="edit-category" class={labelClasses}>Category</Label>
							<Select.Root
								type="single"
								bind:value={formData.category}
								onValueChange={() => validateField('category')}
							>
								<Select.Trigger
									id="edit-category"
									class={`w-full ${errors.category ? errorFieldClasses : fieldClasses}`}
								>
									{categoryLabel}
								</Select.Trigger>
								<Select.Content class="max-h-60 overflow-y-auto">
									<div class="sticky top-0 z-10 border-b border-stone-100 bg-white p-2">
										<Input
											placeholder="Search categories..."
											bind:value={categorySearch}
											class="h-8 text-[13px] shadow-none focus-visible:ring-1"
										/>
									</div>
									{#each filteredCategories as c (c.value)}
										<Select.Item value={c.value}>{c.label}</Select.Item>
									{:else}
										<div class="py-3 text-center text-[13px] text-stone-500">
											No categories found.
										</div>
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
								bind:value={formData.year}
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

				<!-- People -->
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
								bind:value={formData.authors}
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
								bind:value={formData.adviser}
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

				<!-- Content -->
				<div class="space-y-3">
					<h2 class="text-[12px] font-semibold tracking-wide text-stone-400 uppercase">Content</h2>

					<div class="space-y-1.5">
						<div class="flex items-baseline justify-between">
							<Label for="introduction" class={labelClasses}>Introduction</Label>
							<span class="text-[11px] text-stone-400">{formData.introduction.length} chars</span>
						</div>
						<Textarea
							id="introduction"
							bind:value={formData.introduction}
							onblur={() => validateField('introduction')}
							placeholder="Paste the research introduction here…"
							class={`min-h-24 rounded-lg px-3 py-2 text-[14px] shadow-[0_1px_2px_rgba(0,0,0,0.04)] placeholder:text-stone-400 focus-visible:ring-[3px] ${errors.introduction ? 'border-red-300 bg-red-50/40 focus-visible:ring-red-500/10 focus-visible:border-red-400' : 'border-stone-200 bg-white focus-visible:ring-stone-900/8 focus-visible:border-stone-400'}`}
						/>
						{#if errors.introduction}
							<p class="flex items-center gap-1 text-[12px] text-red-600">
								<AlertCircle class="h-3 w-3" />
								{errors.introduction}
							</p>
						{/if}
					</div>

					<div class="space-y-1.5">
						<div class="flex items-baseline justify-between">
							<Label for="abstract" class={labelClasses}>Abstract</Label>
							<span class="text-[11px] text-stone-400">{formData.abstract.length} chars</span>
						</div>
						<Textarea
							id="abstract"
							bind:value={formData.abstract}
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
						<div class="flex items-baseline justify-between">
							<Label for="limitations" class={labelClasses}>Limitations</Label>
							<span class="text-[11px] text-stone-400">{formData.limitations.length} chars</span>
						</div>
						<Textarea
							id="limitations"
							bind:value={formData.limitations}
							onblur={() => validateField('limitations')}
							placeholder="Paste the research limitations here…"
							class={`min-h-24 rounded-lg px-3 py-2 text-[14px] shadow-[0_1px_2px_rgba(0,0,0,0.04)] placeholder:text-stone-400 focus-visible:ring-[3px] ${errors.limitations ? 'border-red-300 bg-red-50/40 focus-visible:ring-red-500/10 focus-visible:border-red-400' : 'border-stone-200 bg-white focus-visible:ring-stone-900/8 focus-visible:border-stone-400'}`}
						/>
						{#if errors.limitations}
							<p class="flex items-center gap-1 text-[12px] text-red-600">
								<AlertCircle class="h-3 w-3" />
								{errors.limitations}
							</p>
						{/if}
					</div>

					<!-- Keywords -->
					<div class="space-y-2">
						<Label for="edit-keywords" class={`flex items-center gap-1 ${labelClasses}`}>
							<Hash class="h-3 w-3" />
							Keywords
						</Label>

						{#if formData.keywords.length > 0}
							<div class="flex w-full flex-wrap gap-1.5 pb-1">
								{#each formData.keywords as kwId}
									<Badge variant="secondary" class="flex flex-row items-center gap-1">
										{getKeywordName(kwId)}
										<button
											type="button"
											onclick={() => removeKeyword(kwId)}
											class="text-stone-400 transition-colors hover:text-red-500 focus:outline-none"
											aria-label="Remove keyword"
										>
											<X class="h-3 w-3" />
										</button>
									</Badge>
								{/each}
							</div>
						{/if}

						<Select.Root
							type="single"
							value=""
							onValueChange={(val) => {
								if (val && !formData.keywords.includes(val)) {
									formData.keywords = [...formData.keywords, val];
									keywordSearch = '';
								}
							}}
						>
							<Select.Trigger id="edit-keywords" class={fieldClasses}>
								Select a keyword to add...
							</Select.Trigger>
							<Select.Content class="max-h-60 overflow-y-auto">
								<div class="sticky top-0 z-10 border-b border-stone-100 bg-white p-2">
									<Input
										placeholder="Search keywords..."
										bind:value={keywordSearch}
										class="h-8 w-full shadow-none focus-visible:ring-1 text-[13px]"
									/>
								</div>
								{#each filteredKeywords as kw (kw.id)}
									<Select.Item value={kw.id}>{kw.name}</Select.Item>
								{:else}
									<div class="py-3 text-center text-[13px] text-stone-500">No keywords found.</div>
								{/each}
							</Select.Content>
						</Select.Root>
					</div>
				</div>

				<!-- Document -->
				<div class="space-y-3">
					<h2 class="text-[12px] font-semibold tracking-wide text-stone-400 uppercase">Document</h2>

					<input
						bind:this={fileInputEl}
						id="edit-docx"
						type="file"
						accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
						class="hidden"
						onchange={handleFileChange}
					/>

					{#if keepExistingFile && thesis.fileName}
						<!-- Show existing file with option to replace -->
						<div
							class="flex h-10 items-center justify-between rounded-lg border border-stone-200 bg-stone-50 px-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
						>
							<div class="flex items-center gap-2 text-[14px] text-stone-500">
								<FileText class="h-3.5 w-3.5 text-stone-400" />
								<span class="max-w-65 truncate">{thesis.fileName}</span>
								<span class="text-[11px] text-stone-400 shrink-0">current</span>
							</div>
							<button
								type="button"
								onclick={() => fileInputEl.click()}
								class="text-[12px] font-medium text-amber-600 hover:text-amber-700 transition-colors shrink-0"
							>
								Replace
							</button>
						</div>
					{:else if replacementFile}
						<!-- Show the replacement file the user picked -->
						<div
							class="flex h-10 items-center justify-between rounded-lg border border-stone-200 bg-white px-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
						>
							<div class="flex items-center gap-2 text-[14px] text-stone-700">
								<FileText class="h-3.5 w-3.5 text-stone-400" />
								<span class="max-w-70 truncate">{replacementFile.name}</span>
							</div>
							<button
								type="button"
								onclick={clearReplacementFile}
								class="text-stone-400 transition-colors hover:text-stone-700"
								aria-label="Remove replacement file"
							>
								<X class="h-3.5 w-3.5" />
							</button>
						</div>
					{:else}
						<!-- No existing file — same upload zone as the add dialog -->
						<button
							type="button"
							onclick={() => fileInputEl.click()}
							ondrop={handleDrop}
							ondragover={handleDragOver}
							ondragleave={handleDragLeave}
							class={`flex h-16 w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed px-3 text-[13px] font-medium transition-colors ${
								isDraggingOver
									? 'border-stone-400 bg-stone-100 text-stone-700'
									: errors.file
										? 'border-red-300 bg-red-50/40 text-red-600 hover:border-red-400'
										: 'border-stone-300 bg-stone-50 text-stone-500 hover:border-stone-400 hover:bg-stone-100 hover:text-stone-700'
							}`}
						>
							<Upload class="h-3.5 w-3.5" />
							<span>Drop a .docx file or click to browse</span>
						</button>
					{/if}

					{#if errors.file}
						<p class="flex items-center gap-1 text-[12px] text-red-600">
							<AlertCircle class="h-3 w-3" />
							{errors.file}
						</p>
					{/if}
				</div>

				<div class="flex flex-row gap-2 items-center">
					<Switch bind:checked={formData.active} id="active" />
					<Label>Active</Label>
				</div>
			</div>

			{#if submitError}
				<div
					class="mx-5 mb-3 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700"
				>
					<AlertCircle class="h-3.5 w-3.5 shrink-0" />
					{submitError}
				</div>
			{/if}

			<div
				class="flex shrink-0 justify-end gap-2 border-t border-stone-100 bg-stone-50/60 px-5 py-3"
			>
				<Button
					type="button"
					variant="ghost"
					class="h-9 px-4 text-[14px] text-stone-600"
					onclick={() => (open = false)}
					disabled={isSubmitting}
				>
					Cancel
				</Button>
				<Button
					type="submit"
					class="h-9 gap-1.5 rounded-lg bg-amber-500 px-4 text-[14px] font-medium shadow-sm hover:bg-stone-800 disabled:opacity-60"
					disabled={isSubmitting}
				>
					<Save class="h-3.5 w-3.5" />
					{isSubmitting ? 'Saving…' : 'Save changes'}
				</Button>
			</div>
		</form>
	</Dialog.Content>
</Dialog.Root>
