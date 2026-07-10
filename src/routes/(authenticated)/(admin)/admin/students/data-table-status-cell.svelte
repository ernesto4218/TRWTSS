<script lang="ts">
	import { Badge } from '$lib/components/ui/badge/index.js';

	let { active }: { active: boolean } = $props();
</script>

<Badge variant={active ? 'default' : 'secondary'}>
	{active ? 'Active' : 'Inactive'}
</Badge>
