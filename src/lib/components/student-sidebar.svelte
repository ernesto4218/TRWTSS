<script lang="ts">
  import PlusIcon from '@lucide/svelte/icons/plus';
  import MessageSquareIcon from '@lucide/svelte/icons/message-square';
  import { ChevronsUpDown, LogOut } from '@lucide/svelte';
  import * as Sidebar from '$lib/components/ui/sidebar/index.js';
  import * as DropdownMenu from '$lib/components/ui/dropdown-menu/index.js';
  import * as Avatar from '$lib/components/ui/avatar/index.js';
  import { enhance } from '$app/forms';
  import { goto } from '$app/navigation';
  import { page } from '$app/stores';

  let { data } = $props<{ data: any }>();

  // Use $derived with a function — this ensures reactivity when data changes
  let myHistory = $derived(data?.history ?? []);

  $effect(() => {
    console.log('history:', myHistory);
  });
</script>

<Sidebar.Root class="border-none text-gray-200">
  <div class="bg-zinc-800 h-full flex flex-col">
    <Sidebar.Header class="p-4 ">
      <Sidebar.Menu>
        <Sidebar.MenuItem>
          <Sidebar.MenuButton
            class="flex items-center gap-3 bg-white hover:bg-white/50 text-black font-semibold"
          >
            <a href="/student" data-sveltekit-reload class="flex items-center gap-3 w-full">
              <PlusIcon size={18} />
              <span>New Session</span>
            </a>
          </Sidebar.MenuButton>
        </Sidebar.MenuItem>
      </Sidebar.Menu>
    </Sidebar.Header>

    <Sidebar.Content>
      <Sidebar.Group>
        <Sidebar.GroupLabel>Recent</Sidebar.GroupLabel>
          <Sidebar.GroupContent>
            <Sidebar.Menu>
              {#each myHistory as chat (chat.id)}
                <Sidebar.MenuItem class="py-0.5">
                  <Sidebar.MenuButton isActive={$page.params.id === chat.id} class="hover:bg-white/10 hover:text-white">
                    <a href={`/student/${chat.id}`} class="flex items-center gap-2 w-full">
                      <MessageSquareIcon size={16} />
                      <span class="truncate">{chat.context}</span>
                    </a>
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