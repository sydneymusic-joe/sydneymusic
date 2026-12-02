<script>
	import { twJoin } from 'tailwind-merge';

	const { value, onchange, selectedCount } = $props();
	let assetUrl = $derived(
		selectedCount > 0 || value ? '/shareability-selected.svg' : '/shareability-unselected.svg'
	);
</script>

<label for="toggle-selected" class="relative flex cursor-pointer items-center">
	<input type="checkbox" id="toggle-selected" class="sr-only" checked={value} {onchange} />
	<img width={16} height={16} class={twJoin('mr-2 size-4', 'text-white')} alt="" src={assetUrl} />
	My favourites {selectedCount > 0 ? `(${selectedCount})` : ''}
</label>
