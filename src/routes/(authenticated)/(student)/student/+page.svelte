<script lang="ts">
	import {
		Sparkles,
		BrainCircuit,
		Code,
		MessageSquare,
		RefreshCw,
		ArrowRight,
		X,
		ChevronDown
	} from '@lucide/svelte';
	import * as Popover from '$lib/components/ui/popover/index.js';
	import * as Select from '$lib/components/ui/select/index.js';
	import { programs } from '$lib/constants.js';
	import { onMount, onDestroy } from 'svelte';
	import { toast } from 'svelte-sonner';
	import { goto } from '$app/navigation';

	let { data } = $props();

	// Form state
	let selectedProgram = $state('');
	let selectedCategory = $state('');
	let selectedKeywords = $state<string[]>([]);
	let keywordSearch = $state('');
	let categorySearch = $state('');
	let context = $state('');
	let loading = $state(false);
	let msgIndex = $state(0);
	let intervalMsg: ReturnType<typeof setInterval>;

	// Display suggestions state
	let displayedSuggestions = $state<any[]>([]);

	// Computed form data
	let formData = $derived({
		program: selectedProgram,
		category: selectedCategory,
		keyword: selectedKeywords,
		context: context
	});

	// Derived triggers for dropdowns
	const triggerProgram = $derived(
		programs.find((p) => p.label === selectedProgram)?.label ?? 'Select program'
	);

	const triggerCategory = $derived(
		data.categories.find((c: { id: string; name: string }) => c.id === selectedCategory)?.name ??
			'Category'
	);

	const filteredCategories = $derived(
		data.categories.filter((cat: { id: string; name: string }) =>
			cat.name.toLowerCase().includes(categorySearch.toLowerCase())
		)
	);

	const filteredKeywords = $derived(
		data.keywords.filter((kw: { id: string; name: string }) =>
			kw.name.toLowerCase().includes(keywordSearch.toLowerCase())
		)
	);

	// Check if form is valid
	const isValid = $derived(
		selectedCategory !== '' && selectedKeywords.length >= 3 && context.length < 1000
	);

	// Helper functions
	function toggleKeyword(id: string) {
		if (selectedKeywords.includes(id)) {
			selectedKeywords = selectedKeywords.filter((k) => k !== id);
		} else {
			selectedKeywords = [...selectedKeywords, id];
		}
	}

	function removeKeyword(id: string) {
		selectedKeywords = selectedKeywords.filter((k) => k !== id);
	}

	const keywordLabel = (id: string) =>
		data.keywords.find((k: { id: string; name: string }) => k.id === id)?.name ?? '';

	// Large pool of thesis suggestions
	const allThesisSuggestions = [
		// AI & Technology
		{
			title: "Deep learning for early Alzheimer's detection using MRI imaging",
			icon: Code,
			program: 'Computer Science',
			category: 'AI & Healthcare',
			keywords: [
				'Deep Learning',
				'Medical Imaging',
				'Neurodegenerative Diseases',
				'Early Detection'
			],
			context:
				"Explore CNN and transformer-based architectures for detecting early-stage Alzheimer's disease from brain MRI scans."
		},
		{
			title: 'Natural language processing for sentiment analysis in financial markets',
			icon: Code,
			program: 'Computer Science',
			category: 'AI & Finance',
			keywords: ['NLP', 'Sentiment Analysis', 'Financial Markets', 'Predictive Modeling'],
			context:
				'Investigate how NLP models can predict market movements by analyzing news articles and social media sentiment.'
		},
		{
			title: 'Reinforcement learning for autonomous drone navigation in urban environments',
			icon: Code,
			program: 'Robotics',
			category: 'AI & Robotics',
			keywords: [
				'Reinforcement Learning',
				'Autonomous Systems',
				'Drone Navigation',
				'Urban Environments'
			],
			context:
				'Develop and test RL algorithms for safe drone navigation in complex urban settings with obstacle avoidance.'
		},
		{
			title: 'Generative AI for drug discovery: Molecular design and optimization',
			icon: Sparkles,
			program: 'Bioinformatics',
			category: 'AI & Biotechnology',
			keywords: ['Generative AI', 'Drug Discovery', 'Molecular Design', 'Deep Learning'],
			context:
				'Use GANs and diffusion models to generate novel molecular structures for pharmaceutical applications.'
		},

		// Social Sciences & Media
		{
			title: 'Social media algorithms and political polarization among Gen Z voters',
			icon: BrainCircuit,
			program: 'Political Science',
			category: 'Digital Media & Political Science',
			keywords: ['Social Media', 'Political Discourse', 'Gen Z', 'Algorithms'],
			context:
				'Investigate how algorithmic content curation on TikTok and Instagram creates echo chambers and influences voting behavior.'
		},
		{
			title: 'The impact of influencer marketing on consumer behavior in emerging markets',
			icon: MessageSquare,
			program: 'Marketing',
			category: 'Digital Marketing',
			keywords: [
				'Influencer Marketing',
				'Consumer Behavior',
				'Emerging Markets',
				'Social Commerce'
			],
			context:
				'Analyze how influencer endorsements affect purchasing decisions across different demographic segments in developing economies.'
		},
		{
			title: 'Remote work and organizational culture: A post-pandemic longitudinal study',
			icon: BrainCircuit,
			program: 'Business Administration',
			category: 'Organizational Behavior',
			keywords: ['Remote Work', 'Organizational Culture', 'Employee Productivity', 'Hybrid Models'],
			context:
				'Examine how remote and hybrid work models have transformed organizational culture and employee engagement over 3+ years.'
		},
		{
			title: 'Digital divide and educational inequality in underserved communities',
			icon: Sparkles,
			program: 'Education',
			category: 'Education Technology',
			keywords: ['Digital Divide', 'Educational Inequality', 'EdTech', 'Underserved Communities'],
			context:
				'Study the impact of unequal technology access on educational outcomes in low-income school districts.'
		},

		// Business & Blockchain
		{
			title: 'Blockchain for pharmaceutical supply chain transparency and counterfeit prevention',
			icon: MessageSquare,
			program: 'Business Administration',
			category: 'Technology & Business',
			keywords: ['Blockchain', 'Supply Chain', 'Transparency', 'Pharmaceuticals'],
			context:
				'Analyze blockchain adoption challenges and traceability benefits in pharmaceutical supply chains to prevent counterfeiting.'
		},
		{
			title: 'Sustainable finance: ESG metrics and corporate performance correlation',
			icon: Sparkles,
			program: 'Finance',
			category: 'Sustainable Finance',
			keywords: ['ESG', 'Sustainability', 'Corporate Performance', 'Impact Investing'],
			context:
				'Investigate the relationship between ESG ratings and financial performance across Fortune 500 companies.'
		},
		{
			title:
				'Cryptocurrency adoption in emerging economies: Opportunities and regulatory challenges',
			icon: Code,
			program: 'Finance',
			category: 'FinTech',
			keywords: ['Cryptocurrency', 'Emerging Economies', 'Regulation', 'Financial Inclusion'],
			context:
				'Examine factors driving cryptocurrency adoption in developing countries and the regulatory responses to this trend.'
		},

		// Environmental Science
		{
			title: 'Nature-based solutions vs. engineered infrastructure for coastal resilience',
			icon: Sparkles,
			program: 'Environmental Science',
			category: 'Environmental Science & Urban Planning',
			keywords: ['Climate Adaptation', 'Coastal Communities', 'Green Infrastructure', 'Resilience'],
			context:
				'Compare effectiveness of mangrove restoration, artificial reefs, and seawalls in protecting coastal megacities from sea-level rise.'
		},
		{
			title: 'Machine learning for climate change prediction and extreme weather event detection',
			icon: Code,
			program: 'Environmental Science',
			category: 'Climate Science',
			keywords: ['Machine Learning', 'Climate Prediction', 'Extreme Weather', 'Data Science'],
			context:
				'Apply ML algorithms to satellite and climate data for improved prediction of extreme weather events.'
		},
		{
			title: 'Plastic waste management and circular economy in ASEAN countries',
			icon: BrainCircuit,
			program: 'Environmental Science',
			category: 'Waste Management',
			keywords: ['Plastic Waste', 'Circular Economy', 'ASEAN', 'Sustainability'],
			context:
				'Evaluate plastic waste management strategies and circular economy adoption across Southeast Asian nations.'
		},

		// Psychology & Health
		{
			title:
				'Mental health interventions in the workplace: Effectiveness and implementation barriers',
			icon: BrainCircuit,
			program: 'Psychology',
			category: 'Mental Health',
			keywords: [
				'Mental Health',
				'Workplace Interventions',
				'Well-being',
				'Implementation Science'
			],
			context:
				'Systematic review and meta-analysis of workplace mental health program effectiveness and implementation challenges.'
		},
		{
			title: 'Gamification in physical therapy adherence among elderly patients',
			icon: Code,
			program: 'Healthcare',
			category: 'Digital Health',
			keywords: ['Gamification', 'Physical Therapy', 'Elderly Care', 'Adherence'],
			context:
				'Study how gamified rehabilitation apps improve exercise adherence and recovery outcomes in older adults.'
		},
		{
			title: 'AI-assisted mental health screening using smartphone behavioral data',
			icon: Code,
			program: 'Psychology',
			category: 'Digital Mental Health',
			keywords: ['Mental Health Screening', 'Smartphone Data', 'AI', 'Behavioral Patterns'],
			context:
				'Develop machine learning models to detect depression and anxiety patterns from smartphone usage metrics.'
		},

		// Urban Planning & Infrastructure
		{
			title: 'Smart city technologies for traffic congestion reduction in metropolitan areas',
			icon: MessageSquare,
			program: 'Urban Planning',
			category: 'Smart Cities',
			keywords: ['Smart Cities', 'Traffic Management', 'IoT', 'Urban Mobility'],
			context:
				'Evaluate the effectiveness of IoT sensors and AI traffic management systems in reducing urban congestion.'
		},
		{
			title: 'Urban heat island effect and green infrastructure in tropical cities',
			icon: Sparkles,
			program: 'Urban Planning',
			category: 'Sustainable Urban Development',
			keywords: [
				'Urban Heat Island',
				'Green Infrastructure',
				'Tropical Cities',
				'Climate Resilience'
			],
			context:
				'Analyze the cooling effects of green roofs, parks, and vertical gardens on urban microclimates.'
		},
		{
			title: 'Affordable housing policies in ASEAN megacities: A comparative analysis',
			icon: BrainCircuit,
			program: 'Public Policy',
			category: 'Housing Policy',
			keywords: ['Affordable Housing', 'ASEAN', 'Megacities', 'Policy Analysis'],
			context:
				'Compare housing affordability strategies in Jakarta, Manila, Bangkok, and Ho Chi Minh City.'
		},

		// Ethics & Governance
		{
			title: 'Ethical frameworks for autonomous vehicle decision-making in unavoidable accidents',
			icon: BrainCircuit,
			program: 'Ethics',
			category: 'AI Ethics',
			keywords: ['Autonomous Vehicles', 'Ethics', 'Decision-making', 'AI Safety'],
			context:
				'Investigate moral algorithms and public acceptance of autonomous vehicle crash-optimization strategies.'
		},
		{
			title: 'Data privacy and algorithmic bias in AI hiring systems',
			icon: Code,
			program: 'Computer Science',
			category: 'AI Ethics',
			keywords: ['Data Privacy', 'Algorithmic Bias', 'AI Hiring', 'Fairness'],
			context:
				'Examine the ethical implications and fairness of AI-powered recruitment tools in HR practices.'
		},
		{
			title: 'Regulatory frameworks for AI governance in Southeast Asia',
			icon: MessageSquare,
			program: 'Law',
			category: 'Technology Law',
			keywords: ['AI Governance', 'Regulation', 'Southeast Asia', 'Policy'],
			context:
				'Analyze emerging regulatory approaches to AI in Singapore, Malaysia, Thailand, and Indonesia.'
		},

		// Agriculture & Food Security
		{
			title:
				'Precision agriculture using drone imagery and computer vision for crop health monitoring',
			icon: Code,
			program: 'Agriculture',
			category: 'AgriTech',
			keywords: ['Precision Agriculture', 'Drone Imagery', 'Computer Vision', 'Crop Monitoring'],
			context:
				'Develop and evaluate computer vision models for early detection of crop diseases from drone-captured imagery.'
		},
		{
			title: 'Climate-smart agriculture practices and food security in vulnerable regions',
			icon: Sparkles,
			program: 'Agriculture',
			category: 'Climate Agriculture',
			keywords: [
				'Climate-smart Agriculture',
				'Food Security',
				'Vulnerable Regions',
				'Sustainability'
			],
			context:
				'Assess the adoption and effectiveness of climate-resilient farming techniques in drought-prone areas.'
		},

		// Transportation & Logistics
		{
			title: 'Last-mile delivery optimization using AI and autonomous vehicles',
			icon: Code,
			program: 'Logistics',
			category: 'Supply Chain',
			keywords: ['Last-mile Delivery', 'AI', 'Autonomous Vehicles', 'Optimization'],
			context:
				'Design and test route optimization algorithms for autonomous delivery vehicles in urban settings.'
		},
		{
			title:
				'Electric vehicle adoption drivers and infrastructure challenges in developing countries',
			icon: BrainCircuit,
			program: 'Transportation',
			category: 'Sustainable Transport',
			keywords: ['Electric Vehicles', 'Infrastructure', 'Developing Countries', 'Adoption'],
			context:
				'Identify key factors influencing EV adoption and assess charging infrastructure readiness in emerging economies.'
		},

		// Cybersecurity
		{
			title: 'Zero-trust architecture implementation in cloud-native enterprise environments',
			icon: Code,
			program: 'Cybersecurity',
			category: 'Network Security',
			keywords: ['Zero-trust', 'Cloud-native', 'Cybersecurity', 'Enterprise'],
			context:
				'Evaluate zero-trust security model implementation strategies and effectiveness in modern cloud infrastructures.'
		},
		{
			title: 'Deepfake detection using multimodal AI and facial micro-expression analysis',
			icon: Code,
			program: 'Cybersecurity',
			category: 'AI Security',
			keywords: ['Deepfake Detection', 'Multimodal AI', 'Facial Analysis', 'Digital Forensics'],
			context:
				'Develop hybrid AI models combining visual, audio, and behavioral cues for enhanced deepfake detection.'
		},
		{
			title: 'Privacy-preserving federated learning for healthcare data sharing',
			icon: BrainCircuit,
			program: 'Cybersecurity',
			category: 'Privacy & Security',
			keywords: ['Federated Learning', 'Privacy', 'Healthcare', 'Data Sharing'],
			context:
				'Design and evaluate federated learning frameworks that enable collaborative healthcare ML without compromising patient privacy.'
		}
	];

	// Function to randomly select 4 suggestions
	function randomizeSuggestions() {
		const shuffled = [...allThesisSuggestions].sort(() => 0.5 - Math.random());
		displayedSuggestions = shuffled.slice(0, 4);
	}

	// Apply suggestion to form
	function applySuggestion(suggestion: {
		title: string;
		icon: any;
		program?: string;
		category?: string;
		keywords?: string[];
		context?: string;
	}) {
		if (suggestion.program) selectedProgram = suggestion.program;
		if (suggestion.category) {
			const cat = data.categories.find(
				(c: { id: string; name: string }) =>
					c.name.toLowerCase() === suggestion.category?.toLowerCase()
			);
			if (cat) selectedCategory = cat.id;
		}
		if (suggestion.keywords) {
			const kwIds = suggestion.keywords
				.map((name) => {
					const kw = data.keywords.find(
						(k: { id: string; name: string }) => k.name.toLowerCase() === name.toLowerCase()
					);
					return kw?.id;
				})
				.filter(Boolean) as string[];
			selectedKeywords = kwIds;
		}
		if (suggestion.context) context = suggestion.context;

		// Show toast to confirm
		toast.success('Suggestion loaded! Review and submit when ready.');
	}

	// Submit handler
	async function handlesubmit() {
		loading = true;
		intervalMsg = setInterval(() => {
			msgIndex = (msgIndex + 1) % loadingmessages.length;
		}, 1800);

		try {
			const categoryId = formData.category;
			const category = data.categories.find(
				(c: { id: string; name: string }) => c.id === categoryId
			);
			const categoryName = category?.name ?? '';

			const keywordIds = selectedKeywords;
			const keywordNames = selectedKeywords
				.map((id) => data.keywords.find((k: { id: string; name: string }) => k.id === id)?.name)
				.filter(Boolean);

			const res = await fetch('/api/request-topic', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					program: formData.program,
					categoryId: categoryId,
					categoryName: categoryName,
					keywordIds: keywordIds,
					keywordNames: keywordNames,
					context: formData.context
				})
			});

			const result = await res.json();

			if (!res.ok) {
				//@ts-ignore
				toast.error(result.message || 'Something went wrong. Please try again.');
				return;
			}

			//@ts-ignore
			if (result.history) {
				//@ts-ignore
				goto(`/student/${result.history.id}`);
			}
		} catch (err) {
			toast.error('Could not reach the server. Check your connection and try again.');
		} finally {
			loading = false;
			clearInterval(intervalMsg);
		}
	}

	const loadingmessages = [
		'Generating thesis topics...',
		'Analyzing your research interests...',
		'Almost there...'
	];

	onMount(async () => {
		const { quantum } = await import('ldrs');
		quantum.register();
		// Initialize with random suggestions
		randomizeSuggestions();
	});

	onDestroy(() => {
		if (intervalMsg) clearInterval(intervalMsg);
	});

	$effect(() => {
		if (!loading) {
			clearInterval(intervalMsg);
		}
	});
