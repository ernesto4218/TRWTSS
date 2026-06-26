<script lang="ts">
  import {
    Sparkles,
    BrainCircuit,
    Code,
    MessageSquare,
    RefreshCw,
    ArrowRight,
    X,
    ChevronDown
  } from '@lucide/svelte';
  import * as Popover from '$lib/components/ui/popover/index.js';
  import * as Select from '$lib/components/ui/select/index.js';
  import { programs } from '$lib/constants.js';
  import { onMount, onDestroy  } from 'svelte';
	import { toast } from 'svelte-sonner';
	import { goto } from '$app/navigation';

  let { data } = $props();
  let selectedProgram = $state('');
  let selectedCategory = $state('');
  let selectedKeywords = $state<string[]>([]);
  let keywordSearch = $state('');
  let categorySearch = $state('');
  let context = $state('');
  let loading = $state(false);
  let msgIndex = $state(0);
  let intervalMsg: ReturnType<typeof setInterval>;
  let formData = $derived({
		program: selectedProgram,
		category: selectedCategory,
		keyword: selectedKeywords,
		context: context,
	});	

  const triggerProgram = $derived(
    programs.find((p) => p.label === selectedProgram)?.label ?? 'Select program'
  );

  const triggerCategory = $derived(
    data.categories.find((c: { id: string; name: string }) => c.id === selectedCategory)?.name ?? 'Category'
  );

  const filteredCategories = $derived(
    data.categories.filter(
      (cat: { id: string; name: string }) =>
        cat.name.toLowerCase().includes(categorySearch.toLowerCase())
    )
  );

  const filteredKeywords = $derived(
    data.keywords.filter(
      (kw: { id: string; name: string }) =>
        kw.name.toLowerCase().includes(keywordSearch.toLowerCase())
    )
  );

  function toggleKeyword(id: string) {
    if (selectedKeywords.includes(id)) {
      selectedKeywords = selectedKeywords.filter((k) => k !== id);
    } else {
      selectedKeywords = [...selectedKeywords, id];
    }
  }

  function removeKeyword(id: string) {
    selectedKeywords = selectedKeywords.filter((k) => k !== id);
  }

  async function handlesubmit() {
    loading = true;
    intervalMsg = setInterval(() => {
      msgIndex = (msgIndex + 1) % loadingmessages.length;
    }, 1800);

    try {
      const categoryName = data.categories.find(
        (c: { id: string; name: string }) => c.id === formData.category
      )?.name ?? formData.category;

      const keywordNames = selectedKeywords
        .map((id) => data.keywords.find((k: { id: string; name: string }) => k.id === id)?.name)
        .filter(Boolean) 
        .join(', ');

      const res = await fetch('/api/admin/request-topic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          program: formData.program,
          category: categoryName, // Send the converted name
          keyword: keywordNames,  // Send the converted names
          context: formData.context,
        }),
      });

      const result = await res.json();

      if (!res.ok) {
        //@ts-ignore
        toast.error(result.message || 'Something went wrong. Please try again.');
        return;
      }

      // handle success: result.topics
      //@ts-ignore
      if (result.history){
        //@ts-ignore
        goto(`/student/${result.history.id}`);
      }
    } catch (err) {
      toast.error('Could not reach the server. Check your connection and try again.');
    } finally {
      loading = false;
    }
  }

  const keywordLabel = (id: string) =>
    data.keywords.find((k: { id: string; name: string }) => k.id === id)?.name ?? '';

  const isValid = $derived(selectedCategory !== '' && selectedKeywords.length >= 3 && context.length < 1000);
  
  const suggestions = [
    { title: 'Write a to-do list for a personal project or task', icon: Sparkles },
    { title: 'Generate an email to reply to a job offer', icon: MessageSquare },
    { title: 'Summarise this article or text for me in one paragraph', icon: BrainCircuit },
    { title: 'How does AI work in a technical capacity', icon: Code }
  ];

  const loadingmessages = [
    'Generating topic...',
    'Analyzing keywords...',
    'Almost there...',
  ];

  onMount(async () => {
    const {quantum} = await import('ldrs');
    quantum.register()
  });

  $effect(()=> {
    if (!loading){
      clearInterval(intervalMsg);
    }
  });
</script>

<main
  class="flex flex-col items-center w-full h-full bg-zinc-900 rounded-none md:rounded-tl-4xl p-4 md:p-6 text-zinc-100 justify-center"
