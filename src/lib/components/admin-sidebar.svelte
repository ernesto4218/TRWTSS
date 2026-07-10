<script lang="ts">
	import PlusIcon from '@lucide/svelte/icons/plus';
	import MessageSquareIcon from '@lucide/svelte/icons/message-square';
	import SettingsIcon from '@lucide/svelte/icons/settings';
	import GraduationCapIcon from '@lucide/svelte/icons/graduation-cap';
	import * as Sidebar from '$lib/components/ui/sidebar/index.js';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu/index.js';
	import * as Avatar from '$lib/components/ui/avatar/index.js';
	import {
		Album,
		BookOpen,
		ChevronsUpDown,
		BrainCircuit,
		LogOut,
		ShieldQuestionMark,
		Users,
		LayoutDashboard,
		ChartNoAxesCombined
	} from '@lucide/svelte';
	import { enhance } from '$app/forms';
	import { page } from '$app/stores';
	import { goto } from '$app/navigation';
	import NewRepository from './dialogs/admin/new-repository.svelte';

	// Mock data for student chats
	const dashboard = [
		{ title: 'Dashboard', url: '/admin', icon: LayoutDashboard },
		{ title: 'Analytics', url: '/admin/analytics', icon: ChartNoAxesCombined }
	];

	const thesis = [
		{ title: 'Repositories', url: '/admin/repositories', icon: Album },
		{ title: 'Metadata', url: '/admin/metadata', icon: ShieldQuestionMark },
		{ title: 'Engine', url: '/admin/engine', icon: BrainCircuit }
	];

	const students = [{ title: 'Accounts', url: '/admin/students', icon: Users }];

	let { data } = $props<{ data: any }>();
</script>

<Sidebar.Root class="border-none text-black bg-white!">
	<div class="h-full flex flex-col bg-white">
		<Sidebar.Header class="p-4 ">
			<Sidebar.Menu>
				<Sidebar.MenuItem>
					<Sidebar.MenuButton class="bg-emerald-600 hover:bg-emerald/20 font-semibold">
						<NewRepository />
					</Sidebar.MenuButton>
				</Sidebar.MenuItem>
			</Sidebar.Menu>
		</Sidebar.Header>

		<Sidebar.Content>
			<Sidebar.Group>
				<Sidebar.GroupLabel>Main Menu</Sidebar.GroupLabel>
				<Sidebar.GroupContent>
					<Sidebar.Menu>
						{#each dashboard as nav}
							<Sidebar.MenuItem>
								<Sidebar.MenuButton isActive={$page.url.pathname === nav.url}>
									{#snippet child({ props })}
										{@const Icon = nav.icon}
										<a href={nav.url} {...props}>
											<Icon size={16} />
											<span class="truncate">{nav.title}</span>
										</a>
									{/snippet}
								</Sidebar.MenuButton>
							</Sidebar.MenuItem>
						{/each}
					</Sidebar.Menu>
				</Sidebar.GroupContent>
			</Sidebar.Group>
			<Sidebar.Group>
				<Sidebar.GroupLabel>Thesis</Sidebar.GroupLabel>
				<Sidebar.GroupContent>
					<Sidebar.Menu>
						{#each thesis as nav}
							<Sidebar.MenuItem>
								<Sidebar.MenuButton isActive={$page.url.pathname === nav.url}>
									{#snippet child({ props })}
										{@const Icon = nav.icon}
										<a href={nav.url} {...props}>
											<Icon size={16} />
											<span class="truncate">{nav.title}</span>
										</a>
									{/snippet}
								</Sidebar.MenuButton>
							</Sidebar.MenuItem>
						{/each}
					</Sidebar.Menu>
				</Sidebar.GroupContent>
			</Sidebar.Group>

			<Sidebar.Group>
				<Sidebar.GroupLabel>Students</Sidebar.GroupLabel>
				<Sidebar.GroupContent>
					<Sidebar.Menu>
						{#each students as nav}
							<Sidebar.MenuItem>
								<Sidebar.MenuButton isActive={$page.url.pathname === nav.url}>
									{#snippet child({ props })}
										{@const Icon = nav.icon}
										<a href={nav.url} {...props}>
											<Icon size={16} />
											<span class="truncate">{nav.title}</span>
										</a>
									{/snippet}
								</Sidebar.MenuButton>
							</Sidebar.MenuItem>
						{/each}
					</Sidebar.Menu>
				</Sidebar.GroupContent>
			</Sidebar.Group>
		</Sidebar.Content>

		<Sidebar.Footer class="pb-5">
			<Sidebar.Menu>
				<Sidebar.MenuItem>
					<DropdownMenu.Root>
						<DropdownMenu.Trigger>
							{#snippet child({ props })}
								<Sidebar.MenuButton
									{...props}
									size="lg"
									class="hover:bg-white/5 p-2 rounded-xl data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
								>
									<div class="flex flex-row gap-2 items-center overflow-hidden w-full">
										<Avatar.Root class="shrink-0 h-8 w-8">
											<Avatar.Image src="https://github.com/evilrabbit.png" alt="@shadcn" />
											<Avatar.Fallback>{data.user.name.charAt(0)}</Avatar.Fallback>
										</Avatar.Root>

										<div class="min-w-0 flex-1 flex flex-col items-start">
											<p class="text-sm font-normal truncate">{data.user.name}</p>
											<p class="text-xs font-normal text-gray-500 truncate">{data.user.email}</p>
										</div>

										<ChevronsUpDown class="size-4 ml-auto" />
									</div>
								</Sidebar.MenuButton>
							{/snippet}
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
				</Sidebar.MenuItem>
			</Sidebar.Menu>
		</Sidebar.Footer>
	</div>
</Sidebar.Root>
