<script lang="ts">
	import { Album, BookOpen, Layers, Clock, TrendingUp, ArrowUpRight } from '@lucide/svelte';

	import type { Thesis } from '$lib/types/Thesis';
	import DataTable from './DataTable.svelte';

	let { data } = $props<{ data?: { thesis?: Thesis[] } }>();
	let accounts = $derived(data?.accounts);
</script>

<div
	class="min-h-screen bg-stone-50 rounded-tl-[2rem] p-6 md:p-8 lg:p-12 font-sans relative overflow-hidden"
>
	<!-- Faint dot-grid texture for premium depth -->
	<div
		class="absolute inset-0 opacity-[0.025] pointer-events-none"
		style="background-image: radial-gradient(circle, #064e3b 1px, transparent 1px); background-size: 24px 24px;"
	></div>

	<div class="mx-auto max-w-7xl space-y-8 relative z-10">
		<!-- Header -->
		<header class="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
			<div class="flex items-center gap-4">
				<div
					class="flex items-center justify-center h-14 w-14 rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-700 shadow-lg shadow-emerald-900/20 ring-1 ring-emerald-900/10"
				>
					<Album class="h-6.5 w-6.5 text-emerald-50" strokeWidth={1.75} />
				</div>
				<div>
					<div class="flex items-center gap-2.5">
						<h1 class="text-3xl md:text-4xl font-extrabold tracking-tight text-stone-900">
							Student Accounts
						</h1>
					</div>
					<p class="mt-1.5 text-sm md:text-base text-stone-500 font-medium">
						Manage, search, and view student accounts.
					</p>
				</div>
			</div>
		</header>

		<!-- Table panel -->
		<div
			class="rounded-2xl border border-stone-200/80 bg-white shadow-[0_4px_20px_-8px_rgba(0,0,0,0.06)] overflow-hidden"
		>
			<div
				class="flex items-center justify-between px-6 py-4 border-b border-stone-100 bg-gradient-to-r from-stone-50/60 to-white"
			>
				<div class="flex items-center gap-2">
					<span class="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
					<h2 class="text-sm font-bold text-stone-700 tracking-tight">All Records</h2>
				</div>
			</div>
			<div class="p-2">
				<DataTable {accounts} />
			</div>
		</div>
	</div>
</div>
