<script>
	import Button from '#lib/components/button.svelte';
	import Heading from '#lib/components/heading.svelte';
	const { donorStats } = $props();
</script>

<div class="my-10 flex flex-col items-center">
	<Heading level={2} variant="md" class="text-stretch mb-0 pb-8 uppercase"
		>Become a supporter!</Heading>
	<div class="flex flex-col items-center space-y-2 text-center">
		<div class="flex items-center gap-x-3">
			<img src="/fundraise-heart.svg" class="h-8" alt="" />
			<p>
				<strong class="font-semibold">We are fundraising for FY27</strong><br /><strong
					class="font-semibold">{donorStats.totalFundedPercent}%</strong> of FY27 target raised
			</p>
		</div>
		<div class="text-sm font-medium md:px-15">
			We pay humans to compile and research our city’s most comprehensive guide. Help us to cover our costs and keep running!
		</div>
		<div class="flex flex-row gap-3 pt-3">
			<Button label="Donate now" variant="outline" href="https://square.link/u/eS7bgm8M" />
			<Button label="More info" variant="secondary" href="/support" />
		</div>
		<div class="text-sm italic">Donations over $2 are tax deductible.</div>
	</div>
</div>
