<script lang="ts">
	import StudentSidebar from '$lib/components/student-sidebar.svelte';
	import * as Sidebar from '$lib/components/ui/sidebar/index.js';

	let { children, data } = $props<{
		children?: () => any;
		data: any; // Ideally, replace 'any' with your specific LayoutData type
	}>();
</script>

<Sidebar.Provider class="h-screen w-screen bg-zinc-800">
	<StudentSidebar {data} />

	<main class="flex-1 flex flex-col h-full overflow-hidden">
		<header class="p-2 border-b border-zinc-800 flex items-center justify-between">
			<Sidebar.Trigger class="text-white hover:bg-zinc-800" />
			<p class="text-sm font-medium uppercase tracking-wide text-gray-200">
				Thesis Repository and Topic Suggestion System
			</p>
		</header>

		<div class="flex-1 overflow-y-hidden">
			{@render children?.()}
		</div>
	</main>
</Sidebar.Provider>
