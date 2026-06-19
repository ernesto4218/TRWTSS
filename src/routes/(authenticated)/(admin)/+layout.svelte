<script lang="ts">
	import AdminSidebar from '$lib/components/admin-sidebar.svelte';
	import * as Sidebar from '$lib/components/ui/sidebar/index.js';

	let { children, data } = $props<{
		children?: () => any;
		data: any; // Ideally, replace 'any' with your specific LayoutData type
	}>();
</script>

<Sidebar.Provider class="h-screen w-screen bg-white">
	<AdminSidebar {data} />

	<main class="flex-1 flex flex-col h-full overflow-hidden">
		<header class="p-2 flex items-center justify-between">
			<Sidebar.Trigger class="text-black hover:bg-gray-300" />
			<p class="text-sm font-medium uppercase tracking-wide text-black">
				Thesis Repository and Topic Suggestion System
			</p>
		</header>

		<div class="flex-1 overflow-y-auto">
			{@render children?.()}
		</div>
	</main>
</Sidebar.Provider>
