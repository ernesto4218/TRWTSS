<script lang="ts">
	import PlusIcon from '@lucide/svelte/icons/plus';
	import MessageSquareIcon from '@lucide/svelte/icons/message-square';
	import SettingsIcon from '@lucide/svelte/icons/settings';
	import GraduationCapIcon from '@lucide/svelte/icons/graduation-cap';
	import * as Sidebar from '$lib/components/ui/sidebar/index.js';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu/index.js';
	import * as Avatar from '$lib/components/ui/avatar/index.js';
	import { ChevronsUpDown, LogOut } from '@lucide/svelte';
	import { enhance } from '$app/forms';

	import { goto } from '$app/navigation';

	// Mock data for student chats
	const recentChats = [
		{ title: 'Algebra Homework Help', url: '#' },
		{ title: 'History Essay Outline', url: '#' },
		{ title: 'Physics Lab Report', url: '#' }
	];

	let { data } = $props<{ data: any }>();
</script>

<Sidebar.Root class="border-none text-gray-200">
	<div class="bg-zinc-800 h-full flex flex-col">
		<!-- 1. New Chat Button -->
		<Sidebar.Header class="p-4 ">
			<Sidebar.Menu>
				<Sidebar.MenuItem>
					<Sidebar.MenuButton
						class="flex items-center gap-3 bg-white hover:bg-white/50 text-black font-semibold"
					>
						<PlusIcon size={18} />
						<span>New Session</span>
					</Sidebar.MenuButton>
				</Sidebar.MenuItem>
			</Sidebar.Menu>
		</Sidebar.Header>

		<Sidebar.Content>
			<!-- 2. Recent Conversations -->
			<Sidebar.Group>
				<Sidebar.GroupLabel>Recent</Sidebar.GroupLabel>
				<Sidebar.GroupContent>
					<Sidebar.Menu>
						{#each recentChats as chat}
							<Sidebar.MenuItem>
								<Sidebar.MenuButton>
									<MessageSquareIcon size={16} />
									<span class="truncate">{chat.title}</span>
								</Sidebar.MenuButton>
							</Sidebar.MenuItem>
						{/each}
					</Sidebar.Menu>
				</Sidebar.GroupContent>
			</Sidebar.Group>
		</Sidebar.Content>

		<!-- 3. Footer: User/Settings -->
		<Sidebar.Footer class="pb-5">
			<Sidebar.Menu>
				<DropdownMenu.Root>
					<DropdownMenu.Trigger class="hover:bg-white/5 p-2 rounded-xl">
						<div class="flex flex-row gap-2 items-center overflow-hidden">
							<Avatar.Root class="shrink-0">
								<Avatar.Image src="https://github.com/evilrabbit.png" alt="@shadcn" />
								<Avatar.Fallback>{data.user.name.charAt(0)}</Avatar.Fallback>
							</Avatar.Root>

							<div class="min-w-0 flex-1 flex flex-col items-start">
								<p class="text-sm font-normal truncate">{data.user.name}</p>
								<p class="text-xs font-normal text-gray-300 truncate">{data.user.email}</p>
							</div>

							<ChevronsUpDown class="size-3" />
						</div>
					</DropdownMenu.Trigger>
					<DropdownMenu.Content>
						<DropdownMenu.Group>
							<DropdownMenu.Label>My Account</DropdownMenu.Label>
							<DropdownMenu.Separator />
							<DropdownMenu.Item>Profile</DropdownMenu.Item>
							<DropdownMenu.Item>
								<form
									method="POST"
									action="/auth/signout"
									use:enhance={() => {
										return async ({ result }) => {
											console.log(result);
											//@ts-ignore
											if (result.success) {
												goto('/auth');
											}
										};
									}}
									class="w-full"
								>
									<button type="submit" class="flex w-full flex-row items-center gap-2">
										<LogOut class="size-4" />
										<span>Log out</span>
									</button>
								</form>
							</DropdownMenu.Item>
						</DropdownMenu.Group>
					</DropdownMenu.Content>
				</DropdownMenu.Root>
			</Sidebar.Menu>
		</Sidebar.Footer>
	</div>
</Sidebar.Root>
