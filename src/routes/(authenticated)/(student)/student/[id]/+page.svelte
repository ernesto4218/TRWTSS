<script lang="ts">
  import { 
    ArrowLeft, 
    Lightbulb, 
    Copy, 
    Check, 
    Sparkles, 
    ChevronRight,
    BookOpen,
    Tag,
    Calendar,
    ChevronDown,
    BarChart2,
    Target,
    Clock,
    Hash
  } from '@lucide/svelte';
  import { fade, fly, slide } from 'svelte/transition';
  import { backOut, quintOut } from 'svelte/easing';
  import { toast } from 'svelte-sonner';
	import { goto } from '$app/navigation';

  // ── Types ──────────────────────────────────────────────────────────────────

  interface Topic {
    title: string;
  }

  interface ParsedResponse {
    topics: Topic[];
  }

  interface History {
    id: string;
    program: string;
    category: string;
    keywords: string;
    rawresponse: string | null;
    cleanresponse: string | null;
    context: string | null;
    createdAt: Date | string;
    updatedAt: string | null;
  }

  interface PageData {
    history?: History;
    // Some load functions return the record directly
    id?: string;
    program?: string;
    category?: string;
    keywords?: string;
    rawresponse?: string | null;
    cleanresponse?: string | null;
    context?: string | null;
    createdAt?: Date | string;
  }

  interface BestMatch {
    score: number;
    index: number;
  }

  interface StatCard {
    icon: typeof BarChart2;
    label: string;
    value: string;
    color: string;
  }

  // ── Props & data unwrapping ────────────────────────────────────────────────

  let { data }: { data: PageData } = $props();
  const history: History = $derived((data?.history ?? data ?? {}) as History);

  const program    = $derived(history.program ?? 'BSIS');
  const category   = $derived(history.category ?? 'Artificial Intelligence (AI)');
  const context    = $derived(history.context ?? '');
  const keywords   = $derived((history.keywords ?? '').split(', ').filter(Boolean));
  const createdAt  = $derived(history.createdAt ? new Date(history.createdAt) : new Date());

  // ── Topic parsing ──────────────────────────────────────────────────────────
  function parseTopics(source: string | null | undefined): ParsedResponse | null {
    if (!source) return null;
    try { return JSON.parse(source) as ParsedResponse; } catch { return null; }
  }

  const parsedResponse = $derived(
    parseTopics(history.cleanresponse) ??
    parseTopics(history.rawresponse) ??
    { topics: [] }
  );

  // ── Analytics helpers ──────────────────────────────────────────────────────

  function wordCount(text: string): number {
    return text.trim().split(/\s+/).length;
  }

  function readingTime(text: string): number {
    return Math.max(1, Math.ceil(wordCount(text) / 200));
  }

  function matchedKeywords(title: string): string[] {
    const lower = title.toLowerCase();
    return keywords.filter((kw: string) => lower.includes(kw.toLowerCase()));
  }

  function matchScore(title: string): number {
    return Math.round((matchedKeywords(title).length / Math.max(keywords.length, 1)) * 100);
  }

  function formatDate(d: Date): string {
    return d.toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
  }

  function formatTime(d: Date): string {
    return d.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
  }

  async function proceedWithSelection(): Promise<void> {
    if (selectedIndex === null) return;
    const selectedTopic = topics[selectedIndex];

    const res = await fetch('/api/admin/topic-selected', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: selectedTopic.title,
          id: history.id
        }),
      });

      const result = await res.json();
      console.log(result);
      if (!res.ok) {
        //@ts-ignore
        toast.error(result.message || 'Something went wrong. Please try again.');
        return;
      }

      // handle success: result.topics
      //@ts-ignore
      // if (result.history){
      //   //@ts-ignore
      //   goto(`/student/${result.history.id}`);
      // }
  }

  // ── State ──────────────────────────────────────────────────────────────────

  let topics = $derived(parsedResponse.topics); 
  let copiedIndex = $state<number | null>(null);
  let selectedIndex = $state<number | null>(null);
  let expandedIndex = $state<number | null>(null);

  function copyToClipboard(e: Event, text: string, index: number): void {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    copiedIndex = index;
    toast.success('Topic copied to clipboard!');
    setTimeout(() => { copiedIndex = null; }, 2000);
  }

  function toggleSelection(index: number): void {
    selectedIndex = selectedIndex === index ? null : index;
  }

  function toggleExpand(e: Event, index: number): void {
    e.stopPropagation();
    expandedIndex = expandedIndex === index ? null : index;
  }

  let bestMatch = $derived<BestMatch>(
    topics.reduce((best: BestMatch, t: Topic, i: number) => {
      const score = matchScore(t.title);
      return score > best.score ? { score, index: i } : best;
    }, { score: -1, index: 0 })
  );

  $effect(() => {
    history.id; 

    copiedIndex = null;
    selectedIndex = null;
    expandedIndex = null;
  });
