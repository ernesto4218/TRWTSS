<script lang="ts">
  import {
    ArrowLeft,
    Sparkles,
    BookOpen,
    Hash,
    CheckCircle,
    Clock,
    FileText,
    Send,
    ShieldCheck,
    ChevronRight,
    AlertCircle,
  } from '@lucide/svelte';
  import { fade, fly, scale } from 'svelte/transition';
  import { quintOut, backOut } from 'svelte/easing';
  import { goto } from '$app/navigation';
  import { toast } from 'svelte-sonner';

  // ── Types ──────────────────────────────────────────────────────────────────

  interface ProposalState {
    topic: string;
    program: string;
    category: string;
    keywords: string[];
    historyId: string;
  }

  type SubmitStatus = 'idle' | 'submitting' | 'success';

  // ── Data ───────────────────────────────────────────────────────────────────

  let { data } = $props();

  // Navigation state passed via goto() — read from browser history API
  const states = (typeof window !== 'undefined' ? window.history.state?.sveltekit?.state : null) as ProposalState | null;
  console.log(states);
  const topic: string     = states?.topic     ?? data?.topic     ?? '';
  const program: string   = states?.program   ?? data?.program   ?? '';
  const category: string  = states?.category  ?? data?.category  ?? '';
  const keywords: string[] = states?.keywords ?? data?.keywords  ?? [];
  const historyId: string = states?.historyId ?? data?.id        ?? '';

  // ── State ──────────────────────────────────────────────────────────────────

  let submitStatus: SubmitStatus = $state('idle');
  let confirmChecked: boolean = $state(false);

  // Split topic at colon for breakdown display
  const hasColon = topic.includes(':');
  const [mainTitle, subTitle] = hasColon
    ? topic.split(':').map((s: string) => s.trim())
    : [topic, ''];

  // ── Handlers ───────────────────────────────────────────────────────────────

  async function submitProposal(): Promise<void> {
    if (!confirmChecked || submitStatus !== 'idle') return;

    submitStatus = 'submitting';

    try {
      // POST to your SvelteKit form action or API route
      const res = await fetch(`/student/${historyId}/pre-approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ historyId, topic, program, category, keywords }),
      });

      if (!res.ok) throw new Error('Submission failed');

      submitStatus = 'success';
    } catch {
      toast.error('Something went wrong. Please try again.');
      submitStatus = 'idle';
    }
  }
</script>

<main
  class="flex flex-col items-center w-full min-h-screen bg-zinc-900 rounded-none md:rounded-tl-4xl p-4 md:p-6 text-zinc-100 overflow-x-hidden overflow-y-auto"
  in:fade={{ duration: 400 }}
>

  {#if submitStatus === 'success'}
    <!-- ── Success state ───────────────────────────────────────────────────── -->
    <div
      class="flex flex-col items-center justify-center min-h-screen max-w-lg w-full text-center gap-6 pb-20"
      in:scale={{ duration: 500, easing: backOut }}
    >
      <div class="relative">
        <div class="w-24 h-24 rounded-full bg-emerald-500/10 border-2 border-emerald-500/30 flex items-center justify-center">
          <CheckCircle class="w-12 h-12 text-emerald-400" />
        </div>
        <span class="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center">
          <Sparkles class="w-3.5 h-3.5 text-zinc-950" />
        </span>
      </div>

      <div class="space-y-2">
        <h1 class="text-3xl font-semibold text-zinc-100">Proposal Submitted!</h1>
        <p class="text-zinc-500 text-sm leading-relaxed">
          Your thesis topic has been forwarded for pre-approval. Your adviser will review it before your upcoming defense.
        </p>
      </div>

      <div class="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-2xl p-5 text-left space-y-3">
        <p class="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">Submitted Topic</p>
        <p class="text-sm text-zinc-200 leading-snug font-medium">{topic}</p>
        <div class="flex flex-wrap gap-2 pt-1">
          <span class="text-[10px] bg-zinc-700/60 border border-zinc-600/50 text-zinc-400 px-2.5 py-1 rounded-full">{program}</span>
          <span class="text-[10px] bg-zinc-700/60 border border-zinc-600/50 text-zinc-400 px-2.5 py-1 rounded-full">{category}</span>
        </div>
      </div>

      <div class="flex items-center gap-2 text-xs text-zinc-600">
        <Clock class="w-3.5 h-3.5 shrink-0" />
        <span>Awaiting adviser review — you'll be notified once approved.</span>
      </div>

      <a
        href="/student"
        class="flex items-center gap-2 px-6 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 text-sm font-medium transition-all"
      >
        Back to Generator
        <ChevronRight class="w-4 h-4" />
      </a>
    </div>

  {:else}
    <!-- ── Main proposal form ──────────────────────────────────────────────── -->
    <div class="max-w-2xl w-full mt-4 md:mt-8 mb-10 space-y-8">

      <!-- Back -->
      <a
        href="/student/{historyId}"
        class="inline-flex items-center gap-2 text-zinc-500 hover:text-zinc-300 text-sm transition-colors group"
        in:fly={{ y: -10, duration: 400, delay: 100 }}
      >
        <ArrowLeft class="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Back to Topics
      </a>

      <!-- Header -->
      <div class="space-y-2" in:fly={{ y: 20, duration: 500, delay: 150, easing: quintOut }}>
        <div class="flex items-center gap-2">
          <span class="text-[10px] uppercase tracking-widest font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-700/40 px-2.5 py-1 rounded-md">
            Pre-Approval
          </span>
        </div>
        <h1 class="text-3xl md:text-4xl font-semibold text-zinc-100 leading-tight">
          Propose for Defense
        </h1>
        <p class="text-zinc-500 text-base">
          Review your selected topic before submitting it for adviser pre-approval.
        </p>
      </div>

      <!-- Progress steps -->
      <div
        class="flex items-center gap-0"
        in:fly={{ y: 15, duration: 400, delay: 250, easing: quintOut }}
      >
        {#each [
          { label: 'Generate', done: true },
          { label: 'Select', done: true },
          { label: 'Pre-Approve', done: false, active: true },
          { label: 'Defense', done: false },
        ] as step, i}
          <div class="flex items-center {i < 3 ? 'flex-1' : ''}">
            <div class="flex flex-col items-center gap-1.5">
              <div class="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold border transition-colors
                {step.done 
                  ? 'bg-emerald-500 border-emerald-500 text-zinc-950' 
                  : step.active 
                    ? 'bg-zinc-800 border-emerald-500 text-emerald-400' 
                    : 'bg-zinc-800 border-zinc-700 text-zinc-600'}"
              >
                {#if step.done}
                  <CheckCircle class="w-4 h-4" />
                {:else}
                  {i + 1}
                {/if}
              </div>
              <span class="text-[10px] uppercase tracking-wider font-semibold whitespace-nowrap
                {step.done ? 'text-emerald-400' : step.active ? 'text-zinc-300' : 'text-zinc-600'}">
                {step.label}
              </span>
            </div>
            {#if i < 3}
              <div class="flex-1 h-px mx-2 mb-5 {step.done ? 'bg-emerald-500/50' : 'bg-zinc-700/60'}"></div>
            {/if}
          </div>
        {/each}
      </div>

      <!-- Selected topic card -->
      <div
        class="rounded-2xl border border-zinc-700/60 bg-zinc-800/40 overflow-hidden"
        in:fly={{ y: 20, duration: 500, delay: 350, easing: quintOut }}
      >
        <div class="px-5 py-3 border-b border-zinc-700/60 flex items-center gap-2 bg-zinc-800/60">
          <FileText class="w-4 h-4 text-zinc-500" />
          <span class="text-xs text-zinc-500 uppercase tracking-widest font-semibold">Selected Topic</span>
        </div>

        <div class="p-5 space-y-4">
          {#if hasColon}
            <!-- Broken down view -->
            <div class="space-y-3">
              <div class="space-y-1">
                <p class="text-[10px] text-zinc-500 uppercase tracking-widest">Main Focus</p>
                <p class="text-base font-semibold text-zinc-100 leading-snug">{mainTitle}</p>
              </div>
              <div class="h-px bg-zinc-700/50"></div>
              <div class="space-y-1">
                <p class="text-[10px] text-zinc-500 uppercase tracking-widest">Scope / Context</p>
                <p class="text-sm text-zinc-400 leading-snug">{subTitle}</p>
              </div>
            </div>
          {:else}
            <p class="text-base font-semibold text-zinc-100 leading-snug">{topic}</p>
          {/if}

          <!-- Meta row -->
          <div class="flex flex-wrap gap-2 pt-1 border-t border-zinc-700/40">
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-700/50 border border-zinc-600/50 text-zinc-300 text-xs">
              <BookOpen class="w-3 h-3 text-zinc-500" />{program}
            </span>
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-700/50 border border-zinc-600/50 text-zinc-300 text-xs">
              <BookOpen class="w-3 h-3 text-zinc-500" />{category}
            </span>
            {#each keywords as kw}
              <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-900/30 border border-emerald-700/40 text-emerald-300 text-xs">
                <Hash class="w-2.5 h-2.5" />{kw}
              </span>
            {/each}
          </div>
        </div>
      </div>

      <!-- What happens next -->
      <div
        class="rounded-2xl border border-zinc-700/60 bg-zinc-800/30 p-5 space-y-4"
        in:fly={{ y: 20, duration: 500, delay: 450, easing: quintOut }}
      >
        <p class="text-xs text-zinc-500 uppercase tracking-widest font-semibold">What happens next</p>
        <div class="space-y-3">
          {#each [
            { icon: Send, label: 'Submission', desc: 'Your topic is forwarded to your assigned adviser for review.' },
            { icon: ShieldCheck, label: 'Pre-Approval', desc: 'Adviser reviews the topic for relevance, scope, and feasibility.' },
            { icon: CheckCircle, label: 'Defense Clearance', desc: 'Once approved, your topic is cleared for the upcoming thesis defense.' },
          ] as step, i}
            <div class="flex items-start gap-3">
              <div class="w-7 h-7 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center shrink-0 mt-0.5">
                <svelte:component this={step.icon} class="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <div>
                <p class="text-xs font-semibold text-zinc-300">{step.label}</p>
                <p class="text-xs text-zinc-500 mt-0.5">{step.desc}</p>
              </div>
            </div>
          {/each}
        </div>
      </div>

      <!-- Confirmation checkbox -->
      <div
        class="rounded-2xl border transition-colors duration-300 p-5
          {confirmChecked ? 'border-emerald-700/50 bg-emerald-900/10' : 'border-zinc-700/60 bg-zinc-800/30'}"
        in:fly={{ y: 20, duration: 500, delay: 550, easing: quintOut }}
      >
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <div
          class="flex items-start gap-3 cursor-pointer"
          onclick={() => confirmChecked = !confirmChecked}
        >
          <div class="w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors duration-200
            {confirmChecked ? 'bg-emerald-500 border-emerald-500' : 'bg-zinc-800 border-zinc-600'}"
          >
            {#if confirmChecked}
              <svg class="w-3 h-3 text-zinc-950" viewBox="0 0 12 12" fill="none">
                <path d="M2 6l3 3 5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            {/if}
          </div>
          <div>
            <p class="text-sm font-medium text-zinc-200">I confirm this is my intended thesis topic</p>
            <p class="text-xs text-zinc-500 mt-1">
              By submitting, I understand this topic will be reviewed by my adviser and forwarded for the upcoming thesis defense schedule.
            </p>
          </div>
        </div>
      </div>

      <!-- Warning if no topic -->
      {#if !topic}
        <div
          class="flex items-center gap-3 rounded-xl border border-yellow-700/40 bg-yellow-900/10 px-4 py-3 text-sm text-yellow-400"
          in:fade={{ duration: 300 }}
        >
          <AlertCircle class="w-4 h-4 shrink-0" />
          No topic data found. Please go back and select a topic first.
        </div>
      {/if}

      <!-- Submit button -->
      <div class="flex justify-end pb-20" in:fly={{ y: 10, duration: 400, delay: 650, easing: quintOut }}>
        <button
          disabled={!confirmChecked || submitStatus === 'submitting' || !topic}
          onclick={submitProposal}
          class="flex items-center gap-2.5 px-7 py-3.5 rounded-xl font-semibold text-sm transition-all duration-300 shadow-lg group disabled:cursor-not-allowed
            {confirmChecked && topic
              ? 'bg-emerald-500 hover:bg-emerald-400 text-zinc-950 shadow-emerald-900/50 hover:scale-105'
              : 'bg-zinc-800 text-zinc-500 border border-zinc-700'}"
        >
          {#if submitStatus === 'submitting'}
            <svg class="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
            </svg>
            Submitting…
          {:else}
            <Send class="w-4 h-4 {confirmChecked ? 'group-hover:translate-x-0.5 transition-transform' : ''}" />
            Submit for Pre-Approval
          {/if}
        </button>
      </div>

    </div>
  {/if}
</main>