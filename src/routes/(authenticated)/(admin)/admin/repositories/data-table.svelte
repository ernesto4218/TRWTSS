<script lang="ts" generics="TData, TValue">
	import {
		type ColumnDef,
		type SortingState,
		type ColumnFiltersState,
		getCoreRowModel,
		getSortedRowModel,
		getFilteredRowModel
	} from '@tanstack/table-core';
	import { createSvelteTable, FlexRender } from '$lib/components/ui/data-table/index.js';
	import * as Table from '$lib/components/ui/table/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Search } from '@lucide/svelte'; // Added search icon

	type DataTableProps<TData, TValue> = {
		columns: ColumnDef<TData, TValue>[];
		thesis: TData[];
	};

	let { thesis, columns }: DataTableProps<TData, TValue> = $props();

	let sorting = $state<SortingState>([]);
	let columnFilters = $state<ColumnFiltersState>([]);

	const table = createSvelteTable({
		get data() {
			return thesis;
		},
		columns,
		getCoreRowModel: getCoreRowModel(),
		getSortedRowModel: getSortedRowModel(),
		getFilteredRowModel: getFilteredRowModel(),
		onSortingChange: (updater) => {
			if (typeof updater === 'function') {
				sorting = updater(sorting);
			} else {
				sorting = updater;
			}
		},
		onColumnFiltersChange: (updater) => {
			if (typeof updater === 'function') {
				columnFilters = updater(columnFilters);
			} else {
				columnFilters = updater;
			}
		},
		state: {
			get sorting() {
				return sorting;
			},
			get columnFilters() {
				return columnFilters;
			}
		}
	});
</script>

<div class="space-y-4">
	<!-- Premium Search Input Area -->
	<div class="flex items-center justify-between">
		<div class="relative w-full max-w-sm">
			<Search class="z-5 absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
			<Input
				placeholder="Search titles..."
				value={(table.getColumn('title')?.getFilterValue() as string) ?? ''}
				oninput={(e) => table.getColumn('title')?.setFilterValue(e.currentTarget.value)}
				class="pl-10 rounded-lg bg-background/50 backdrop-blur-sm border-border/50 focus-visible:ring-1 focus-visible:ring-emerald-600 transition-all"
			/>
		</div>
	</div>

	<!-- Glassmorphic Table Container -->
	<div
	>
		<Table.Root>
			<!-- Subtle header background -->
			<Table.Header class="bg-muted/30">
				{#each table.getHeaderGroups() as headerGroup (headerGroup.id)}
					<Table.Row class="hover:bg-transparent border-border/40">
						{#each headerGroup.headers as header (header.id)}
							<Table.Head colspan={header.colSpan} class="h-12 font-semibold text-foreground/80">
								{#if !header.isPlaceholder}
									<FlexRender
										content={header.column.columnDef.header}
										context={header.getContext()}
									/>
								{/if}
							</Table.Head>
						{/each}
					</Table.Row>
				{/each}
			</Table.Header>
			<Table.Body>
				{#each table.getRowModel().rows as row (row.id)}
					<!-- Enhanced row hover state -->
					<Table.Row
						data-state={row.getIsSelected() && 'selected'}
						class="border-border/20 transition-colors hover:bg-muted/40 data-[state=selected]:bg-muted"
					>
						{#each row.getVisibleCells() as cell (cell.id)}
							<Table.Cell class="p-4 align-middle">
								<FlexRender content={cell.column.columnDef.cell} context={cell.getContext()} />
							</Table.Cell>
						{/each}
					</Table.Row>
				{:else}
					<Table.Row>
						<Table.Cell colspan={columns.length} class="h-32 text-center text-muted-foreground">
							No results found.
						</Table.Cell>
					</Table.Row>
				{/each}
			</Table.Body>
		</Table.Root>
	</div>
</div>
