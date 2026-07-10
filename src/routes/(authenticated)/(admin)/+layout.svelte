<script lang="ts">
	import AdminSidebar from '$lib/components/admin-sidebar.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import * as Sidebar from '$lib/components/ui/sidebar/index.js';
	import { Bell, BookOpen, Search } from '@lucide/svelte';
	import { Avatar } from 'bits-ui';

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
			<div class="flex items-center gap-2 font-semibold text-emerald-700">
				<span class="hidden sm:inline-block">Thesis Repository and Topic Suggestion System</span>
			</div>

			<div class="flex flex-1 items-center justify-end gap-4 md:gap-6">
				<form class="flex-1 md:max-w-md">
					<div class="relative">
						<Search class="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
						<Input
							type="search"
							placeholder="Search repositories, topics, authors..."
							class="w-full appearance-none bg-background pl-8 shadow-none focus-visible:ring-emerald-500"
						/>
					</div>
				</form>
				<Button variant="outline" size="icon" class="relative">
					<Bell class="h-4 w-4" />
					<span class="absolute right-1 top-1 flex h-2 w-2 rounded-full bg-emerald-500"></span>
				</Button>
				<Avatar.Root class="h-9 w-9 border-2 border-emerald-100 rounded-full">
					<Avatar.Image src="https://github.com/shadcn.png" alt="Admin" class="rounded-full" />
					<Avatar.Fallback class="bg-emerald-100 text-emerald-700">AD</Avatar.Fallback>
				</Avatar.Root>
			</div>
		</header>

		<div class="flex-1 overflow-y-auto">
			{@render children?.()}
		</div>
	</main>
</Sidebar.Provider>
