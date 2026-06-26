import type { ColumnDef } from '@tanstack/table-core';
import { renderComponent } from '$lib/components/ui/data-table/index.js';
import DataTableSortButton from './data-table-sort-button.svelte';
import DataTableActions from './data-table-actions.svelte';
import type { Thesis } from '$lib/types/Thesis';

export const columns: ColumnDef<Thesis>[] = [
	{
		accessorKey: 'program',
		// Using a separate component to handle the sorting logic and UI
		header: ({ column }) => renderComponent(DataTableSortButton, { title: 'Program', column }),
		cell: ({ row }) => row.getValue<string>('program')?.toUpperCase() ?? ''
	},
	{
		accessorKey: 'title',
		// Using a separate component to handle the sorting logic and UI
		header: ({ column }) => renderComponent(DataTableSortButton, { title: 'Title', column })
	},
	{
		accessorKey: 'authors',
		header: 'Authors'
	},
	{
		accessorKey: 'category',
		header: 'Category'
	},
	{
		accessorKey: 'year',
		header: ({ column }) => renderComponent(DataTableSortButton, { title: 'Year', column })
	},
	{
		id: 'actions',
		// Row actions dropdown
		cell: ({ row }) => renderComponent(DataTableActions, { thesis: row.original })
	}
];
