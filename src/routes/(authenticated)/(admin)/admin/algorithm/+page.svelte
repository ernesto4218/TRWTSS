<script lang="ts">
	import { Input } from '$lib/components/ui/input';
	import { Button } from '$lib/components/ui/button';
	import {
		BrainCircuit,
		Save,
		SlidersHorizontal,
		AlertTriangle,
		Clock,
		X,
		Plus,
		Type,
		Shield,
		GitMerge,
		Lightbulb,
		BookOpen,
		BarChart3,
		CheckCircle2,
		GraduationCap
	} from '@lucide/svelte';
	import { toast } from 'svelte-sonner';

	let isSaving = $state(false);

	// ── Engine Controls ──────────────────────────────────────────────
	let engineEnabled = $state(true);
	let suggestionReviewRequired = $state(false); // admin must approve before students see results
	let recencyYears = $state(5);
	let analysisDepth = $state<'titles' | 'abstracts' | 'full'>('abstracts');

	// ── Frequency Thresholds ─────────────────────────────────────────
	let overusedThreshold = $state(25); // keyword used > N times → saturated
	let gapThreshold = $state(5); // keyword used < N times → research gap

	// ── Scoring Weights (must sum to 100) ────────────────────────────
	let weightFrequency = $state(40); // how rare is the keyword?
	let weightRecency = $state(30); // how recently was it last used?
	let weightDemand = $state(30); // how often do students express interest in it?
	const weightTotal = $derived(weightFrequency + weightRecency + weightDemand);
	const weightsValid = $derived(weightTotal === 100);

	// ── Similarity Detection ─────────────────────────────────────────
	let similarityThreshold = $state(75); // % match → flag as too similar to existing thesis
	let similarityScope = $state<'title' | 'abstract' | 'both'>('both');

	// ── Suggestion Output ────────────────────────────────────────────
	let suggestionsPerStudent = $state(5);
	let minConfidenceScore = $state(60); // only show suggestions scoring above this

	// ── Scope ────────────────────────────────────────────────────────
	let scopeMode = $state<'global' | 'per_department'>('per_department');

	// ── Generation Templates ─────────────────────────────────────────
	let newTemplate = $state('');
	let templates = $state([
		'Development of a [Gap Keyword]-Based System for [Department]',
		'Assessing the Impact of [Gap Keyword] on [User Interest]',
		'A [Gap Keyword] Approach to Improving [User Interest]',
		'Design and Implementation of a [Gap Keyword] Framework for [Department]',
		'Comparative Analysis of [Gap Keyword] Methods in [User Interest]'
	]);

	// ── Stop Words / Blacklist ───────────────────────────────────────
	let blacklistedWordInput = $state('');
	let blacklistedWords = $state([
		'System',
		'Application',
		'Study',
		'Web App',
		'Database',
		'Project',
		'Research',
		'Analysis',
		'Review'
	]);

	// ── Handlers ─────────────────────────────────────────────────────
	function removeBlacklistWord(word: string) {
		blacklistedWords = blacklistedWords.filter((w) => w !== word);
	}

	function addBlacklistWord(e: Event) {
		e.preventDefault();
		const val = blacklistedWordInput.trim();
		if (!val || blacklistedWords.includes(val)) return;
		blacklistedWords = [...blacklistedWords, val];
		blacklistedWordInput = '';
	}

	function removeTemplate(i: number) {
		templates = templates.filter((_, idx) => idx !== i);
	}

	function addTemplate(e: Event) {
		e.preventDefault();
		if (!newTemplate.trim()) return;
		templates = [...templates, newTemplate.trim()];
		newTemplate = '';
	}

	async function handleSave() {
		if (!weightsValid) {
			toast.error('Scoring weights must add up to exactly 100%.');
			return;
		}
		isSaving = true;
		await new Promise((r) => setTimeout(r, 800));
		toast.success('Engine configuration saved.');
		isSaving = false;
	}
</script>

<div
	class="min-h-screen bg-stone-50 rounded-tl-[2rem] p-6 md:p-8 lg:p-12 font-sans relative overflow-hidden"
