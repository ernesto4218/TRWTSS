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
		CircleUser,
		TrendingUp,
		FileText,
		Users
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

	// Fake stats
	const stats = {
		theses: '12,400+',
		topics: '340+',
		matchRate: '94%',
		students: '5,200+'
	};
</script>

<div class="flex min-h-svh bg-[#F0F7F4] text-slate-800 font-sans">
	<!-- ░░ LEFT PANEL ░░ -->
	<aside class="relative flex flex-1 flex-col justify-between overflow-hidden px-12 py-10 bg-white">
		<!-- Brand -->
		<div class="relative z-10 flex items-center gap-2">
			<div
				class="grid h-9 w-9 place-items-center rounded-lg border border-emerald-300 bg-emerald-50"
			>
				<GraduationCap size={20} class="text-emerald-700" />
			</div>
			<span class="text-lg font-bold tracking-tight text-slate-800">ThesisRepo</span>
		</div>

		<!-- Hero block -->
		<div class="relative z-10 flex flex-col gap-5">
			<!-- Document stack illustration -->
			<div class="relative h-[130px] w-[110px]" aria-hidden="true">
				<!-- Back doc -->
				<div
					class="absolute bottom-0 left-5 h-[100px] w-[78px] rotate-[8deg] rounded-md border border-emerald-200 bg-[#F8FBF9]"
				></div>
				<!-- Mid doc -->
				<div
					class="absolute bottom-[6px] left-[10px] h-[100px] w-[78px] rotate-[3deg] rounded-md border border-emerald-200 bg-white"
				></div>
				<!-- Front doc -->
				<div
					class="absolute bottom-[12px] left-0 flex h-[100px] w-[78px] flex-col justify-between rounded-md border border-emerald-300 bg-white p-3 shadow-sm"
				>
					<div class="flex flex-col gap-1.5">
						<span class="block h-[3px] w-full rounded-sm bg-emerald-300"></span>
						<span class="block h-[3px] w-full rounded-sm bg-emerald-300"></span>
						<span class="block h-[3px] w-full rounded-sm bg-emerald-300"></span>
						<span class="block h-[3px] w-[55%] rounded-sm bg-emerald-300"></span>
					</div>
					<div
						class="ml-auto grid h-7 w-7 animate-pulse place-items-center rounded-full border border-amber-400 bg-amber-50"
					>
						<Lightbulb size={14} class="text-amber-500" />
					</div>
				</div>
			</div>

			<h1 class="text-5xl font-extrabold leading-[1.08] tracking-[-0.03em] text-slate-800">
				Discover.<br />Research.<br /><span class="text-emerald-600">Innovate.</span>
			</h1>

			<p class="max-w-[34ch] text-sm leading-relaxed text-slate-600">
				A centralized repository for academic theses — with a research discovery engine to spark
				your next breakthrough.
			</p>
		</div>

		<!-- Stats row -->
		<div class="relative z-10 flex items-center gap-6">
			<div class="flex flex-col gap-0.5">
				<strong class="text-xl font-bold tracking-tight text-slate-800">{stats.theses}</strong>
				<span class="text-[0.65rem] uppercase tracking-widest text-emerald-600"
					>Theses archived</span
				>
			</div>
			<div class="h-9 w-px bg-emerald-200"></div>
			<div class="flex flex-col gap-0.5">
				<strong class="text-xl font-bold tracking-tight text-slate-800">{stats.topics}</strong>
				<span class="text-[0.65rem] uppercase tracking-widest text-emerald-600"
					>Research topics</span
				>
			</div>
			<div class="h-9 w-px bg-emerald-200"></div>
			<div class="flex flex-col gap-0.5">
				<strong class="text-xl font-bold tracking-tight text-slate-800">{stats.matchRate}</strong>
				<span class="text-[0.65rem] uppercase tracking-widest text-emerald-600">Relevance rate</span
				>
			</div>
		</div>
	</aside>

	<!-- ░░ RIGHT PANEL ░░ -->
	<main
		class="flex w-xl shrink-0 flex-col items-center justify-center gap-6 border-l border-emerald-200 bg-[#F8FBF9] px-10 py-10"
	>
		<div class="flex w-full max-w-[340px] flex-col gap-6">
			<!-- Login form -->
			{#if view === 'login'}
				<!-- Form header -->
				<div class="flex flex-col gap-2">
					<Badge
						variant="outline"
						class="w-fit gap-1.5 border-emerald-300 bg-emerald-50 text-[0.65rem] text-emerald-700"
					>
						<BookOpen size={11} />
						Secure Access
					</Badge>
					<h2 class="text-2xl font-bold tracking-[-0.025em] text-slate-800">Welcome back</h2>
					<p class="text-sm text-slate-600">Sign in to access your thesis dashboard</p>
				</div>

				<form
					class="flex flex-col gap-4"
					method="POST"
					action="?/signInEmail"
					use:enhance={() => {
						isLoading = true;
						return async ({ result, update }) => {
							if (result.type === 'redirect') {
								await invalidateAll();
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
						<Label for="email" class="text-xs font-medium tracking-wide text-slate-700">
							Institutional Email
						</Label>
						<div class="relative flex items-center">
							<Mail size={15} class="pointer-events-none absolute left-3 text-slate-400" />
							<Input
								id="email"
								name="email"
								type="email"
								placeholder="you@university.edu"
								bind:value={email}
								autocomplete="email"
								required
								class="h-10 border-emerald-300 bg-white pl-9 text-sm text-slate-800 placeholder:text-slate-400
                     focus:border-emerald-500 focus:ring-emerald-500/20"
							/>
						</div>
					</div>

					<!-- Password -->
					<div class="flex flex-col gap-1.5">
						<div class="flex items-center justify-between">
							<Label for="password" class="text-xs font-medium tracking-wide text-slate-700">
								Password
							</Label>
							<a href="/forgot-password" class="text-[0.7rem] text-emerald-600 hover:underline">
								Forgot password?
							</a>
						</div>
						<div class="relative flex items-center">
							<Lock size={15} class="pointer-events-none absolute left-3 text-slate-400" />
							<Input
								id="password"
								name="password"
								type={showPassword ? 'text' : 'password'}
								placeholder="••••••••"
								bind:value={password}
								autocomplete="current-password"
								required
								class="h-10 border-emerald-300 bg-white pl-9 pr-10 text-sm text-slate-800 placeholder:text-slate-400
                     focus:border-emerald-500 focus:ring-emerald-500/20"
							/>
							<button
								type="button"
								onclick={() => (showPassword = !showPassword)}
								aria-label={showPassword ? 'Hide password' : 'Show password'}
								class="absolute right-3 flex items-center text-slate-400 transition-colors hover:text-emerald-600"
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
							class="border-emerald-300 data-[state=checked]:bg-emerald-600 data-[state=checked]:border-emerald-600"
						/>
						<Label for="remember" class="cursor-pointer text-[0.78rem] text-slate-600">
							Keep me signed in for 30 days
						</Label>
					</div>

					<!-- Submit button -->
					<Button
						type="submit"
						disabled={isLoading || !email || !password}
						class="flex h-10 w-full items-center justify-center gap-1.5 rounded-md bg-emerald-600 text-sm font-semibold text-white
                 transition-all hover:bg-emerald-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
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

				<Separator class="bg-emerald-200" />

				<!-- Register -->
				<p class="text-center text-[0.78rem] text-slate-600">
					New to ThesisRepo?&nbsp;
					<button
						onclick={() => (view = 'register')}
						class="font-medium text-emerald-600 hover:underline bg-transparent border-none p-0 cursor-pointer"
					>
						Signup
					</button>
				</p>
			{:else}
				<!-- Form header -->
				<div class="flex flex-col gap-2">
					<Badge
						variant="outline"
						class="w-fit gap-1.5 border-emerald-300 bg-emerald-50 text-[0.65rem] text-emerald-700"
					>
						<BookOpen size={11} />
						Secure Access
					</Badge>
					<h2 class="text-2xl font-bold tracking-[-0.025em] text-slate-800">Create account</h2>
					<p class="text-sm text-slate-600">Create account to access your thesis repositories</p>
				</div>

				<form class="flex flex-col gap-4" method="POST" action="?/signUpEmail" use:enhance>
					<!-- Name -->
					<div class="flex flex-col gap-1.5">
						<Label for="name" class="text-xs font-medium tracking-wide text-slate-700">Name</Label>
						<div class="relative flex items-center">
							<CircleUser size={15} class="pointer-events-none absolute left-3 text-slate-400" />
							<Input
								id="name"
								name="name"
								type="text"
								placeholder="Your full name"
								bind:value={name}
								autocomplete="name"
								required
								class="h-10 border-emerald-300 bg-white pl-9 text-sm text-slate-800 placeholder:text-slate-400
                     focus:border-emerald-500 focus:ring-emerald-500/20"
							/>
						</div>
					</div>

					<!-- Email -->
					<div class="flex flex-col gap-1.5">
						<Label for="email" class="text-xs font-medium tracking-wide text-slate-700">
							Institutional Email
						</Label>
						<div class="relative flex items-center">
							<Mail size={15} class="pointer-events-none absolute left-3 text-slate-400" />
							<Input
								id="email"
								name="email"
								type="email"
								placeholder="you@university.edu"
								bind:value={email}
								autocomplete="email"
								required
								class="h-10 border-emerald-300 bg-white pl-9 text-sm text-slate-800 placeholder:text-slate-400
                     focus:border-emerald-500 focus:ring-emerald-500/20"
							/>
						</div>
					</div>

					<!-- Password -->
					<div class="flex flex-col gap-1.5">
						<div class="flex items-center justify-between">
							<Label for="password" class="text-xs font-medium tracking-wide text-slate-700">
								Password
							</Label>
							<a href="/forgot-password" class="text-[0.7rem] text-emerald-600 hover:underline">
								Forgot password?
							</a>
						</div>
						<div class="relative flex items-center">
							<Lock size={15} class="pointer-events-none absolute left-3 text-slate-400" />
							<Input
								id="password"
								name="password"
								type={showPassword ? 'text' : 'password'}
								placeholder="••••••••"
								bind:value={password}
								autocomplete="current-password"
								required
								class="h-10 border-emerald-300 bg-white pl-9 pr-10 text-sm text-slate-800 placeholder:text-slate-400
                     focus:border-emerald-500 focus:ring-emerald-500/20"
							/>
							<button
								type="button"
								onclick={() => (showPassword = !showPassword)}
								aria-label={showPassword ? 'Hide password' : 'Show password'}
								class="absolute right-3 flex items-center text-slate-400 transition-colors hover:text-emerald-600"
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
						class="flex h-10 w-full items-center justify-center gap-1.5 rounded-md bg-emerald-600 text-sm font-semibold text-white
                 transition-all hover:bg-emerald-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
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

				<Separator class="bg-emerald-200" />

				<!-- Login -->
				<p class="text-center text-[0.78rem] text-slate-600">
					Already have an account?
					<button
						onclick={() => (view = 'login')}
						class="font-medium text-emerald-600 hover:underline bg-transparent border-none p-0 cursor-pointer"
					>
						Login
					</button>
				</p>
			{/if}
		</div>

		<p class="text-[0.65rem] text-slate-400">
			© {new Date().getFullYear()} ThesisRepo · Built for academic excellence
		</p>
	</main>
</div>
