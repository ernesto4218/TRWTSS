<script lang="ts">
	import {
		BookOpen,
		Lightbulb,
		Eye,
		EyeOff,
		GraduationCap,
		ArrowRight,
		Lock,
		Mail,
		CircleUser
	} from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Checkbox } from '$lib/components/ui/checkbox';
	import { Badge } from '$lib/components/ui/badge';
	import { Separator } from '$lib/components/ui/separator';
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { toast } from 'svelte-sonner';

	let email = $state('');
	let password = $state('');
	let name = $state('');
	let showPassword = $state(false);
	let rememberMe = $state(false);
	let isLoading = $state(false);
	let view = $state<'login' | 'register'>('login');
</script>

<div class="flex min-h-svh bg-[#0F1B2D] text-[#E8F4F8] font-sans">
	<!-- ░░ LEFT PANEL ░░ -->
	<aside class="relative flex flex-1 flex-col justify-between overflow-hidden px-12 py-10">
		<!-- Brand -->
		<div class="relative z-10 flex items-center gap-2">
			<div
				class="grid h-9 w-9 place-items-center rounded-lg border border-[#4A9FD4]/30 bg-[#4A9FD4]/10"
			>
				<GraduationCap size={20} class="text-[#4A9FD4]" />
			</div>
			<span class="text-lg font-bold tracking-tight text-[#E8F4F8]">ThesisRepo</span>
		</div>

		<!-- Hero block -->
		<div class="relative z-10 flex flex-col gap-5">
			<!-- Document stack illustration -->
			<div class="relative h-[130px] w-[110px]" aria-hidden="true">
				<!-- Back doc -->
				<div
					class="absolute bottom-0 left-5 h-[100px] w-[78px] rotate-[8deg] rounded-md border border-[#4A9FD4]/25 bg-[#132238]"
				></div>
				<!-- Mid doc -->
				<div
					class="absolute bottom-[6px] left-[10px] h-[100px] w-[78px] rotate-[3deg] rounded-md border border-[#4A9FD4]/25 bg-[#1A3050]"
				></div>
				<!-- Front doc -->
				<div
					class="absolute bottom-[12px] left-0 flex h-[100px] w-[78px] flex-col justify-between rounded-md border border-[#4A9FD4]/50 bg-[#1E3A5F] p-3"
				>
					<div class="flex flex-col gap-1.5">
						<span class="block h-[3px] w-full rounded-sm bg-[#4A9FD4]/35"></span>
						<span class="block h-[3px] w-full rounded-sm bg-[#4A9FD4]/35"></span>
						<span class="block h-[3px] w-full rounded-sm bg-[#4A9FD4]/35"></span>
						<span class="block h-[3px] w-[55%] rounded-sm bg-[#4A9FD4]/35"></span>
					</div>
					<div
						class="ml-auto grid h-7 w-7 animate-pulse place-items-center rounded-full border border-[#F4C95D]/30 bg-[#F4C95D]/10"
					>
						<Lightbulb size={14} class="text-[#F4C95D]" />
					</div>
				</div>
			</div>

			<h1 class="text-5xl font-extrabold leading-[1.08] tracking-[-0.03em] text-[#E8F4F8]">
				Discover.<br />Research.<br /><span class="text-[#4A9FD4]">Innovate.</span>
			</h1>

			<p class="max-w-[34ch] text-sm leading-relaxed text-[#7FA8C4]">
				A centralized repository for academic theses — with an intelligent topic suggestion engine
				to spark your next breakthrough.
			</p>
		</div>

		<!-- Stats row -->
		<div class="relative z-10 flex items-center gap-6">
			<div class="flex flex-col gap-0.5">
				<strong class="text-xl font-bold tracking-tight text-[#E8F4F8]">12,400+</strong>
				<span class="text-[0.65rem] uppercase tracking-widest text-[#567A96]">Theses archived</span>
			</div>
			<div class="h-9 w-px bg-[#4A9FD4]/18"></div>
			<div class="flex flex-col gap-0.5">
				<strong class="text-xl font-bold tracking-tight text-[#E8F4F8]">340+</strong>
				<span class="text-[0.65rem] uppercase tracking-widest text-[#567A96]">Research topics</span>
			</div>
			<div class="h-9 w-px bg-[#4A9FD4]/18"></div>
			<div class="flex flex-col gap-0.5">
				<strong class="text-xl font-bold tracking-tight text-[#E8F4F8]">98%</strong>
				<span class="text-[0.65rem] uppercase tracking-widest text-[#567A96]">Topic match rate</span
				>
			</div>
		</div>
	</aside>

	<!-- ░░ RIGHT PANEL ░░ -->
	<main
		class="flex w-xl shrink-0 flex-col items-center justify-center gap-6 border-l border-[#4A9FD4]/12 bg-[#09121E] px-10 py-10"
	>
		<div class="flex w-full max-w-[340px] flex-col gap-6">
			<!-- Login form -->
			{#if view === 'login'}
				<!-- Form header -->
				<div class="flex flex-col gap-2">
					<Badge
						variant="outline"
						class="w-fit gap-1.5 border-[#4A9FD4]/30 bg-[#4A9FD4]/[0.08] text-[0.65rem] text-[#4A9FD4]"
					>
						<BookOpen size={11} />
						Secure Access
					</Badge>
					<h2 class="text-2xl font-bold tracking-[-0.025em] text-[#E8F4F8]">Welcome back</h2>
					<p class="text-sm text-[#567A96]">Sign in to access your thesis dashboard</p>
				</div>

				<form
					class="flex flex-col gap-4"
					method="POST"
					action="?/signInEmail"
					use:enhance={() => {
						isLoading = true; // Set loading state
						return async ({ result, update }) => {
							if (result.type === 'redirect') {
								// Invalidate all data so the hooks run again on the new page
								await invalidateAll();
								// Navigate to the target
								window.location.href = result.location;
							} else {
								//@ts-ignore
								toast.error(result.data.message);
								await update();
								isLoading = false;
							}
						};
					}}
				>
					<!-- Email -->
					<div class="flex flex-col gap-1.5">
						<Label for="email" class="text-xs font-medium tracking-wide text-[#94A3B8]">
							Institutional Email
						</Label>
						<div class="relative flex items-center">
							<Mail size={15} class="pointer-events-none absolute left-3 text-[#567A96]" />
							<Input
								id="email"
								name="email"
								type="email"
								placeholder="you@university.edu"
								bind:value={email}
								autocomplete="email"
								required
								class="h-10 border-[#4A9FD4]/20 bg-[#0F1B2D] pl-9 text-sm text-[#E8F4F8] placeholder:text-[#3A5570]
                     focus:border-[#4A9FD4]/55 focus:ring-[#4A9FD4]/10"
							/>
						</div>
					</div>

					<!-- Password -->
					<div class="flex flex-col gap-1.5">
						<div class="flex items-center justify-between">
							<Label for="password" class="text-xs font-medium tracking-wide text-[#94A3B8]">
								Password
							</Label>
							<a href="/forgot-password" class="text-[0.7rem] text-[#4A9FD4] hover:underline">
								Forgot password?
							</a>
						</div>
						<div class="relative flex items-center">
							<Lock size={15} class="pointer-events-none absolute left-3 text-[#567A96]" />
							<Input
								id="password"
								name="password"
								type={showPassword ? 'text' : 'password'}
								placeholder="••••••••"
								bind:value={password}
								autocomplete="current-password"
								required
								class="h-10 border-[#4A9FD4]/20 bg-[#0F1B2D] pl-9 pr-10 text-sm text-[#E8F4F8] placeholder:text-[#3A5570]
                     focus:border-[#4A9FD4]/55 focus:ring-[#4A9FD4]/10"
							/>
							<button
								type="button"
								onclick={() => (showPassword = !showPassword)}
								aria-label={showPassword ? 'Hide password' : 'Show password'}
								class="absolute right-3 flex items-center text-[#567A96] transition-colors hover:text-[#4A9FD4]"
							>
								{#if showPassword}
									<EyeOff size={15} />
								{:else}
									<Eye size={15} />
								{/if}
							</button>
						</div>
					</div>

					<!-- Remember me -->
					<div class="flex items-center gap-2">
						<Checkbox
							id="remember"
							bind:checked={rememberMe}
							class="border-[#4A9FD4]/30 data-[state=checked]:bg-[#4A9FD4] data-[state=checked]:border-[#4A9FD4]"
						/>
						<Label for="remember" class="cursor-pointer text-[0.78rem] text-[#7FA8C4]">
							Keep me signed in for 30 days
						</Label>
					</div>

					<!-- Submit button -->
					<Button
						type="submit"
						disabled={isLoading || !email || !password}
						class="flex h-10 w-full items-center justify-center gap-1.5 rounded-md bg-[#4A9FD4] text-sm font-semibold text-[#0F1B2D]
                 transition-all hover:bg-[#3B8EC2] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
					>
						{#if isLoading}
							<svg
								class="h-4 w-4 animate-spin"
								xmlns="http://www.w3.org/2000/svg"
								fill="none"
								viewBox="0 0 24 24"
								aria-hidden="true"
							>
								<circle
									class="opacity-25"
									cx="12"
									cy="12"
									r="10"
									stroke="currentColor"
									stroke-width="4"
								></circle>
								<path
									class="opacity-75"
									fill="currentColor"
									d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4z"
								></path>
							</svg>
							Signing in…
						{:else}
							Sign In
							<ArrowRight size={15} />
						{/if}
					</Button>
				</form>

				<Separator class="bg-[#4A9FD4]/12" />

				<!-- Register -->
				<p class="text-center text-[0.78rem] text-[#567A96]">
					New to ThesisRepo?&nbsp;
					<button
						onclick={() => (view = 'register')}
						class="font-medium text-[#4A9FD4] hover:underline bg-transparent border-none p-0 cursor-pointer"
					>
						Signup
					</button>
				</p>
			{:else}
				<!-- Form header -->
				<div class="flex flex-col gap-2">
					<Badge
						variant="outline"
						class="w-fit gap-1.5 border-[#4A9FD4]/30 bg-[#4A9FD4]/[0.08] text-[0.65rem] text-[#4A9FD4]"
					>
						<BookOpen size={11} />
						Secure Access
					</Badge>
					<h2 class="text-2xl font-bold tracking-[-0.025em] text-[#E8F4F8]">Create account</h2>
					<p class="text-sm text-[#567A96]">Create account to access your thesis repositories</p>
				</div>

				<form class="flex flex-col gap-4" method="POST" action="?/signUpEmail" use:enhance>
					<!-- Name -->
					<div class="flex flex-col gap-1.5">
						<Label for="name" class="text-xs font-medium tracking-wide text-[#94A3B8]">Name</Label>
						<div class="relative flex items-center">
							<CircleUser size={15} class="pointer-events-none absolute left-3 text-[#567A96]" />
							<Input
								id="name"
								name="name"
								type="text"
								placeholder="Your full name"
								bind:value={name}
								autocomplete="name"
								required
								class="h-10 border-[#4A9FD4]/20 bg-[#0F1B2D] pl-9 text-sm text-[#E8F4F8] placeholder:text-[#3A5570]
                     focus:border-[#4A9FD4]/55 focus:ring-[#4A9FD4]/10"
							/>
						</div>
					</div>

					<!-- Email -->
					<div class="flex flex-col gap-1.5">
						<Label for="email" class="text-xs font-medium tracking-wide text-[#94A3B8]">
							Institutional Email
						</Label>
						<div class="relative flex items-center">
							<Mail size={15} class="pointer-events-none absolute left-3 text-[#567A96]" />
							<Input
								id="email"
								name="email"
								type="email"
								placeholder="you@university.edu"
								bind:value={email}
								autocomplete="email"
								required
								class="h-10 border-[#4A9FD4]/20 bg-[#0F1B2D] pl-9 text-sm text-[#E8F4F8] placeholder:text-[#3A5570]
                     focus:border-[#4A9FD4]/55 focus:ring-[#4A9FD4]/10"
							/>
						</div>
					</div>

					<!-- Password -->
					<div class="flex flex-col gap-1.5">
						<div class="flex items-center justify-between">
							<Label for="password" class="text-xs font-medium tracking-wide text-[#94A3B8]">
								Password
							</Label>
							<a href="/forgot-password" class="text-[0.7rem] text-[#4A9FD4] hover:underline">
								Forgot password?
							</a>
						</div>
						<div class="relative flex items-center">
							<Lock size={15} class="pointer-events-none absolute left-3 text-[#567A96]" />
							<Input
								id="password"
								name="password"
								type={showPassword ? 'text' : 'password'}
								placeholder="••••••••"
								bind:value={password}
								autocomplete="current-password"
								required
								class="h-10 border-[#4A9FD4]/20 bg-[#0F1B2D] pl-9 pr-10 text-sm text-[#E8F4F8] placeholder:text-[#3A5570]
                     focus:border-[#4A9FD4]/55 focus:ring-[#4A9FD4]/10"
							/>
							<button
								type="button"
								onclick={() => (showPassword = !showPassword)}
								aria-label={showPassword ? 'Hide password' : 'Show password'}
								class="absolute right-3 flex items-center text-[#567A96] transition-colors hover:text-[#4A9FD4]"
							>
								{#if showPassword}
									<EyeOff size={15} />
								{:else}
									<Eye size={15} />
								{/if}
							</button>
						</div>
					</div>

					<!-- Submit button -->
					<Button
						type="submit"
						disabled={isLoading || !email || !password}
						class="flex h-10 w-full items-center justify-center gap-1.5 rounded-md bg-[#4A9FD4] text-sm font-semibold text-[#0F1B2D]
                 transition-all hover:bg-[#3B8EC2] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
					>
						{#if isLoading}
							<svg
								class="h-4 w-4 animate-spin"
								xmlns="http://www.w3.org/2000/svg"
								fill="none"
								viewBox="0 0 24 24"
								aria-hidden="true"
							>
								<circle
									class="opacity-25"
									cx="12"
									cy="12"
									r="10"
									stroke="currentColor"
									stroke-width="4"
								></circle>
								<path
									class="opacity-75"
									fill="currentColor"
									d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4z"
								></path>
							</svg>
							Signing up…
						{:else}
							Sign up
							<ArrowRight size={15} />
						{/if}
					</Button>
				</form>

				<Separator class="bg-[#4A9FD4]/12" />

				<!-- Login -->
				<p class="text-center text-[0.78rem] text-[#567A96]">
					Already have an account?
					<button
						onclick={() => (view = 'login')}
						class="font-medium text-[#4A9FD4] hover:underline bg-transparent border-none p-0 cursor-pointer"
					>
						Login
					</button>
				</p>
			{/if}
		</div>

		<p class="text-[0.65rem] text-[#2A4560]">
			© {new Date().getFullYear()} ThesisRepo · Built for academic excellence
		</p>
	</main>
</div>
