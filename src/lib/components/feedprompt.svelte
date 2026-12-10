<script module>
	let prompts = [
		{
			type: 'donorprompt'
		},
		{
			type: 'email'
		},
		{
			type: 'component',
			content: `
				<div
					class="storeplug w-full border-y border-black border-dashed pb-8 pt-5 flex items-center justify-center gap-4 sm:gap-8"
				>
					<a href="https://store.sydneymusic.net" class="max-w-32 sm:max-w-36" style="border : solid 1px black; box-shadow: 3px 3px 0px 0px #000;">
					<picture>
						<img
							src="/merch-maya-fan.jpg"
							alt="SydneyMusic.net new Hot Shows fan"
							class="object-cover aspect-5/6"
						/>
					</picture>
					</a>
					<div class="flex flex-col gap-4 pt-4">
						<p class="text-sm sm:text-lg text-center max-w-52 sm:max-w-56 font-semibold">Keep cool this summer</p>
						<p class="text-xs sm:text-sm text-center max-w-52 sm:max-w-56">
							Our “Hot Shows In Your Area” folding fan. All proceeds support our work!
						</p>
						<a
							href="https://store.sydneymusic.net/"
							target="_blank"
							class="border uppercase border-black p-1 text-xs sm:text-sm bg-white hover:scale-[0.98] transition-all duration-100 ease-in-ou text-center"
							style="box-shadow: 3px 3px 0px 0px #000;"
						>
							VISIT MERCH STORE &raquo;
						</a>
					</div>
				</div>
			`
		},
		{
			type: 'component',
			content: `
				<div
					class="storeplug w-full border-y border-black border-dashed pb-8 pt-5 flex items-center justify-center gap-4 sm:gap-8"
				>
					<a href="https://store.sydneymusic.net" class="max-w-24 sm:max-w-28" style="border : solid 1px black; box-shadow: 3px 3px 0px 0px #000;">
					<picture>
						<img
							src="/merch-tees.jpg"
							alt="SydneyMusic.net new Hot Shows merch"
							class="object-cover aspect-5/6"
						/>
					</picture>
					</a>
					<div class="flex flex-col gap-4 pt-4">
						<p class="text-xs sm:text-sm text-center max-w-52 sm:max-w-56">
							Represent your favourite local gig guide while supporting us financially.
						</p>
						<a
							href="https://store.sydneymusic.net/"
							target="_blank"
							class="border uppercase border-black p-1 text-xs sm:text-sm bg-white hover:scale-[0.98] transition-all duration-100 ease-in-ou text-center"
							style="box-shadow: 3px 3px 0px 0px #000;"
						>
							VISIT MERCH STORE &raquo;
						</a>
					</div>
				</div>
			`
		},
		{
			type: 'component',
			content: `
				<div class="storeplug w-full border-y border-black border-dashed py-7 flex items-center justify-center gap-2 sm:gap-4">
					<a href="https://store.sydneymusic.net" class="max-w-36 sm:max-w-44" style="box-shadow: 3px 3px 0px 0px #000;">
					<picture>
						<img
							src="/teebg.jpg"
							alt="SydneyMusic.net new Hot Shows merch"
							class="object-cover aspect-5/7" style="border : solid 1px black"
						/>
					</picture>
					</a>
					<div class="flex flex-col gap-4">
						<p class="uppercase text-right max-w-36 text-base font-semibold italic">
							new merch available now!
						</p>
						<a
							href="https://store.sydneymusic.net/"
							target="_blank"
							class="border uppercase border-black p-1 text-sm bg-white hover:scale-[0.98] transition-all duration-150 ease-in-out text-center"
							style="box-shadow: 3px 3px 0px 0px #000;"
						>
							VISIT STORE &raquo;
						</a>
					</div>
				</div>
			`
		}
	];
</script>

<script>
	import DonationForm from './donation-form.svelte';
	import DonationPrompt from './donation-prompt.svelte';
	import EmailSignup from './email-signup.svelte';

	const { index, donorStats } = $props();
	let currentPrompt = $derived(prompts[index % prompts.length]);
</script>

{#if currentPrompt.type === 'component'}
	{@html currentPrompt.content}
{:else if currentPrompt.type === 'email'}
	<div class="mt-5 mb-10">
		<EmailSignup />
	</div>
{:else if currentPrompt.type === 'donorbox'}
	<div class="mt-5 mb-10">
		<DonationForm align="center" class="mt-20" {donorStats} />
	</div>
{:else if currentPrompt.type === 'donorprompt'}
	<div>
		<DonationPrompt {donorStats} />
	</div>
{:else if currentPrompt.type === 'text'}
	<div class="guide-divider">
		<div></div>
		<span>
			{@html currentPrompt.content}
		</span>
		<div></div>
	</div>
{/if}
