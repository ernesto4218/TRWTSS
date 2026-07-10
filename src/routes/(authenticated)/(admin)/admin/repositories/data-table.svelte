<script lang="ts" generics="TData, TValue">
	import {
		type ColumnDef,
		type SortingState,
		type ColumnFiltersState,
		type PaginationState,
		getCoreRowModel,
		getSortedRowModel,
		getFilteredRowModel,
		getPaginationRowModel
	} from '@tanstack/table-core';
	import { createSvelteTable, FlexRender } from '$lib/components/ui/data-table/index.js';
	import * as Table from '$lib/components/ui/table/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import { Search, ChevronLeft, ChevronRight } from '@lucide/svelte';
	import * as Select from '$lib/components/ui/select/index.js';

	type DataTableProps<TData, TValue> = {
		columns: ColumnDef<TData, TValue>[];
		thesis: TData[];
	};

	let { thesis, columns }: DataTableProps<TData, TValue> = $props();

	let sorting = $state<SortingState>([]);
	let columnFilters = $state<ColumnFiltersState>([]);
	let pagination = $state<PaginationState>({ pageIndex: 0, pageSize: 10 });

	const uniqueYears = $derived(
		[...new Set((thesis as any[]).map((t) => t.year))].sort((a, b) => b - a)
	);
	const uniquePrograms = $derived([...new Set((thesis as any[]).map((t) => t.program))].sort());

	const table = createSvelteTable({
		get data() {
			return thesis;
		},
		columns,
		getCoreRowModel: getCoreRowModel(),
		getSortedRowModel: getSortedRowModel(),
		getFilteredRowModel: getFilteredRowModel(),
		getPaginationRowModel: getPaginationRowModel(),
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
		onPaginationChange: (updater) => {
			if (typeof updater === 'function') {
				pagination = updater(pagination);
			} else {
				pagination = updater;
			}
		},
		state: {
			get sorting() {
				return sorting;
			},
			get columnFilters() {
				return columnFilters;
			},
			get pagination() {
				return pagination;
			}
		}
	});
</script>

<div class="space-y-4">
	<div class="flex flex-wrap items-center gap-3">
		<div class="relative w-full max-w-sm">
			<Search class="z-5 absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
			<Input
				placeholder="Search titles..."
				value={(table.getColumn('title')?.getFilterValue() as string) ?? ''}
				oninput={(e) => table.getColumn('title')?.setFilterValue(e.currentTarget.value)}
				class="pl-10 rounded-lg bg-background/50 backdrop-blur-sm border-border/50 focus-visible:ring-1 focus-visible:ring-emerald-600 transition-all"
			/>
		</div>

		<select
			class="h-9 rounded-lg border border-border/50 bg-background/50 px-3 text-sm backdrop-blur-sm focus:outline-none focus:ring-1 focus:ring-emerald-600"
			value={(table.getColumn('year')?.getFilterValue() as string) ?? ''}
			onchange={(e) => {
				const val = e.currentTarget.value;
				table.getColumn('year')?.setFilterValue(val === '' ? undefined : Number(val));
			}}
		>
			<option value="">All Years</option>
			{#each uniqueYears as year}
				<option value={year}>{year}</option>
			{/each}
		</select>

		<select
			class="h-9 rounded-lg border border-border/50 bg-background/50 px-3 text-sm backdrop-blur-sm focus:outline-none focus:ring-1 focus:ring-emerald-600"
			value={(table.getColumn('program')?.getFilterValue() as string) ?? ''}
			onchange={(e) => {
				const val = e.currentTarget.value;
				table.getColumn('program')?.setFilterValue(val === '' ? undefined : val);
			}}
		>
			<option value="">All Programs</option>
			{#each uniquePrograms as program}
				<option value={program} class="uppercase">{program}</option>
			{/each}
		</select>

		{#if columnFilters.length > 0}
			<button
				onclick={() => table.resetColumnFilters()}
				class="h-9 rounded-lg border border-border/50 px-3 text-sm text-muted-foreground hover:text-foreground transition-colors"
			>
				Clear filters
			</button>
		{/if}
	</div>

	<div>
		<Table.Root>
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

	<div class="flex items-center justify-between px-2 py-4">
		<div class="text-sm text-muted-foreground flex items-center gap-4">
			<span>
				Page <span class="font-medium text-foreground"
					>{table.getState().pagination.pageIndex + 1}</span
				>
				of{' '}
				<span class="font-medium text-foreground">{table.getPageCount() || 1}</span>
			</span>
			<span class="hidden sm:inline-block h-4 w-px bg-border"></span>
			<span class="hidden sm:inline-block">
				Showing {table.getRowModel().rows.length} of {table.getFilteredRowModel().rows.length} results
			</span>
		</div>

		<div class="flex items-center space-x-2">
			<button
				onclick={() => table.previousPage()}
				disabled={!table.getCanPreviousPage()}
				class="flex h-9 items-center justify-center gap-1 rounded-lg border border-border/50 bg-background/50 px-3 text-sm font-medium shadow-sm backdrop-blur-sm transition-colors hover:bg-muted/60 disabled:pointer-events-none disabled:opacity-50 text-foreground/80 hover:text-foreground"
			>
				<ChevronLeft class="h-4 w-4" />
				<span class="hidden sm:inline">Previous</span>
			</button>
			<button
				onclick={() => table.nextPage()}
				disabled={!table.getCanNextPage()}
				class="flex h-9 items-center justify-center gap-1 rounded-lg border border-border/50 bg-background/50 px-3 text-sm font-medium shadow-sm backdrop-blur-sm transition-colors hover:bg-muted/60 disabled:pointer-events-none disabled:opacity-50 text-foreground/80 hover:text-foreground"
			>
				<span class="hidden sm:inline">Next</span>
				<ChevronRight class="h-4 w-4" />
			</button>
		</div>
	</div>
</div>
