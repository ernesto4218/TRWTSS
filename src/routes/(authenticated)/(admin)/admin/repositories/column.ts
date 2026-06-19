import type { ColumnDef } from '@tanstack/table-core';
import { renderComponent } from '$lib/components/ui/data-table/index.js';
import DataTableSortButton from './data-table-sort-button.svelte';
import DataTableActions from './data-table-actions.svelte';

// Type mapped directly from your Drizzle schema
export type Thesis = {
	id: string;
	title: string;
	authors: string;
	adviser: string;
	category: string;
	year: number;
	abstract: string;
	keywords: string | null;
	fileKey: string;
	fileName: string;
	createdAt: Date;
	updatedAt: Date;
};

export const columns: ColumnDef<Thesis>[] = [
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