>

  {#if loading}
    <div class="flex flex-col gap-2 items-center">
      <l-quantum
        size="45"
        speed="1.75" 
        color="white" 
      ></l-quantum>

      <div>
        <p class="text-xs font-semibold text-zinc-300 transition-all duration-300">
          {loadingmessages[msgIndex]}
        </p>
      </div>
    </div>
   
  {:else}
    <div>
      <div class="max-w-3xl w-full text-left space-y-2 mb-8 md:mb-10">
          <h1 class="text-3xl md:text-4xl font-semibold text-zinc-200">Hi there, {data.user.name}</h1>
          <h2 class="text-2xl md:text-4xl font-semibold text-zinc-500">What would like to know?</h2>
        </div>

        <div class="max-w-3xl w-full mb-8">
          <p class="text-zinc-400 text-sm mb-4">
            Use one of the most common prompts below or use your own to begin
          </p>
          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 w-full">
            {#each suggestions as s}
              <button
                class="p-4 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-all text-left flex flex-col justify-between h-28 md:h-32"
              >
                <p class="text-sm text-zinc-200">{s.title}</p>
                <svelte:component this={s.icon} class="w-5 h-5 text-zinc-500 mt-4 md:mt-0" />
              </button>
            {/each}
          </div>
          <button class="flex items-center gap-2 text-zinc-500 text-xs mt-4 hover:text-zinc-300">
            <RefreshCw class="w-3 h-3" /> Refresh Prompts
          </button>
        </div>

        <div class="w-full max-w-3xl bg-zinc-900 rounded-2xl border border-zinc-800 p-4 shadow-2xl">
          <textarea
            bind:value={context}
            disabled={context.length >= 1000}
            placeholder="Ask whatever you want..."
            class="w-full bg-transparent outline-none resize-none h-24 placeholder:text-zinc-600"
          ></textarea>

          {#if selectedKeywords.length > 0}
            <div class="flex flex-wrap gap-1.5 mb-3">
              {#each selectedKeywords as kwId}
                <span
                  class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-900/40 border border-emerald-700/50 text-emerald-300 text-xs"
                >
                  {keywordLabel(kwId)}
                  <button onclick={() => removeKeyword(kwId)} class="hover:text-white">
                    <X class="w-3 h-3" />
                  </button>
                </span>
              {/each}
            </div>
          {/if}

          <div class="flex flex-col md:flex-row justify-between items-start md:items-center mt-2 gap-4 md:gap-0">
            <div class="flex gap-2 items-center flex-wrap">
              <Select.Root type="single" name="program" bind:value={selectedProgram}>
                <Select.Trigger class="w-[140px] border-0 shadow-none focus:ring-0 bg-white/5 text-xs">
                  {triggerProgram}
                </Select.Trigger>
                <Select.Content class="bg-zinc-800">
                  <Select.Group>
                    <Select.Label>Programs</Select.Label>
                    {#each programs as program (program.label)}
                      <Select.Item class="text-zinc-300 text-xs hover:bg-zinc-700 bg-zinc-800" value={program.label} label={program.label}>
                        {program.label}
                      </Select.Item>
                    {/each}
                  </Select.Group>
                </Select.Content>
              </Select.Root>

              <Popover.Root
                onOpenChange={(open) => {
                  if (!open) categorySearch = '';
                }}
              >
                <Popover.Trigger
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs
                    {selectedCategory
                    ? 'bg-emerald-900/30 text-emerald-300'
                    : 'bg-white/5 text-zinc-400'} transition-colors"
                >
                  {triggerCategory}
                  {#if selectedCategory}
                    <button
                      onclick={(e) => {
                        e.stopPropagation();
                        selectedCategory = '';
                      }}
                      class="hover:text-white ml-0.5"
                    >
                      <X class="w-3 h-3" />
                    </button>
                  {:else}
                    <ChevronDown class="w-3 h-3 opacity-60" />
                  {/if}
                </Popover.Trigger>
                <Popover.Content class="w-72 p-2 bg-zinc-800 border border-zinc-700 rounded-xl shadow-xl">
                  <p class="text-xs text-zinc-500 px-1 mb-2">Select a category <span class="text-rose-400">*</span></p>
                  <input
                    type="text"
                    placeholder="Search categories..."
                    bind:value={categorySearch}
                    class="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-zinc-200 placeholder:text-zinc-600 outline-none focus:border-zinc-500 mb-2"
                  />
                  <div class="max-h-52 overflow-y-auto space-y-0.5 pr-1">
                    {#each filteredCategories as cat (cat.id)}
                      {@const active = selectedCategory === cat.id}
                      <button
                        onclick={() => (selectedCategory = cat.id)}
                        class="w-full text-left px-2 py-1.5 rounded-lg text-xs transition-colors
                          {active
                          ? 'bg-emerald-900/50 text-emerald-300'
                          : 'text-zinc-300 hover:bg-zinc-700'}"
                      >
                        {cat.name}
                      </button>
                    {/each}
                    {#if filteredCategories.length === 0}
                      <p class="text-xs text-zinc-600 text-center py-4">No categories found</p>
                    {/if}
                  </div>
                </Popover.Content>
              </Popover.Root>

              <Popover.Root onOpenChange={(open) => { if (!open) keywordSearch = ''; }}>
                <Popover.Trigger
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs
                    {selectedKeywords.length >= 3
                    ? 'bg-emerald-900/30 text-emerald-300'
                    : selectedKeywords.length > 0
                      ? 'bg-amber-900/30 text-amber-300'
                      : 'bg-white/5 text-zinc-400'} transition-colors"
                >
                  {#if selectedKeywords.length === 0}
                    Keywords
                  {:else}
                    {selectedKeywords.length} keyword{selectedKeywords.length !== 1 ? 's' : ''}
                  {/if}
                  <ChevronDown class="w-3 h-3 opacity-60" />
                </Popover.Trigger>
                <Popover.Content class="w-72 p-2 bg-zinc-800 border border-zinc-700 rounded-xl shadow-xl">
                  <p class="text-xs text-zinc-500 px-1 mb-2">
                    Select at least 3 keywords
                    {#if selectedKeywords.length > 0}
                      <span class="{selectedKeywords.length >= 3 ? 'text-emerald-400' : 'text-amber-400'} font-medium">
                        ({selectedKeywords.length}/3 min)
                      </span>
                    {/if}
                  </p>
                  <input
                    type="text"
                    placeholder="Search keywords..."
                    bind:value={keywordSearch}
                    class="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-zinc-200 placeholder:text-zinc-600 outline-none focus:border-zinc-500 mb-2"
                  />
                  <div class="max-h-52 overflow-y-auto space-y-0.5 pr-1">
                    {#each filteredKeywords as kw (kw.id)}
                      {@const active = selectedKeywords.includes(kw.id)}
                      <button
                        onclick={() => toggleKeyword(kw.id)}
                        class="w-full text-left px-2 py-1.5 rounded-lg text-xs transition-colors
                          {active
                          ? 'bg-emerald-900/50 text-emerald-300'
                          : 'text-zinc-300 hover:bg-zinc-700'}"
                      >
                        {kw.name}
                      </button>
                    {/each}
                    {#if filteredKeywords.length === 0}
                      <p class="text-xs text-zinc-600 text-center py-4">No keywords found</p>
                    {/if}
                  </div>
                </Popover.Content>
              </Popover.Root>

              {#if !selectedCategory || selectedKeywords.length < 3}
                <span class="text-xs text-zinc-600 w-full sm:w-auto mt-1 sm:mt-0">
                  {#if !selectedCategory && selectedKeywords.length < 3}
                    Pick a category + 3 keywords
                  {:else if !selectedCategory}
                    Pick a category
                  {:else}
                    {3 - selectedKeywords.length} more keyword{3 - selectedKeywords.length !== 1 ? 's' : ''} needed
                  {/if}
                </span>
              {/if}
            </div>

            <div class="flex items-center justify-between md:justify-end w-full md:w-auto gap-4 shrink-0">
              <span class="text-xs text-zinc-600">{context.length}/1000</span>
              <button
                onclick={handlesubmit}
                disabled={!isValid}
                class="p-2 rounded-lg transition-colors
                  {isValid
                  ? 'bg-zinc-100 hover:bg-white cursor-pointer'
                  : 'bg-zinc-700 cursor-not-allowed opacity-40'}"
              >
                <ArrowRight class="w-4 h-4 {isValid ? 'text-zinc-900' : 'text-zinc-400'}" />
              </button>
            </div>
          </div>
        </div>
    </div>
  {/if}
  

</main>