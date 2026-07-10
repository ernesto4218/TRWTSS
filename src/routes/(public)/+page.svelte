<script lang="ts">
	import { Button } from '$lib/components/ui/button/index.js';
	import { Badge } from '$lib/components/ui/badge/index.js';
	import { Separator } from '$lib/components/ui/separator/index.js';
	import {
		Search,
		GitCompare,
		Tags,
		FolderTree,
		Gauge,
		ArrowRight,
		GraduationCap,
		BookOpen,
		ShieldCheck,
		Library,
		Clock,
		Users,
		TrendingUp,
		FileText
	} from '@lucide/svelte';

	// ── Fake Data ────────────────────────────────────────────────────────────
	const fakeStats = {
		totalTheses: 2847,
		activeTheses: 1234,
		yearMin: 2015,
		yearMax: 2026,
		totalCategories: 48,
		totalKeywords: 932,
		avgConfidence: 87,
		totalOutputs: 15623,
		successRate: '94%',
		totalStudents: 4560,
		totalDepartments: 12,
		recentSubmissions: 342
	};

	const heroStats = [
		{ label: 'Theses indexed', value: fakeStats.totalTheses.toLocaleString() },
		{ label: 'Categories covered', value: fakeStats.totalCategories.toLocaleString() },
		{ label: 'Keywords tracked', value: fakeStats.totalKeywords.toLocaleString() },
		{ label: 'Students enrolled', value: fakeStats.totalStudents.toLocaleString() }
	];

	// ── Topic graph data ────────────────────────────────────────────────────
	const graphTopics = [
		'Climate Policy',
		'Urban Planning',
		'Public Health',
		'Digital Ethics',
		'Renewable Energy',
		'Social Justice'
	];

	const graphCenter = { x: 210, y: 160 };
	const graphRadius = 118;
	const graphNodes = graphTopics.map((label, i) => {
		const angle = (Math.PI * 2 * i) / graphTopics.length - Math.PI / 2;
		return {
			label,
			x: +(graphCenter.x + graphRadius * Math.cos(angle)).toFixed(1),
			y: +(graphCenter.y + graphRadius * Math.sin(angle)).toFixed(1)
		};
	});

	// ── Steps ──────────────────────────────────────────────────────────────
	const steps = [
		{
			number: '01',
			title: 'Search the repository',
			description:
				'Browse thousands of indexed theses by category, program, or keyword to see what has already been done.',
			icon: Search
		},
		{
			number: '02',
			title: 'Discover related topics',
			description:
				'The system cross-references categories, keywords, and existing work to suggest relevant research directions.',
			icon: FileText
		},
		{
			number: '03',
			title: 'Review & refine',
			description:
				'Each suggestion includes similarity metrics and relevance scores, helping you identify truly novel directions.',
			icon: Gauge
		}
	];

	const features = [
		{
			title: 'Full-text repository search',
			description:
				'Find prior work fast, filtered by program, category, or year, with keyword-level precision.',
			icon: Library
		},
		{
			title: 'Topic discovery engine',
			description:
				"Generates candidate thesis topics grounded in your program's existing body of work.",
			icon: TrendingUp
		},
		{
			title: 'Similarity checking',
			description:
				"Flags overlap against past theses before you invest months in a topic that's already been covered.",
			icon: GitCompare
		},
		{
			title: 'Keyword insights',
			description:
				'Surfaces which terms are trending, saturated, or underexplored across the collection.',
			icon: Tags
		},
		{
			title: 'Category explorer',
			description:
				'Drills into every department and category to see where the gaps and opportunities are.',
			icon: FolderTree
		},
		{
			title: 'Confidence scoring',
			description:
				'Every suggestion is scored, so advisers and students can gauge reliability at a glance.',
			icon: ShieldCheck
		}
	];
</script>

