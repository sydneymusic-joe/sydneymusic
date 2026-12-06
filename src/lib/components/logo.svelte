<script>
	import { twMerge } from 'tailwind-merge';

	/**
	 * @typedef {Object} Props
	 * @property {boolean} [invert]
	 * @property {'xs' | 'sm' | 'md' | 'full'} [size]
	 */

	/** @type {Props} */
	let {
		invert = false,
		stickers = false,
		size = 'full',
		class: className,
		...restProps
	} = $props();
	const sizeClasses = {
		xs: 'w-20 h-auto',
		sm: 'w-28 h-auto',
		md: 'w-48 h-auto',
		full: 'w-full h-auto'
	};

	const baseClass = $derived(sizeClasses[size] || sizeClasses.full);
	const mergedClass = $derived(twMerge(baseClass, className));
</script>

<svg
	role="img"
	xmlns="http://www.w3.org/2000/svg"
	width="450"
	height="295"
	viewBox="0 0 450 295"
	aria-label="SydneyMusic logo"
	{...restProps}
	class={mergedClass}>
	<use
		href={stickers ? '/logos/logo.svg#stickers' : '/logos/logo.svg#plain'}
		fill={invert ? 'white' : 'black'} />
</svg>
