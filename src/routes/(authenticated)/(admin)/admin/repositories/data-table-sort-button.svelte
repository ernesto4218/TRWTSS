<script lang="ts">
	import { Button } from '$lib/components/ui/button/index.js';
	import { ArrowUpDown } from '@lucide/svelte';
	import type { Column } from '@tanstack/table-core';
	import type { Thesis } from './column';

	let { title, column }: { title: string; column: Column<Thesis, unknown> } = $props();
</script>

<Button
	variant="ghost"
	size="sm"
	onclick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
	class="-ml-3 h-8 data-[state=open]:bg-accent hover:bg-muted/50"
>
	<span>{title}</span>
	<ArrowUpDown class="ml-2 h-3.5 w-3.5 text-muted-foreground/70" />
</Button>
