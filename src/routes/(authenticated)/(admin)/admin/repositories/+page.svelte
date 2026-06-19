<script lang="ts">
	import { Album } from '@lucide/svelte';
	import { columns, type Thesis } from './column';
	import DataTable from './data-table.svelte';

	export const data: Thesis[] = [
		{
			id: crypto.randomUUID(),
			title: 'Scalable Microservices with SvelteKit and Rust',
			authors: 'Ada Lovelace, Charles Babbage',
			adviser: 'Dr. Alan Turing',
			category: 'Web Architecture',
			year: 2026,
			abstract: 'An exploration into binding Rust compiled WebAssembly into SvelteKit SSR...',
			keywords: 'SvelteKit, Rust, WebAssembly, Microservices',
			fileKey: 'theses/rust-svelte.pdf',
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
			abstract:
				'Analyzing read/write latencies of Drizzle ORM paired with D1 across global edges...',
			keywords: 'D1, Cloudflare, Edge Computing, Drizzle',
			fileKey: 'theses/d1-latency.pdf',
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
			fileKey: 'theses/ai-ui.pdf',
			fileName: 'ai_ui_generation.pdf',
			createdAt: new Date(),
			updatedAt: new Date()
		}
	];
</script>

<!-- Added a subtle radial gradient background to elevate the premium feel -->
<div class="min-h-screen bg-gray-50 rounded-tl-4xl p-6 md:p-12 font-sans">
	<div class="mx-auto max-w-6xl space-y-8">
		<div>
			<div class="flex flex-row gap-2 items-center">
				<Album class="size-13 p-2 text-emerald-700 bg-emerald-500 rounded-lg" />
				<h1 class="text-3xl font-extrabold tracking-tight md:text-4xl">
					<span
						class="bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent"
					>
						Thesis Repository
					</span>
				</h1>
			</div>

			<p class="mt-2 text-muted-foreground">
				Manage, search, and view academic research documents.
			</p>
		</div>

		<DataTable {data} {columns} />
	</div>
</div>
