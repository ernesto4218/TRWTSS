<script lang="ts">
	import * as Avatar from '$lib/components/ui/avatar/index.js';

	let { name, image }: { name: string; image: string | null } = $props();

	function getInitials(name: string) {
		return name
			.split(' ')
			.filter(Boolean)
			.map((n) => n[0])
			.join('')
			.toUpperCase()
			.slice(0, 2);
	}
</script>

<div class="flex items-center gap-2">
	<Avatar.Root class="size-8">
		<Avatar.Image src={image ?? undefined} alt={name} />
		<Avatar.Fallback>{getInitials(name)}</Avatar.Fallback>
	</Avatar.Root>
	<span>{name}</span>
</div>