<svelte:head>
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,500&family=Inter:wght@400;500;600&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<div class="landing-root min-h-screen bg-[#F0F5F2] text-slate-900">
	<!-- Header -->
	<header class="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
		<div class="flex items-center gap-2.5">
			<div class="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-800 text-white">
				<GraduationCap class="h-5 w-5" />
			</div>
			<div class="leading-tight">
				<p class="font-display text-[15px] font-semibold tracking-tight text-slate-900">
					Thesis Repository
				</p>
				<p class="text-[11px] tracking-wide text-emerald-700 uppercase">
					& Topic Suggestion System
				</p>
			</div>
		</div>
		<div class="flex items-center gap-3">
			<Button href="/auth" variant="ghost" class="text-sm text-slate-600 hover:text-slate-900"
				>Sign in</Button
			>
			<Button href="/auth" class="gap-1.5 bg-emerald-800 text-sm text-white hover:bg-emerald-700">
				Get started
				<ArrowRight class="h-3.5 w-3.5" />
			</Button>
		</div>
	</header>

	<!-- Hero -->
	<section
		class="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 pt-8 pb-20 lg:grid-cols-[1.1fr_0.9fr] lg:pt-16"
	>
		<div>
			<Badge variant="outline" class="border-emerald-300 bg-emerald-50 text-emerald-700">
				{fakeStats.totalOutputs.toLocaleString()} research topics explored
			</Badge>

			<h1
				class="font-display mt-5 text-4xl leading-[1.08] font-semibold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.4rem]"
			>
				Find a thesis topic <span class="italic text-emerald-700">no one</span> has written yet.
			</h1>

			<p class="mt-5 max-w-xl text-base leading-relaxed text-slate-600">
				Search the full repository, then cross-check your ideas against
				{fakeStats.totalTheses.toLocaleString()} existing theses to surface directions that are original,
				relevant, and scoped to what your program has already covered.
			</p>

			<div class="mt-8 flex flex-wrap items-center gap-3">
				<Button href="/auth" size="lg" class="gap-2 bg-emerald-800 text-white hover:bg-emerald-700">
					Start exploring
					<ArrowRight class="h-4 w-4" />
				</Button>
				<Button
					href="/repositories"
					size="lg"
					variant="outline"
					class="gap-2 border-slate-300 bg-white text-slate-700"
				>
					<BookOpen class="h-4 w-4" />
					Browse repository
				</Button>
			</div>

			<div
				class="mt-10 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-emerald-200 pt-6 sm:grid-cols-4"
			>
				{#each heroStats as s}
					<div>
						<p class="font-display font-mono text-2xl font-semibold text-slate-900">{s.value}</p>
						<p class="mt-0.5 text-xs text-slate-500">{s.label}</p>
					</div>
				{/each}
			</div>
			<p class="mt-4 text-xs text-slate-400">
				Spanning submissions from {fakeStats.yearMin} to {fakeStats.yearMax}.
			</p>
		</div>

		<!-- Topic graph illustration -->
		<div class="relative mx-auto aspect-square w-full max-w-md">
			<div class="graph-sweep absolute inset-0 rounded-full"></div>
			<svg viewBox="0 0 420 320" class="relative h-full w-full">
				{#each graphNodes as node}
					<line
						x1={graphCenter.x}
						y1={graphCenter.y}
						x2={node.x}
						y2={node.y}
						stroke="#6ee7b7"
						stroke-width="1.5"
					/>
				{/each}

				<circle cx={graphCenter.x} cy={graphCenter.y} r="34" fill="#065f46" />
				<text
					x={graphCenter.x}
					y={graphCenter.y - 3}
					text-anchor="middle"
					class="fill-white text-[10px] font-medium"
				>
					Topic
				</text>
				<text
					x={graphCenter.x}
					y={graphCenter.y + 10}
					text-anchor="middle"
					class="fill-white text-[10px] font-medium"
				>
					Explorer
				</text>

				<circle r="4.5" fill="#059669">
					<animateMotion
						dur="3.4s"
						repeatCount="indefinite"
						path={`M${graphCenter.x},${graphCenter.y} L${graphNodes[0]?.x ?? graphCenter.x},${graphNodes[0]?.y ?? graphCenter.y} L${graphCenter.x},${graphCenter.y}`}
					/>
				</circle>

				{#each graphNodes as node}
					<circle cx={node.x} cy={node.y} r="30" fill="white" stroke="#059669" stroke-width="1.5" />
					<foreignObject x={node.x - 34} y={node.y - 15} width="68" height="34">
						<div
							class="flex h-full w-full items-center justify-center px-1 text-center text-[9.5px] leading-tight font-medium text-emerald-900"
						>
							{node.label}
						</div>
					</foreignObject>
				{/each}
			</svg>
		</div>
	</section>

	<!-- How it works -->
	<section class="border-y border-emerald-200 bg-white py-20">
		<div class="mx-auto max-w-6xl px-6">
			<div class="max-w-xl">
				<p class="text-xs font-medium tracking-wide text-emerald-600 uppercase">How it works</p>
				<h2
					class="font-display mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
				>
					From blank page to defensible topic in three steps.
				</h2>
			</div>

			<div class="mt-12 grid grid-cols-1 gap-10 md:grid-cols-3">
				{#each steps as step}
					<div class="relative">
						<div class="flex items-center gap-3">
							<span class="font-display font-mono text-sm text-slate-300">{step.number}</span>
							<div
								class="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600"
							>
								<step.icon class="h-4.5 w-4.5" />
							</div>
						</div>
						<h3 class="mt-4 text-base font-semibold text-slate-900">{step.title}</h3>
						<p class="mt-2 text-sm leading-relaxed text-slate-600">{step.description}</p>
					</div>
				{/each}
			</div>
		</div>
	</section>

	<!-- Feature grid -->
	<section class="mx-auto max-w-6xl px-6 py-20">
		<div class="max-w-xl">
			<p class="text-xs font-medium tracking-wide text-emerald-600 uppercase">What's inside</p>
			<h2
				class="font-display mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
			>
				Everything the system already tracks, in one place.
			</h2>
		</div>

		<div class="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
			{#each features as feature}
				<div
					class="rounded-xl border border-emerald-200 bg-white p-5 transition-shadow hover:shadow-md"
				>
					<div
						class="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700"
					>
						<feature.icon class="h-4.5 w-4.5" />
					</div>
					<h3 class="mt-4 text-sm font-semibold text-slate-900">{feature.title}</h3>
					<p class="mt-1.5 text-sm leading-relaxed text-slate-600">{feature.description}</p>
				</div>
			{/each}
		</div>
	</section>

	<!-- Stats band -->
	<section class="bg-emerald-900 py-16 text-white">
		<div class="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-6 sm:grid-cols-4">
			<div>
				<p class="font-display font-mono text-3xl font-semibold">
					{fakeStats.totalTheses.toLocaleString()}
				</p>
				<p class="mt-1 text-xs tracking-wide text-emerald-200 uppercase">Theses indexed</p>
			</div>
			<div>
				<p class="font-display font-mono text-3xl font-semibold">
					{fakeStats.totalCategories.toLocaleString()}
				</p>
				<p class="mt-1 text-xs tracking-wide text-emerald-200 uppercase">Categories</p>
			</div>
			<div>
				<p class="font-display font-mono text-3xl font-semibold">
					{fakeStats.totalKeywords.toLocaleString()}
				</p>
				<p class="mt-1 text-xs tracking-wide text-emerald-200 uppercase">Keywords tracked</p>
			</div>
			<div>
				<p class="font-display font-mono text-3xl font-semibold">
					{fakeStats.successRate}
				</p>
				<p class="mt-1 text-xs tracking-wide text-emerald-200 uppercase">Success rate</p>
			</div>
		</div>
	</section>

	<!-- CTA -->
	<section class="mx-auto max-w-6xl px-6 py-20 text-center">
		<h2
			class="font-display mx-auto max-w-2xl text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
		>
			Ready to find a topic that's actually yours?
		</h2>
		<p class="mx-auto mt-3 max-w-md text-sm text-slate-600">
			Sign in to search the repository and discover your next research direction.
		</p>
		<div class="mt-7 flex flex-wrap items-center justify-center gap-3">
			<Button href="/auth" size="lg" class="gap-2 bg-emerald-800 text-white hover:bg-emerald-700">
				Get started
				<ArrowRight class="h-4 w-4" />
			</Button>
			<Button
				href="/auth"
				size="lg"
				variant="outline"
				class="border-slate-300 bg-white text-slate-700"
			>
				Sign in
			</Button>
		</div>
	</section>

	<!-- Footer -->
	<footer class="border-t border-emerald-200">
		<div
			class="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row"
		>
			<div class="flex items-center gap-2 text-sm text-slate-500">
				<GraduationCap class="h-4 w-4 text-emerald-600" />
				Thesis Repository and Topic Suggestion System
			</div>
			<p class="text-xs text-slate-400">© {new Date().getFullYear()} All rights reserved.</p>
		</div>
	</footer>
</div>

<style>
	.font-display {
		font-family: 'Fraunces', ui-serif, Georgia, serif;
	}

	.graph-sweep {
		background: conic-gradient(from 0deg, rgba(16, 185, 129, 0.12), transparent 30%);
		animation: sweep 6s linear infinite;
	}

	@keyframes sweep {
		to {
			transform: rotate(360deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.graph-sweep {
			animation: none;
		}
	}
</style>