</script>

<main
	class="flex flex-col items-center w-full h-full bg-zinc-900 rounded-none md:rounded-tl-4xl p-4 md:p-6 text-zinc-100 justify-center"
>
	{#if loading}
		<div class="flex flex-col gap-2 items-center">
			<l-quantum size="45" speed="1.75" color="white"></l-quantum>

			<div>
				<p class="text-xs font-semibold text-zinc-300 transition-all duration-300">
					{loadingmessages[msgIndex]}
				</p>
			</div>
		</div>
	{:else}
		<div>
			<div class="max-w-3xl w-full text-left space-y-2 mb-8 md:mb-10">
				<h1 class="text-3xl md:text-4xl font-semibold text-zinc-200">Hi there, {data.user.name}</h1>
				<h2 class="text-2xl md:text-4xl font-semibold text-zinc-500">
					What thesis topic would you like to explore?
				</h2>
			</div>

			<div class="max-w-3xl w-full mb-8">
				<p class="text-zinc-400 text-sm mb-4">
					Click any suggested thesis topic below to auto-fill the form, or customize your own
				</p>
				<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 w-full">
					{#each displayedSuggestions as s}
						<button
							onclick={() => applySuggestion(s)}
							class="p-4 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-emerald-700 hover:bg-zinc-800/50 transition-all text-left flex flex-col justify-between h-28 md:h-32 group"
						>
							<p
								class="text-sm text-zinc-200 group-hover:text-emerald-300 transition-colors line-clamp-3"
							>
								{s.title}
							</p>
							<svelte:component
								this={s.icon}
								class="w-5 h-5 text-zinc-500 mt-4 md:mt-0 group-hover:text-emerald-400 transition-colors"
							/>
						</button>
					{/each}
				</div>
				<button
					onclick={randomizeSuggestions}
					class="flex items-center gap-2 text-zinc-500 text-xs mt-4 hover:text-zinc-300 transition-colors"
				>
					<RefreshCw class="w-3 h-3" /> Refresh suggestions
				</button>
			</div>

			<div class="w-full max-w-3xl bg-zinc-900 rounded-2xl border border-zinc-800 p-4 shadow-2xl">
				<textarea
					bind:value={context}
					disabled={context.length >= 1000}
					placeholder="Describe your research interests, specific focus areas, or any additional context for your thesis..."
					class="w-full bg-transparent outline-none resize-none h-24 placeholder:text-zinc-600"
				></textarea>

				{#if selectedKeywords.length > 0}
					<div class="flex flex-wrap gap-1.5 mb-3">
						{#each selectedKeywords as kwId}
							<span
								class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-900/40 border border-emerald-700/50 text-emerald-300 text-xs"
							>
								{keywordLabel(kwId)}
								<button onclick={() => removeKeyword(kwId)} class="hover:text-white">
									<X class="w-3 h-3" />
								</button>
							</span>
						{/each}
					</div>
				{/if}

				<div
					class="flex flex-col md:flex-row justify-between items-start md:items-center mt-2 gap-4 md:gap-0"
				>
					<div class="flex gap-2 items-center flex-wrap">
						<Select.Root type="single" name="program" bind:value={selectedProgram}>
							<Select.Trigger
								class="w-[140px] border-0 shadow-none focus:ring-0 bg-white/5 text-xs"
							>
								{triggerProgram}
							</Select.Trigger>
							<Select.Content class="bg-zinc-800">
								<Select.Group>
									<Select.Label>Programs</Select.Label>
									{#each programs as program (program.label)}
										<Select.Item
											class="text-zinc-300 text-xs hover:bg-zinc-700 bg-zinc-800"
											value={program.label}
											label={program.label}
										>
											{program.label}
										</Select.Item>
									{/each}
								</Select.Group>
							</Select.Content>
						</Select.Root>

						<Popover.Root
							onOpenChange={(open) => {
								if (!open) categorySearch = '';
							}}
						>
							<Popover.Trigger
								class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs
                    {selectedCategory
									? 'bg-emerald-900/30 text-emerald-300'
									: 'bg-white/5 text-zinc-400'} transition-colors"
							>
								{triggerCategory}
								{#if selectedCategory}
									<button
										onclick={(e) => {
											e.stopPropagation();
											selectedCategory = '';
										}}
										class="hover:text-white ml-0.5"
									>
										<X class="w-3 h-3" />
									</button>
								{:else}
									<ChevronDown class="w-3 h-3 opacity-60" />
								{/if}
							</Popover.Trigger>
							<Popover.Content
								class="w-72 p-2 bg-zinc-800 border border-zinc-700 rounded-xl shadow-xl"
							>
								<p class="text-xs text-zinc-500 px-1 mb-2">
									Select a category <span class="text-rose-400">*</span>
								</p>
								<input
									type="text"
									placeholder="Search categories..."
									bind:value={categorySearch}
									class="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-zinc-200 placeholder:text-zinc-600 outline-none focus:border-zinc-500 mb-2"
								/>
								<div class="max-h-52 overflow-y-auto space-y-0.5 pr-1">
									{#each filteredCategories as cat (cat.id)}
										{@const active = selectedCategory === cat.id}
										<button
											onclick={() => (selectedCategory = cat.id)}
											class="w-full text-left px-2 py-1.5 rounded-lg text-xs transition-colors
                          {active
												? 'bg-emerald-900/50 text-emerald-300'
												: 'text-zinc-300 hover:bg-zinc-700'}"
										>
											{cat.name}
										</button>
									{/each}
									{#if filteredCategories.length === 0}
										<p class="text-xs text-zinc-600 text-center py-4">No categories found</p>
									{/if}
								</div>
							</Popover.Content>
						</Popover.Root>

						<Popover.Root
							onOpenChange={(open) => {
								if (!open) keywordSearch = '';
							}}
						>
							<Popover.Trigger
								class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs
                    {selectedKeywords.length >= 3
									? 'bg-emerald-900/30 text-emerald-300'
									: selectedKeywords.length > 0
										? 'bg-amber-900/30 text-amber-300'
										: 'bg-white/5 text-zinc-400'} transition-colors"
							>
								{#if selectedKeywords.length === 0}
									Keywords
								{:else}
									{selectedKeywords.length} keyword{selectedKeywords.length !== 1 ? 's' : ''}
								{/if}
								<ChevronDown class="w-3 h-3 opacity-60" />
							</Popover.Trigger>
							<Popover.Content
								class="w-72 p-2 bg-zinc-800 border border-zinc-700 rounded-xl shadow-xl"
							>
								<p class="text-xs text-zinc-500 px-1 mb-2">
									Select at least 3 keywords
									{#if selectedKeywords.length > 0}
										<span
											class="{selectedKeywords.length >= 3
												? 'text-emerald-400'
												: 'text-amber-400'} font-medium"
										>
											({selectedKeywords.length}/3 min)
										</span>
									{/if}
								</p>
								<input
									type="text"
									placeholder="Search keywords..."
									bind:value={keywordSearch}
									class="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-zinc-200 placeholder:text-zinc-600 outline-none focus:border-zinc-500 mb-2"
								/>
								<div class="max-h-52 overflow-y-auto space-y-0.5 pr-1">
									{#each filteredKeywords as kw (kw.id)}
										{@const active = selectedKeywords.includes(kw.id)}
										<button
											onclick={() => toggleKeyword(kw.id)}
											class="w-full text-left px-2 py-1.5 rounded-lg text-xs transition-colors
                          {active
												? 'bg-emerald-900/50 text-emerald-300'
												: 'text-zinc-300 hover:bg-zinc-700'}"
										>
											{kw.name}
										</button>
									{/each}
									{#if filteredKeywords.length === 0}
										<p class="text-xs text-zinc-600 text-center py-4">No keywords found</p>
									{/if}
								</div>
							</Popover.Content>
						</Popover.Root>

						{#if !selectedCategory || selectedKeywords.length < 3}
							<span class="text-xs text-zinc-600 w-full sm:w-auto mt-1 sm:mt-0">
								{#if !selectedCategory && selectedKeywords.length < 3}
									Pick a category + 3 keywords
								{:else if !selectedCategory}
									Pick a category
								{:else}
									{3 - selectedKeywords.length} more keyword{3 - selectedKeywords.length !== 1
										? 's'
										: ''} needed
								{/if}
							</span>
						{/if}
					</div>

					<div
						class="flex items-center justify-between md:justify-end w-full md:w-auto gap-4 shrink-0"
					>
						<span class="text-xs text-zinc-600">{context.length}/1000</span>
						<button
							onclick={handlesubmit}
							disabled={!isValid}
							class="p-2 rounded-lg transition-colors
                  {isValid
								? 'bg-zinc-100 hover:bg-white cursor-pointer'
								: 'bg-zinc-700 cursor-not-allowed opacity-40'}"
						>
							<ArrowRight class="w-4 h-4 {isValid ? 'text-zinc-900' : 'text-zinc-400'}" />
						</button>
					</div>
				</div>
			</div>
		</div>
	{/if}
</main>