>
	<div
		class="absolute inset-0 opacity-[0.025] pointer-events-none"
		style="background-image: radial-gradient(circle, #064e3b 1px, transparent 1px); background-size: 24px 24px;"
	></div>

	<div class="mx-auto space-y-8 relative z-10">
		<!-- ── Header ── -->
		<header class="flex items-start justify-between gap-4">
			<div class="flex items-center gap-4">
				<div
					class="flex items-center justify-center h-14 w-14 rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-700 shadow-lg shadow-indigo-900/20 ring-1 ring-indigo-900/10 shrink-0"
				>
					<BrainCircuit class="h-6.5 w-6.5 text-indigo-50" strokeWidth={1.75} />
				</div>
				<div>
					<div class="flex items-center gap-2.5">
						<h1 class="text-3xl md:text-4xl font-extrabold tracking-tight text-stone-900">
							Engine Configuration
						</h1>
					</div>
					<p class="mt-1.5 text-sm text-stone-500 font-medium">
						Control how the system discovers research gaps, scores keywords, and generates thesis
						topic suggestions.
					</p>
				</div>
			</div>

			<Button
				onclick={handleSave}
				disabled={isSaving}
				class="h-10 gap-2 shrink-0 rounded-xl bg-indigo-600 px-5 text-[13px] font-semibold text-white shadow-sm shadow-indigo-900/20 hover:bg-indigo-700 disabled:opacity-70"
			>
				<Save class="h-4 w-4" />
				{isSaving ? 'Saving...' : 'Save settings'}
			</Button>
		</header>

		<!-- ── Row 1 ── -->
		<div class="flex flex-row items-start gap-5 w-full">
			<!-- Left col -->
			<div class="flex flex-col gap-5 w-full max-w-xl">
				<!-- Engine Controls -->
				<section
					class="flex flex-col gap-0 overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_4px_20px_-8px_rgba(0,0,0,0.06)]"
				>
					<div class="flex items-center gap-3 border-b border-stone-100 bg-stone-50/60 px-5 py-4">
						<div
							class="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-900 text-white shadow-sm"
						>
							<BrainCircuit class="h-4 w-4" strokeWidth={1.75} />
						</div>
						<div>
							<h2 class="text-[14px] font-bold text-stone-900 tracking-tight">Engine Controls</h2>
							<p class="text-[12px] text-stone-500">Core on/off and behavioural settings</p>
						</div>
					</div>

					<div class="divide-y divide-stone-100">
						<!-- Engine on/off -->
						<div class="flex items-center justify-between px-5 py-4">
							<div>
								<p class="text-[13px] font-semibold text-stone-800">Topic suggestion engine</p>
								<p class="text-[12px] text-stone-400 mt-0.5">
									Students see AI-generated thesis topic suggestions.
								</p>
							</div>
							<button
								type="button"
								onclick={() => (engineEnabled = !engineEnabled)}
								class={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${engineEnabled ? 'bg-indigo-600' : 'bg-stone-200'}`}
								aria-label="Toggle suggestion engine"
							>
								<span
									class={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ${engineEnabled ? 'translate-x-4' : 'translate-x-0'}`}
								></span>
							</button>
						</div>

						<!-- Recency bias -->
						<div class="flex items-center justify-between px-5 py-4">
							<div>
								<p class="text-[13px] font-semibold text-stone-800 flex items-center gap-1.5">
									<Clock class="h-3.5 w-3.5 text-stone-400" strokeWidth={1.75} /> Recency window
								</p>
								<p class="text-[12px] text-stone-400 mt-0.5">
									Only theses submitted within this period are analyzed.
								</p>
							</div>
							<select
								bind:value={recencyYears}
								class="h-8 rounded-lg border border-stone-200 bg-stone-50 px-2 text-[12px] font-medium text-stone-700 outline-none focus:border-stone-400"
							>
								<option value={1}>Last 1 year</option>
								<option value={3}>Last 3 years</option>
								<option value={5}>Last 5 years</option>
								<option value={10}>Last 10 years</option>
								<option value={0}>All time</option>
							</select>
						</div>

						<!-- Analysis depth -->
						<div class="flex items-center justify-between px-5 py-4">
							<div>
								<p class="text-[13px] font-semibold text-stone-800 flex items-center gap-1.5">
									<BookOpen class="h-3.5 w-3.5 text-stone-400" strokeWidth={1.75} /> Analysis depth
								</p>
								<p class="text-[12px] text-stone-400 mt-0.5">
									How deeply each thesis is scanned for keywords.
								</p>
							</div>
							<select
								bind:value={analysisDepth}
								class="h-8 rounded-lg border border-stone-200 bg-stone-50 px-2 text-[12px] font-medium text-stone-700 outline-none focus:border-stone-400"
							>
								<option value="titles">Titles only</option>
								<option value="abstracts">Titles + abstracts</option>
							</select>
						</div>

						<!-- Gap scope -->
						<div class="flex items-center justify-between px-5 py-4">
							<div>
								<p class="text-[13px] font-semibold text-stone-800 flex items-center gap-1.5">
									<GraduationCap class="h-3.5 w-3.5 text-stone-400" strokeWidth={1.75} /> Gap detection
									scope
								</p>
								<p class="text-[12px] text-stone-400 mt-0.5">
									Measure keyword gaps across all theses or within each department separately.
								</p>
							</div>
							<select
								bind:value={scopeMode}
								class="h-8 rounded-lg border border-stone-200 bg-stone-50 px-2 text-[12px] font-medium text-stone-700 outline-none focus:border-stone-400"
							>
								<option value="global">Global</option>
								<option value="per_department">Per department</option>
							</select>
						</div>
					</div>
				</section>

				<!-- Frequency Thresholds -->
				<section
					class="flex flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_4px_20px_-8px_rgba(0,0,0,0.06)] transition-shadow duration-300 hover:shadow-[0_8px_28px_-10px_rgba(0,0,0,0.1)]"
				>
					<div
						class="flex items-center justify-between border-b border-stone-100 bg-stone-50/60 px-5 py-4"
					>
						<div class="flex items-center gap-3">
							<div
								class="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-900/20"
							>
								<SlidersHorizontal class="h-4 w-4" strokeWidth={1.75} />
							</div>
							<div>
								<h2 class="text-[14px] font-bold text-stone-900 tracking-tight">
									Frequency Thresholds
								</h2>
								<p class="text-[12px] text-stone-500">
									Classify keywords as saturated, normal, or a gap
								</p>
							</div>
						</div>
					</div>

					<div class="p-5 space-y-5">
						<div class="space-y-2">
							<div class="flex items-center justify-between">
								<label for="overused" class="text-[13px] font-semibold text-stone-700"
									>"Saturated" threshold</label
								>
								<span class="text-[12px] font-medium text-red-600 bg-red-50 px-2 py-0.5 rounded-md"
									>&gt;{overusedThreshold} theses</span
								>
							</div>
							<p class="text-[12px] text-stone-400 leading-relaxed">
								Keywords appearing in more than this many theses are considered saturated and
								removed from suggestions.
							</p>
							<input
								type="range"
								id="overused"
								min="5"
								max="100"
								bind:value={overusedThreshold}
								class="w-full accent-red-500"
							/>
						</div>

						<hr class="border-stone-100" />

						<div class="space-y-2">
							<div class="flex items-center justify-between">
								<label for="gap" class="text-[13px] font-semibold text-stone-700"
									>"Research gap" threshold</label
								>
								<span
									class="text-[12px] font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md"
									>&lt;{gapThreshold} theses</span
								>
							</div>
							<p class="text-[12px] text-stone-400 leading-relaxed">
								Keywords appearing in fewer theses than this are flagged as research gaps and
								prioritized heavily in suggestions.
							</p>
							<input
								type="range"
								id="gap"
								min="0"
								max="20"
								bind:value={gapThreshold}
								class="w-full accent-emerald-600"
							/>
						</div>
					</div>
				</section>
			</div>

			<!-- Right col -->
			<div class="flex flex-col gap-5 w-full max-w-xl">
				<!-- Scoring Weights -->
				<section
					class="flex flex-col overflow-hidden rounded-2xl border {weightsValid
						? 'border-stone-200/80'
						: 'border-amber-300'} bg-white shadow-[0_4px_20px_-8px_rgba(0,0,0,0.06)] transition-all duration-300"
				>
					<div
						class="flex items-center justify-between border-b {weightsValid
							? 'border-stone-100 bg-stone-50/60'
							: 'border-amber-100 bg-amber-50/40'} px-5 py-4"
					>
						<div class="flex items-center gap-3">
							<div
								class="flex h-9 w-9 items-center justify-center rounded-xl {weightsValid
									? 'bg-indigo-600 shadow-indigo-900/20'
									: 'bg-amber-500 shadow-amber-900/20'} text-white shadow-sm"
							>
								<BarChart3 class="h-4 w-4" strokeWidth={1.75} />
							</div>
							<div>
								<h2 class="text-[14px] font-bold text-stone-900 tracking-tight">Scoring Weights</h2>
								<p class="text-[12px] text-stone-500">
									How each factor contributes to a suggestion's score
								</p>
							</div>
						</div>
						<span
							class="rounded-full px-2.5 py-0.5 text-[12px] font-semibold ring-1 {weightsValid
								? 'bg-emerald-50 text-emerald-700 ring-emerald-600/15'
								: 'bg-amber-50 text-amber-700 ring-amber-500/20'}"
						>
							{weightTotal}% / 100%
						</span>
					</div>

					<div class="p-5 space-y-5">
						{#if !weightsValid}
							<div
								class="flex items-center gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3 py-2.5"
							>
								<AlertTriangle class="h-4 w-4 text-amber-500 shrink-0" strokeWidth={1.75} />
								<p class="text-[12px] text-amber-700 font-medium">
									Weights must total exactly 100%. Current total: {weightTotal}%.
								</p>
							</div>
						{/if}

						<div class="space-y-2">
							<div class="flex items-center justify-between">
								<label for="w-freq" class="text-[13px] font-semibold text-stone-700"
									>Keyword rarity</label
								>
								<span
									class="text-[12px] font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md"
									>{weightFrequency}%</span
								>
							</div>
							<p class="text-[12px] text-stone-400">
								How underexplored the keyword is in the repository. Higher weight = stronger bias
								toward rare topics.
							</p>
							<input
								type="range"
								id="w-freq"
								min="0"
								max="100"
								bind:value={weightFrequency}
								class="w-full accent-indigo-600"
							/>
						</div>

						<hr class="border-stone-100" />

						<div class="space-y-2">
							<div class="flex items-center justify-between">
								<label for="w-rec" class="text-[13px] font-semibold text-stone-700"
									>Recency score</label
								>
								<span
									class="text-[12px] font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md"
									>{weightRecency}%</span
								>
							</div>
							<p class="text-[12px] text-stone-400">
								How recently the keyword last appeared. Penalizes stale topics that may have surged
								in older batches.
							</p>
							<input
								type="range"
								id="w-rec"
								min="0"
								max="100"
								bind:value={weightRecency}
								class="w-full accent-indigo-600"
							/>
						</div>
					</div>
				</section>

				<!-- Similarity Detection -->
				<section
					class="flex flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_4px_20px_-8px_rgba(0,0,0,0.06)] transition-shadow duration-300 hover:shadow-[0_8px_28px_-10px_rgba(0,0,0,0.1)]"
				>
					<div class="flex items-center gap-3 border-b border-stone-100 bg-stone-50/60 px-5 py-4">
						<div
							class="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-900 text-white shadow-sm"
						>
							<GitMerge class="h-4 w-4" strokeWidth={1.75} />
						</div>
						<div>
							<h2 class="text-[14px] font-bold text-stone-900 tracking-tight">
								Similarity Detection
							</h2>
							<p class="text-[12px] text-stone-500">
								Prevent suggestions that are too close to existing theses
							</p>
						</div>
					</div>

					<div class="p-5 space-y-5">
						<div class="space-y-2">
							<div class="flex items-center justify-between">
								<label for="sim" class="text-[13px] font-semibold text-stone-700"
									>Similarity cutoff</label
								>
								<span
									class="text-[12px] font-medium text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md"
									>&ge;{similarityThreshold}% match</span
								>
							</div>
							<p class="text-[12px] text-stone-400 leading-relaxed">
								Suggested titles with a cosine similarity score at or above this value against any
								existing thesis are automatically suppressed.
							</p>
							<input
								type="range"
								id="sim"
								min="50"
								max="100"
								bind:value={similarityThreshold}
								class="w-full accent-amber-500"
							/>
						</div>

						<hr class="border-stone-100" />

						<div class="flex items-center justify-between">
							<div>
								<p class="text-[13px] font-semibold text-stone-700">Compare against</p>
								<p class="text-[12px] text-stone-400 mt-0.5">
									Which parts of existing theses are checked for similarity.
								</p>
							</div>
							<select
								bind:value={similarityScope}
								class="h-8 rounded-lg border border-stone-200 bg-stone-50 px-2 text-[12px] font-medium text-stone-700 outline-none focus:border-stone-400"
							>
								<option value="title">Titles only</option>
								<option value="abstract">Abstracts only</option>
								<option value="both">Titles + abstracts</option>
							</select>
						</div>
					</div>
				</section>

				<!-- Output Controls -->
				<section
					class="flex flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_4px_20px_-8px_rgba(0,0,0,0.06)] transition-shadow duration-300 hover:shadow-[0_8px_28px_-10px_rgba(0,0,0,0.1)]"
				>
					<div class="flex items-center gap-3 border-b border-stone-100 bg-stone-50/60 px-5 py-4">
						<div
							class="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-900/20"
						>
							<Lightbulb class="h-4 w-4" strokeWidth={1.75} />
						</div>
						<div>
							<h2 class="text-[14px] font-bold text-stone-900 tracking-tight">Suggestion Output</h2>
							<p class="text-[12px] text-stone-500">What students receive from the engine</p>
						</div>
					</div>

					<div class="divide-y divide-stone-100">
						<div class="flex items-center justify-between px-5 py-4">
							<div>
								<p class="text-[13px] font-semibold text-stone-800">Topics per student</p>
								<p class="text-[12px] text-stone-400 mt-0.5">
									Max number of suggestions shown per generation run.
								</p>
							</div>
							<select
								bind:value={suggestionsPerStudent}
								class="h-8 rounded-lg border border-stone-200 bg-stone-50 px-2 text-[12px] font-medium text-stone-700 outline-none focus:border-stone-400"
							>
								<option value={3}>3 topics</option>
								<option value={5}>5 topics</option>
								<option value={8}>8 topics</option>
								<option value={10}>10 topics</option>
							</select>
						</div>

						<div class="px-5 py-4 space-y-2">
							<div class="flex items-center justify-between">
								<label for="confidence" class="text-[13px] font-semibold text-stone-800"
									>Minimum confidence score</label
								>
								<span
									class="text-[12px] font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md"
									>{minConfidenceScore}%</span
								>
							</div>
							<p class="text-[12px] text-stone-400">
								Suggestions scoring below this threshold are discarded even if they pass similarity
								checks.
							</p>
							<input
								type="range"
								id="confidence"
								min="10"
								max="95"
								bind:value={minConfidenceScore}
								class="w-full accent-emerald-600"
							/>
						</div>
					</div>
				</section>
			</div>
		</div>

		<!-- ── Row 2: full width ── -->
		<div class="flex flex-row items-start gap-5 w-full">
			<!-- Generation Templates -->
			<section
				class="flex flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_4px_20px_-8px_rgba(0,0,0,0.06)] transition-shadow duration-300 hover:shadow-[0_8px_28px_-10px_rgba(0,0,0,0.1)] w-full max-w-xl"
			>
				<div class="flex items-center gap-3 border-b border-stone-100 bg-stone-50/60 px-5 py-4">
					<div
						class="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-900 text-white shadow-sm"
					>
						<Type class="h-4 w-4" strokeWidth={1.75} />
					</div>
					<div>
						<h2 class="text-[14px] font-bold text-stone-900 tracking-tight">
							Title Generation Templates
						</h2>
						<p class="text-[12px] text-stone-500">
							Sentence frames the engine uses to construct thesis title suggestions
						</p>
					</div>
					<span
						class="ml-auto rounded-full bg-stone-100 px-2.5 py-0.5 text-[12px] font-semibold text-stone-600"
					>
						{templates.length} templates
					</span>
				</div>

				<div class="p-5 space-y-4">
					<p class="text-[12px] text-stone-400 leading-relaxed">
						Placeholders: <code class="bg-stone-100 px-1 py-0.5 rounded text-stone-600 text-[11px]"
							>[Gap Keyword]</code
						>
						— the underexplored topic found by gap analysis ·
						<code class="bg-stone-100 px-1 py-0.5 rounded text-stone-600 text-[11px]"
							>[User Interest]</code
						>
						— the student's stated area of interest ·
						<code class="bg-stone-100 px-1 py-0.5 rounded text-stone-600 text-[11px]"
							>[Department]</code
						>
						— the student's enrolled department or track.
					</p>

					<ul class="space-y-2">
						{#each templates as template, i}
							<li
								class="flex items-center justify-between gap-2 rounded-xl border border-stone-200 bg-stone-50/70 px-3 py-2.5"
							>
								<div class="flex items-center gap-2 min-w-0">
									<CheckCircle2 class="h-3.5 w-3.5 text-emerald-500 shrink-0" strokeWidth={2} />
									<span class="text-[13px] text-stone-700 truncate">{template}</span>
								</div>
								<button
									onclick={() => removeTemplate(i)}
									class="text-stone-400 hover:text-red-500 transition-colors shrink-0"
								>
									<X class="h-4 w-4" />
								</button>
							</li>
						{/each}
					</ul>

					<form onsubmit={addTemplate} class="flex gap-2 pt-1">
						<Input
							bind:value={newTemplate}
							placeholder="e.g., A [Gap Keyword] Framework for [Department] Research"
							class="h-9 text-[13px] rounded-lg border-stone-200 bg-white/50"
						/>
						<Button
							type="submit"
							class="h-9 shrink-0 gap-1.5 rounded-lg bg-stone-900 px-3 text-[13px] text-white hover:bg-stone-800"
						>
							<Plus class="h-3.5 w-3.5" /> Add
						</Button>
					</form>
				</div>
			</section>

			<!-- Stop Words / Blacklist -->
			<section
				class="group/card flex flex-col overflow-hidden rounded-2xl border border-red-100 bg-white shadow-[0_4px_20px_-8px_rgba(0,0,0,0.06)] transition-shadow duration-300 hover:shadow-[0_8px_28px_-10px_rgba(239,68,68,0.12)] w-full max-w-xl"
			>
				<div
					class="flex items-center justify-between border-b border-red-100 bg-red-50/30 px-5 py-4"
				>
					<div class="flex items-center gap-3">
						<div
							class="flex h-9 w-9 items-center justify-center rounded-xl bg-red-500 text-white shadow-sm shadow-red-900/20"
						>
							<Shield class="h-4 w-4" strokeWidth={1.75} />
						</div>
						<div>
							<h2 class="text-[14px] font-bold text-stone-900 tracking-tight">
								Stop Words & Blacklist
							</h2>
							<p class="text-[12px] text-stone-500">Excluded from keyword extraction entirely</p>
						</div>
					</div>
					<span
						class="rounded-full bg-red-100/70 px-2.5 py-0.5 text-[12px] font-semibold text-red-600 ring-1 ring-red-500/15"
					>
						{blacklistedWords.length} words
					</span>
				</div>

				<div class="p-5 space-y-4">
					<p class="text-[12px] text-stone-400 leading-relaxed">
						Generic, overly broad, or academically hollow terms. These are stripped from thesis
						titles and abstracts before keyword extraction runs — they will never appear as
						suggested topics.
					</p>

					<div class="flex flex-wrap gap-2">
						{#each blacklistedWords as word}
							<span
								class="inline-flex items-center gap-1 rounded-lg bg-stone-100 px-2.5 py-1 text-[12px] font-medium text-stone-700 border border-stone-200/60"
							>
								{word}
								<button
									onclick={() => removeBlacklistWord(word)}
									class="text-stone-400 hover:text-stone-900 transition-colors"
								>
									<X class="h-3 w-3" />
								</button>
							</span>
						{/each}
					</div>

					<form onsubmit={addBlacklistWord} class="flex gap-2 pt-1">
						<Input
							bind:value={blacklistedWordInput}
							placeholder="Add stop word..."
							class="h-9 text-[13px] rounded-lg border-stone-200 bg-white/50"
						/>
						<Button
							type="submit"
							class="h-9 shrink-0 rounded-lg bg-stone-900 px-3 text-[13px] text-white hover:bg-stone-800"
						>
							Add
						</Button>
					</form>
				</div>
			</section>
		</div>
	</div>
</div>