</script>

<main
  class="flex flex-col items-center w-full h-full min-h-screen bg-zinc-900 rounded-none md:rounded-tl-4xl p-4 md:p-6 text-zinc-100 overflow-x-hidden overflow-y-auto"
  in:fade={{ duration: 400 }}
>
  <!-- Header -->
  <div class="max-w-3xl w-full text-left space-y-2 mb-6 mt-4 md:mt-8">
    <a 
      href="/student" 
      class="inline-flex items-center gap-2 text-zinc-500 hover:text-zinc-300 text-sm mb-6 transition-colors group"
      in:fly={{ y: -10, duration: 500, delay: 100 }}
    >
      <ArrowLeft class="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Generator
    </a>
    
    <div class="flex items-center gap-3" in:fly={{ y: 20, duration: 600, delay: 200, easing: quintOut }}>
      <h1 class="text-3xl md:text-4xl font-semibold text-zinc-200">Generated Topics</h1>
      <Sparkles class="w-6 h-6 text-emerald-400 animate-pulse" />
    </div>
    
    <h2 class="text-xl md:text-2xl text-zinc-500" in:fly={{ y: 20, duration: 600, delay: 300, easing: quintOut }}>
      Review and select your preferred research idea.
    </h2>

    {#if context}
      <p 
        class="text-sm text-zinc-500 italic border-l-2 border-zinc-700 pl-3 mt-1"
        in:fly={{ y: 10, duration: 400, delay: 350, easing: quintOut }}
      >
        "{context}"
      </p>
    {/if}

    <!-- Tags -->
    <div class="flex flex-wrap gap-2 pt-4">
      {#each [program, category] as tag, i}
        <span 
          in:fly={{ y: 10, duration: 400, delay: 400 + (i * 100) }}
          class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-300 text-xs font-medium"
        >
          <BookOpen class="w-3 h-3 text-zinc-500" />
          {tag}
        </span>
      {/each}
      
      <div class="w-px h-6 bg-zinc-700 mx-1" in:fade={{ duration: 400, delay: 600 }}></div>
      
      {#each keywords as kw, i}
        <span 
          in:fly={{ y: 10, duration: 400, delay: 600 + (i * 100) }}
          class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-900/40 border border-emerald-700/50 text-emerald-300 text-xs"
        >
          <Hash class="w-2.5 h-2.5" />{kw}
        </span>
      {/each}
    </div>
  </div>

  <!-- Summary Stats Bar -->
  <div 
    class="max-w-3xl w-full mb-4 flex flex-wrap gap-2"
    in:fly={{ y: 20, duration: 500, delay: 700, easing: quintOut }}
  >
    {#each [
      { icon: BarChart2, label: 'Topics', value: `${topics.length} options`, color: 'text-zinc-300' },
      { icon: Tag, label: 'Keywords', value: `${keywords.length} terms`, color: 'text-zinc-300' },
      { icon: Target, label: 'Best Match', value: `Option ${bestMatch.index + 1} · ${bestMatch.score}%`, color: 'text-emerald-400' },
      { icon: Calendar, label: 'Generated', value: formatDate(createdAt), color: 'text-zinc-300' },
    ] as stat}
      <div class="bg-zinc-800/60 border border-zinc-700/60 rounded-lg px-3 py-1.5 flex items-center gap-2">
        <!-- svelte-ignore svelte_component_deprecated -->
        <svelte:component this={stat.icon} class="w-3 h-3 text-zinc-500 shrink-0" />
        <span class="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">{stat.label}</span>
        <span class="text-xs font-medium {stat.color}">{stat.value}</span>
      </div>
    {/each}
  </div>

  <!-- Topic Cards -->
  <div class="max-w-3xl w-full space-y-4 mb-10">
    {#each topics as topic, i}
      {@const isActive = selectedIndex === i}
      {@const isExpanded = expandedIndex === i}
      {@const score = matchScore(topic.title)}
      {@const matched = matchedKeywords(topic.title)}
      {@const wc = wordCount(topic.title)}
      {@const isBest = bestMatch.index === i && bestMatch.score > 0}

      <!-- svelte-ignore a11y_click_events_have_key_events -->
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <div 
        in:fly={{ y: 30, duration: 600, delay: 800 + (i * 150), easing: backOut }}
        onclick={() => toggleSelection(i)}
        class="group w-full rounded-2xl shadow-lg flex flex-col relative overflow-hidden cursor-pointer duration-300 ease-out transition-all
          {isActive 
            ? 'bg-emerald-900/10 border-2 border-emerald-500/60 -translate-y-1 ring-4 ring-emerald-900/20' 
            : 'bg-zinc-900/50 border border-zinc-800 hover:border-zinc-600 hover:-translate-y-0.5'}"
      >
        <!-- Best match ribbon -->
        {#if isBest}
          <div class="absolute top-0 right-0 z-20">
            <div class="bg-emerald-500 text-zinc-950 text-[10px] font-bold px-3 py-0.5 rounded-bl-xl tracking-wider uppercase">
              Best Match
            </div>
          </div>
        {/if}

        <div class="absolute inset-0 bg-linear-to-r from-emerald-900/0 via-emerald-900/0 to-emerald-900/10 opacity-0 transition-opacity pointer-events-none {isActive ? 'opacity-100' : 'group-hover:opacity-100'}"></div>

        <!-- Main card row -->
        <div class="p-5 md:p-6 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
          <div class="flex gap-4 items-start w-full pr-2 z-10">
            <div class="p-2.5 rounded-xl border mt-1 shrink-0 transition-colors duration-300
              {isActive ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300' : 'bg-zinc-800/80 border-zinc-700 text-emerald-400'}"
            >
              <Lightbulb class="w-5 h-5" />
            </div>
            
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 mb-1.5 flex-wrap">
                <p class="text-xs font-semibold tracking-wider text-zinc-500 uppercase">Option {i + 1}</p>
                {#if isActive}
                  <span transition:fade={{ duration: 200 }} class="text-[10px] uppercase tracking-wider font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                    Selected
                  </span>
                {/if}
                <!-- Keyword match pill -->
                {#if score > 0}
                  <span class="text-[10px] font-semibold px-2 py-0.5 rounded-md
                    {score >= 66 ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-700/40' : 'bg-zinc-700/60 text-zinc-400 border border-zinc-600/40'}">
                    {score}% match
                  </span>
                {/if}
              </div>
              
              <h3 class="text-base md:text-lg leading-snug font-medium transition-colors duration-300
                {isActive ? 'text-white' : 'text-zinc-200 group-hover:text-zinc-100'}"
              >
                {topic.title}
              </h3>

              <!-- Inline meta -->
              <div class="flex items-center gap-3 mt-2 text-zinc-600 text-xs">
                <span class="flex items-center gap-1"><Clock class="w-3 h-3" /> ~{readingTime(topic.title)} min read</span>
                <span class="flex items-center gap-1"><Hash class="w-3 h-3" /> {wc} words</span>
              </div>
            </div>
          </div>
          
          <div class="flex items-center gap-2 shrink-0 self-end sm:self-center z-10">
            <!-- Expand toggle -->
            <button 
              onclick={(e) => toggleExpand(e, i)}
              class="p-2.5 rounded-xl border transition-all
                {isExpanded ? 'bg-zinc-700 border-zinc-600 text-zinc-200' : 'bg-zinc-800/50 border-transparent hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200'}"
              title={isExpanded ? 'Collapse details' : 'View details'}
            >
              <ChevronDown class="w-4 h-4 transition-transform duration-300 {isExpanded ? 'rotate-180' : ''}" />
            </button>

            <!-- Copy -->
            <button 
              onclick={(e) => copyToClipboard(e, topic.title, i)} 
              class="p-2.5 rounded-xl border border-transparent transition-all
                {isActive ? 'bg-zinc-900/50 hover:bg-zinc-800 text-zinc-300 hover:text-white' : 'bg-zinc-800/50 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-100 hover:border-zinc-600'}"
              title="Copy to clipboard"
            >
              {#if copiedIndex === i}
                <Check class="w-5 h-5 text-emerald-400" />
              {:else}
                <Copy class="w-5 h-5" />
              {/if}
            </button>
          </div>
        </div>

        <!-- Expandable detail panel -->
        {#if isExpanded}
          <div 
            transition:slide={{ duration: 250, easing: quintOut }}
            class="px-5 md:px-6 pb-5 border-t border-zinc-800/80 pt-4 space-y-4 z-10"
            onclick={(e) => e.stopPropagation()}
          >
            <!-- Keyword match breakdown -->
            <div>
              <p class="text-[11px] uppercase tracking-widest text-zinc-500 font-semibold mb-2">Keyword Coverage</p>
              <div class="flex flex-wrap gap-2">
                {#each keywords as kw}
                  {@const hit = matched.includes(kw)}
                  <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border
                    {hit 
                      ? 'bg-emerald-900/30 border-emerald-700/50 text-emerald-300' 
                      : 'bg-zinc-800/60 border-zinc-700/50 text-zinc-500'}"
                  >
                    {#if hit}
                      <Check class="w-3 h-3 text-emerald-400" />
                    {:else}
                      <span class="w-3 h-3 rounded-full border border-zinc-600 inline-block"></span>
                    {/if}
                    {kw}
                  </span>
                {/each}
              </div>
            </div>

            <!-- Match score bar -->
            <div>
              <div class="flex justify-between items-center mb-1.5">
                <p class="text-[11px] uppercase tracking-widest text-zinc-500 font-semibold">Relevance Score</p>
                <span class="text-xs font-bold {score >= 66 ? 'text-emerald-400' : score >= 33 ? 'text-yellow-400' : 'text-zinc-500'}">{score}%</span>
              </div>
              <div class="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                <div 
                  class="h-full rounded-full transition-all duration-700
                    {score >= 66 ? 'bg-emerald-500' : score >= 33 ? 'bg-yellow-500' : 'bg-zinc-600'}"
                  style="width: {score}%"
                ></div>
              </div>
            </div>

            <!-- Topic breakdown: split at colon if present -->
            {#if topic.title.includes(':')}
              {@const [mainTitle, subtitle] = topic.title.split(':').map((s: string) => s.trim())}
              <div class="rounded-xl bg-zinc-800/50 border border-zinc-700/50 p-4 space-y-2">
                <p class="text-[11px] uppercase tracking-widest text-zinc-500 font-semibold">Title Breakdown</p>
                <div class="space-y-1.5">
                  <div>
                    <span class="text-[10px] text-zinc-500 uppercase tracking-wider">Main Focus</span>
                    <p class="text-sm text-zinc-200 font-medium mt-0.5">{mainTitle}</p>
                  </div>
                  <div class="h-px bg-zinc-700/60"></div>
                  <div>
                    <span class="text-[10px] text-zinc-500 uppercase tracking-wider">Scope / Context</span>
                    <p class="text-sm text-zinc-400 mt-0.5">{subtitle}</p>
                  </div>
                </div>
              </div>
            {/if}

            <!-- Quick stats row -->
            <div class="flex gap-2">
              {#each [
                { label: 'Words', value: wc },
                { label: 'Read', value: `${readingTime(topic.title)} min` },
                { label: 'KW Hits', value: `${matched.length}/${keywords.length}` },
              ] as stat}
                <div class="bg-zinc-800/40 rounded-lg px-3 py-1.5 border border-zinc-700/40 flex items-center gap-2">
                  <p class="text-sm font-bold text-zinc-200">{stat.value}</p>
                  <p class="text-[10px] text-zinc-500 uppercase tracking-wider">{stat.label}</p>
                </div>
              {/each}
            </div>
          </div>
        {/if}
      </div>
    {/each}
  </div>

  <!-- Session metadata -->
  <div 
    class="max-w-3xl w-full mb-6 flex items-center gap-3 text-xs text-zinc-600"
    in:fade={{ duration: 400, delay: 1300 }}
  >
    <Calendar class="w-3.5 h-3.5 shrink-0" />
    <span>Session generated on {formatDate(createdAt)} at {formatTime(createdAt)}</span>
    <span class="ml-auto flex items-center gap-1.5">
      <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
      {topics.length} topics ready
    </span>
  </div>

  <!-- Proceed CTA -->
  <div 
  class="max-w-3xl w-full flex justify-end pb-37.5"
    in:fade={{ duration: 600, delay: 1400 }}
  >
    <div class="relative flex flex-col items-end gap-2">
      {#if selectedIndex === null}
        <span class="text-xs text-zinc-500 transition-opacity" transition:fade>
          Select a topic to continue
        </span>
      {:else}
        <span class="text-xs text-emerald-400/80 truncate max-w-xs text-right" transition:fade>
          "{topics[selectedIndex].title.slice(0, 60)}…"
        </span>
      {/if}
      
      <button 
        disabled={selectedIndex === null}
        onclick={proceedWithSelection}
        class="flex items-center gap-2 px-6 py-3 rounded-xl font-medium text-sm transition-all duration-300 shadow-lg group disabled:cursor-not-allowed
          {selectedIndex !== null 
            ? 'bg-emerald-500 hover:bg-emerald-400 text-zinc-950 shadow-emerald-900/50 hover:scale-105' 
            : 'bg-zinc-800 text-zinc-500 border border-zinc-700'}"
      >
        Propose for Defense 
        <ChevronRight class="w-4 h-4 {selectedIndex !== null ? 'group-hover:translate-x-1 transition-transform' : ''}" />
      </button>
    </div>
  </div>
</main>