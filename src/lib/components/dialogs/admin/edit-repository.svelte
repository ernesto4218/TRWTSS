<script lang="ts">
  import * as Dialog from '$lib/components/ui/dialog/index.js';
  import { Input } from '$lib/components/ui/input';
  import { Label } from '$lib/components/ui/label';
  import { Textarea } from '$lib/components/ui/textarea';
  import { Button } from '$lib/components/ui/button';
  import * as Select from '$lib/components/ui/select/index.js';
  import {
    Save,
    FileText,
    Users,
    Hash,
    Upload,
    X,
    AlertCircle,
    Edit
  } from '@lucide/svelte';
  import { toast } from 'svelte-sonner';

  let {
    open = $bindable(false),
    thesis,
    onSuccess
  }: {
    open: boolean;
    thesis: any; // Type as needed based on your schema
    onSuccess?: () => void;
  } = $props();

  let formData = $state({
    title: thesis.title,
    authors: thesis.authors,
    adviser: thesis.adviser,
    category: thesis.category,
    year: thesis.year.toString(),
    abstract: thesis.abstract,
    keywords: thesis.keywords || ''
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
  let isSubmitting = $state(false);
  let submitError = $state('');

  const fieldClasses =
    'h-10 px-3 text-[14px] rounded-lg border-stone-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] placeholder:text-stone-400 focus-visible:ring-[3px] focus-visible:ring-stone-900/8 focus-visible:border-stone-400';
  const errorFieldClasses =
    'h-10 px-3 text-[14px] rounded-lg border-red-300 bg-red-50/40 shadow-[0_1px_2px_rgba(0,0,0,0.04)] placeholder:text-stone-400 focus-visible:ring-[3px] focus-visible:ring-red-500/10 focus-visible:border-red-400';
  const labelClasses = 'text-[13px] font-medium text-stone-600';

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
    categories.find((c) => c.value === formData.category)?.label ?? formData.category
  );

  const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

  // --- VALIDATION & FILE LOGIC ---
  function validateField(field: FieldName) {
    switch (field) {
      case 'title':
        errors.title = formData.title.trim() ? '' : 'Thesis title is required';
        break;
      case 'category':
        errors.category = formData.category ? '' : 'Select a category';
        break;
      case 'year': {
        const yearStr = String(formData.year || '');
        const yearNum = Number(formData.year);
        errors.year =
          yearStr.trim() !== '' && yearNum >= 1900 && yearNum <= 2100 ? '' : 'Enter a valid year';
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

  // --- SUBMISSION LOGIC ---
  async function handleSubmit(e: SubmitEvent) {
    e.preventDefault();
    submitError = '';

    if (!validateAll()) return;

    isSubmitting = true;
    const toastId = toast.loading('Updating thesis record...');

    try {
      const body = new FormData();
      body.append('title', formData.title);
      body.append('authors', formData.authors);
      body.append('adviser', formData.adviser);
      body.append('category', formData.category);
      body.append('year', formData.year);
      body.append('abstract', formData.abstract);
      body.append('keywords', formData.keywords);
      
      // Only append file if a new one is selected
      if (docxFile) {
        body.append('file', docxFile);
      }

      // Pointing to a dynamic route like /api/admin/repository/[id]
      const res = await fetch(`/api/admin/edit-repository/${thesis.id}`, {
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
        } else {
          //@ts-ignore
          submitError = result.message ?? 'Something went wrong. Please try again.';
        }
        toast.error(submitError, { id: toastId });
        return;
      }

      toast.success('Thesis record updated successfully!', { id: toastId });
      if (onSuccess) onSuccess();
      open = false;
    } catch (err) {
      console.error('Failed to submit thesis:', err);
      submitError = 'Could not reach the server. Check your connection and try again.';
      toast.error(submitError, { id: toastId });
    } finally {
      isSubmitting = false;
    }
  }
</script>

<Dialog.Root bind:open>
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

    <form onsubmit={handleSubmit} class="flex flex-1 flex-col overflow-hidden">
      <div class="flex-1 space-y-6 overflow-y-auto px-5 py-5">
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

        <div class="space-y-3">
          <h2 class="flex items-center gap-1.5 text-[12px] font-semibold tracking-wide text-stone-400 uppercase">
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

        <div class="space-y-3">
          <h2 class="text-[12px] font-semibold tracking-wide text-stone-400 uppercase">Content</h2>

          <div class="space-y-1.5">
            <div class="flex items-baseline justify-between">
              <Label for="edit-abstract" class={labelClasses}>Abstract</Label>
              <span class="text-[11px] text-stone-400">{formData.abstract.length} chars</span>
            </div>
            <Textarea
              id="edit-abstract"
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
            <Label for="edit-keywords" class={`flex items-center gap-1 ${labelClasses}`}>
              <Hash class="h-3 w-3" />
              Keywords
            </Label>
            <Input
              id="edit-keywords"
              bind:value={formData.keywords}
              placeholder="Svelte 5, Cloudflare, AI"
              class={fieldClasses}
            />
          </div>
        </div>

        <div class="space-y-3">
          <h2 class="text-[12px] font-semibold tracking-wide text-stone-400 uppercase">Document</h2>

          {#if !docxFile}
            <div class="mb-3 flex h-10 items-center justify-between rounded-lg border border-stone-200 bg-stone-50 px-3">
              <div class="flex items-center gap-2 text-[14px] text-stone-500">
                <FileText class="h-3.5 w-3.5 text-stone-400" />
                <span class="text-[12px] font-semibold uppercase tracking-wide text-stone-400">Current File:</span>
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
            <div class="flex h-10 items-center justify-between rounded-lg border border-stone-200 bg-white px-3 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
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
              <span>Drop a new .docx file or click to replace</span>
            </button>
            {#if errors.file}
              <p class="flex items-center gap-1 mt-1 text-[12px] text-red-600">
                <AlertCircle class="h-3 w-3" />
                {errors.file}
              </p>
            {/if}
          {/if}
        </div>
      </div>

      {#if submitError}
        <div class="mx-5 mb-3 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700">
          <AlertCircle class="h-3.5 w-3.5 flex-shrink-0" />
          {submitError}
        </div>
      {/if}

      <div class="flex flex-shrink-0 justify-end gap-2 border-t border-stone-100 bg-stone-50/60 px-5 py-3">
        <Button
          type="button"
          variant="ghost"
          class="h-9 px-4 text-[14px] text-stone-600"
          onclick={() => {
            open = false;
            clearFile(); // clear un-saved file on cancel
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
          {isSubmitting ? 'Saving…' : 'Save Changes'}
        </Button>
      </div>
    </form>
  </Dialog.Content>
</Dialog.Root>