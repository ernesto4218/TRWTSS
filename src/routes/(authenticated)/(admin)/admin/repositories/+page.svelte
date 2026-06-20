<script lang="ts">
  import { Album, BookOpen, Layers, Clock, TrendingUp, ArrowUpRight } from '@lucide/svelte';
  import { columns } from './column';
  import DataTable from './data-table.svelte';
  import NewRepository from '$lib/components/dialogs/admin/new-repository.svelte';
  import type { Thesis } from '$lib/types/Thesis';

  const mockData: Thesis[] = [
    {
      id: crypto.randomUUID(),
      title: 'Scalable Microservices with SvelteKit and Rust',
      authors: 'Ada Lovelace, Charles Babbage',
      adviser: 'Dr. Alan Turing',
      category: 'Web Architecture',
      year: 2026,
      abstract: 'An exploration into binding Rust compiled WebAssembly into SvelteKit SSR...',
      keywords: 'SvelteKit, Rust, WebAssembly, Microservices',
      fileKey: 'Thesis/rust-svelte.pdf',
      fileName: 'scalable_microservices.pdf',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: crypto.randomUUID(),
      title: 'Edge Database Latency Benchmarks on Cloudflare D1',
      authors: 'Grace Hopper',
      adviser: 'Dr. Edgar Codd',
      category: 'Database Systems',
      year: 2025,
      abstract: 'Analyzing read/write latencies of Drizzle ORM paired with D1 across global edges...',
      keywords: 'D1, Cloudflare, Edge Computing, Drizzle',
      fileKey: 'Thesis/d1-latency.pdf',
      fileName: 'd1_latency_benchmarks.pdf',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: crypto.randomUUID(),
      title: 'AI Code Generation Patterns in Modern UI Libraries',
      authors: 'Margaret Hamilton',
      adviser: 'Dr. John McCarthy',
      category: 'Artificial Intelligence',
      year: 2026,
      abstract: 'Evaluating how LLMs interpret and generate component-based UI frameworks...',
      keywords: 'AI, LLM, UI, Frontend',
      fileKey: 'Thesis/ai-ui.pdf',
      fileName: 'ai_ui_generation.pdf',
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  let { data } = $props<{ data?: { thesis?: Thesis[] } }>();
  let thesis = $derived(data?.thesis || mockData);

  let totalRecords = $derived(thesis.length);
  let uniqueCategories = $derived(new Set(thesis.map((t: any) => t.category)).size);
  let currentYearCount = $derived(thesis.filter((t: any) => t.year === new Date().getFullYear()).length);

  let latestAddition = $derived(
    thesis.length > 0
      ? new Date(Math.max(...thesis.map((t: any) => new Date(t.createdAt || t.year).getTime())))
      : null
  );

  const stats = $derived([
    {
      label: 'Total Thesis',
      value: totalRecords,
      icon: BookOpen,
      accent: false
    },
    {
      label: 'Categories',
      value: uniqueCategories,
      icon: Layers,
      accent: false
    },
    {
      label: 'Added This Year',
      value: currentYearCount,
      icon: TrendingUp,
      accent: true
    },
    {
      label: 'Latest Update',
      value: latestAddition
        ? new Date(latestAddition).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        : 'N/A',
      icon: Clock,
      accent: false
    }
  ]);
</script>

<div class="min-h-screen bg-stone-50 rounded-tl-[2rem] p-6 md:p-8 lg:p-12 font-sans relative overflow-hidden">

  <!-- Ambient accent glow -->
  <div class="absolute -top-24 left-1/3 w-[600px] h-[600px] bg-emerald-500/[0.07] rounded-full blur-[140px] pointer-events-none"></div>
  <div class="absolute top-1/2 -right-32 w-[400px] h-[400px] bg-emerald-400/[0.04] rounded-full blur-[120px] pointer-events-none"></div>

  <!-- Faint dot-grid texture for premium depth -->
  <div
    class="absolute inset-0 opacity-[0.025] pointer-events-none"
    style="background-image: radial-gradient(circle, #064e3b 1px, transparent 1px); background-size: 24px 24px;"
  ></div>

  <div class="mx-auto max-w-7xl space-y-8 relative z-10">

    <!-- Header -->
    <header class="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
      <div class="flex items-center gap-4">
        <div class="flex items-center justify-center h-14 w-14 rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-700 shadow-lg shadow-emerald-900/20 ring-1 ring-emerald-900/10">
          <Album class="h-6.5 w-6.5 text-emerald-50" strokeWidth={1.75} />
        </div>
        <div>
          <div class="flex items-center gap-2.5">
            <h1 class="text-3xl md:text-4xl font-extrabold tracking-tight text-stone-900">
              Thesis Repository
            </h1>
          </div>
          <p class="mt-1.5 text-sm md:text-base text-stone-500 font-medium">
            Manage, search, and view academic research documents.
          </p>
        </div>
      </div>

      <div class="flex-shrink-0">
        <NewRepository />
      </div>
    </header>

    <!-- Stat cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {#each stats as stat}
        <div
          class={`group relative rounded-xl border p-5 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.04)] transition-all duration-300 hover:-translate-y-0.5 overflow-hidden ${
            stat.accent
              ? 'border-emerald-600/20 bg-gradient-to-br from-emerald-50/80 to-white hover:shadow-[0_8px_24px_-8px_rgba(5,150,105,0.25)]'
              : 'border-stone-200 bg-white hover:shadow-[0_4px_16px_-6px_rgba(0,0,0,0.08)]'
          }`}
        >
          {#if stat.accent}
            <div class="absolute top-0 right-0 w-20 h-20 bg-emerald-500/10 rounded-full blur-2xl -translate-y-6 translate-x-6"></div>
          {/if}

          <div class="relative flex items-center gap-3.5">
            <div
              class={`rounded-xl p-2.5 transition-colors duration-300 ${
                stat.accent
                  ? 'bg-emerald-600 shadow-sm shadow-emerald-900/20'
                  : 'bg-stone-100 group-hover:bg-emerald-50'
              }`}
            >
              <stat.icon
                class={`h-5 w-5 transition-colors duration-300 ${
                  stat.accent ? 'text-emerald-50' : 'text-stone-600 group-hover:text-emerald-700'
                }`}
                strokeWidth={1.75}
              />
            </div>
            <div class="min-w-0">
              <p class={`text-[11px] font-bold uppercase tracking-widest ${stat.accent ? 'text-emerald-700/70' : 'text-stone-400'}`}>
                {stat.label}
              </p>
              <p class="text-2xl font-black text-stone-900 tracking-tight leading-none mt-1.5 truncate">
                {stat.value}
              </p>
            </div>
          </div>
        </div>
      {/each}
    </div>

    <!-- Table panel -->
    <div class="rounded-2xl border border-stone-200/80 bg-white shadow-[0_4px_20px_-8px_rgba(0,0,0,0.06)] overflow-hidden">
      <div class="flex items-center justify-between px-6 py-4 border-b border-stone-100 bg-gradient-to-r from-stone-50/60 to-white">
        <div class="flex items-center gap-2">
          <span class="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
          <h2 class="text-sm font-bold text-stone-700 tracking-tight">All Records</h2>
        </div>
        <a href="##" class="hidden sm:inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 transition-colors">
          View archive
          <ArrowUpRight class="h-3.5 w-3.5" strokeWidth={2} />
        </a>
      </div>
      <div class="p-2">
        <DataTable {thesis} {columns} />
      </div>
    </div>

  </div>
</div>