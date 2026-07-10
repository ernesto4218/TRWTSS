<script lang="ts">
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import {
		type ColumnDef,
		type ColumnFiltersState,
		type PaginationState,
		type RowSelectionState,
		type SortingState,
		type VisibilityState,
		getCoreRowModel,
		getFilteredRowModel,
		getPaginationRowModel,
		getSortedRowModel
	} from '@tanstack/table-core';

	import * as Table from '$lib/components/ui/table/index.js';
	import { Button } from '$lib/components/ui/button/index.js';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu/index.js';
	import { Input } from '$lib/components/ui/input/index.js';
	import DataTableNameCell from './data-table-name-cell.svelte';
	import DataTableStatusCell from './data-table-status-cell.svelte';

	import {
		FlexRender,
		createSvelteTable,
		renderComponent
	} from '$lib/components/ui/data-table/index.js';

	import DataTableActions from './data-table-actions.svelte';
	import type { Account } from './account';

	// ✅ IMPORTANT FIX: default to empty array
	let { accounts = [] } = $props<{
		accounts?: Account[];
	}>();

	// =========================
	// Columns
	// =========================
	const columns: ColumnDef<Account>[] = [
		{
			accessorKey: 'name',
			header: 'Name',
			cell: ({ row }) =>
				renderComponent(DataTableNameCell, {
					name: row.original.name,
					image: row.original.image
				})
		},
		{
			accessorKey: 'email',
			header: 'Email',
			cell: ({ row }) => row.original.email
		},
		{
			accessorKey: 'createdAt',
			header: 'Created',
			cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString()
		},
		{
			accessorKey: 'updatedAt',
			header: 'Updated',
			cell: ({ row }) => new Date(row.original.updatedAt).toLocaleDateString()
		},
		{
			accessorKey: 'active',
			header: 'Status',
			cell: ({ row }) =>
				renderComponent(DataTableStatusCell, {
					active: row.original.status === 'Active'
				})
		},
		{
			id: 'actions',
			enableHiding: false,
			cell: ({ row }) =>
				renderComponent(DataTableActions, {
					account: row.original
				})
		}
	];

	// =========================
	// State
	// =========================
	let pagination = $state<PaginationState>({
		pageIndex: 0,
		pageSize: 10
	});

	let sorting = $state<SortingState>([]);
	let columnFilters = $state<ColumnFiltersState>([]);
	let rowSelection = $state<RowSelectionState>({});
	let columnVisibility = $state<VisibilityState>({});

	// =========================
	// Table
	// =========================
	const table = createSvelteTable({
		get data() {
			// ✅ extra safety layer
			return accounts ?? [];
		},
		columns,

		state: {
			get pagination() {
				return pagination;
			},
			get sorting() {
				return sorting;
			},
			get columnFilters() {
				return columnFilters;
			},
			get rowSelection() {
				return rowSelection;
			},
			get columnVisibility() {
				return columnVisibility;
			}
		},

		getCoreRowModel: getCoreRowModel(),
		getPaginationRowModel: getPaginationRowModel(),
		getSortedRowModel: getSortedRowModel(),
		getFilteredRowModel: getFilteredRowModel(),

		onPaginationChange: (u) => (pagination = typeof u === 'function' ? u(pagination) : u),

		onSortingChange: (u) => (sorting = typeof u === 'function' ? u(sorting) : u),

		onColumnFiltersChange: (u) => (columnFilters = typeof u === 'function' ? u(columnFilters) : u),

		onColumnVisibilityChange: (u) =>
			(columnVisibility = typeof u === 'function' ? u(columnVisibility) : u),

		onRowSelectionChange: (u) => (rowSelection = typeof u === 'function' ? u(rowSelection) : u)
	});
</script>

<!-- ========================= -->
<!-- FILTER + COLUMNS -->
<!-- ========================= -->
<div class="-mb-8 w-full">
	<div class="flex items-center py-4">
		<Input
			placeholder="Filter names..."
			value={(table.getColumn('name')?.getFilterValue() as string) ?? ''}
			oninput={(e) => table.getColumn('name')?.setFilterValue(e.currentTarget.value)}
			class="max-w-sm"
		/>

		<DropdownMenu.Root>
			<DropdownMenu.Trigger>
				{#snippet child({ props })}
					<Button {...props} variant="outline" class="ms-auto">
						Columns <ChevronDownIcon class="ms-2 size-4" />
					</Button>
				{/snippet}
			</DropdownMenu.Trigger>

			<DropdownMenu.Content align="end">
				{#each table.getAllColumns().filter((c) => c.getCanHide()) as column (column.id)}
					<DropdownMenu.CheckboxItem
						class="capitalize"
						checked={column.getIsVisible()}
						onCheckedChange={(v) => column.toggleVisibility(!!v)}
					>
						{column.id}
					</DropdownMenu.CheckboxItem>
				{/each}
			</DropdownMenu.Content>
		</DropdownMenu.Root>
	</div>

	<!-- ========================= -->
	<!-- TABLE -->
	<!-- ========================= -->
	<div class="rounded-md border">
		<Table.Root>
			<Table.Header>
				{#each table.getHeaderGroups() as headerGroup (headerGroup.id)}
					<Table.Row>
						{#each headerGroup.headers as header (header.id)}
							<Table.Head class="[&:has([role=checkbox])]:ps-3">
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
					<Table.Row data-state={row.getIsSelected() && 'selected'}>
						{#each row.getVisibleCells() as cell (cell.id)}
							<Table.Cell class="[&:has([role=checkbox])]:ps-3">
								<FlexRender content={cell.column.columnDef.cell} context={cell.getContext()} />
							</Table.Cell>
						{/each}
					</Table.Row>
				{:else}
					<Table.Row>
						<Table.Cell colspan={columns.length} class="h-24 text-center">No results.</Table.Cell>
					</Table.Row>
				{/each}
			</Table.Body>
		</Table.Root>
	</div>

	<!-- ========================= -->
	<!-- PAGINATION -->
	<!-- ========================= -->
	<div class="flex items-center justify-end space-x-2 pt-4">
		<div class="text-muted-foreground flex-1 text-sm">
			{table.getFilteredSelectedRowModel().rows.length} of
			{table.getFilteredRowModel().rows.length} row(s) selected.
		</div>

		<div class="space-x-2">
			<Button
				variant="outline"
				size="sm"
				onclick={() => table.previousPage()}
				disabled={!table.getCanPreviousPage()}
			>
				Previous
			</Button>

			<Button
				variant="outline"
				size="sm"
				onclick={() => table.nextPage()}
				disabled={!table.getCanNextPage()}
			>
				Next
			</Button>
		</div>
	</div>
</div>
