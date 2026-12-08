<script>
	import Button from '#lib/components/button.svelte';
	import Event from '#lib/components/event.svelte';
	import Feedprompt from '#lib/components/feedprompt.svelte';
	import FavouritesToggle from '#lib/components/gig-guide/FavouritesToggle.svelte';
	import SharePrompt from '#lib/components/gig-guide/SharePrompt.svelte';
	import ShareSheet from '#lib/components/gig-guide/ShareSheet.svelte';
	import Heading from '#lib/components/heading.svelte';
	import Playlist from '#lib/components/playlist.svelte';
	import SeoSocial from '#lib/components/seo-social.svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { SvelteSet } from 'svelte/reactivity';

	let { data } = $props();
	let searchTerm = $state('');
	let freeToggle = $state(false);
	let favToggle = $state(false);
	let filterResults = $state(0);
	let showingShareSheet = $state(false);
	let favourites = new SvelteSet();

	let eventDays = [];
	let debounce;
	let gigListElement;

	function getSearchParam(key) {
		return (page.url.searchParams.get(key) ?? '').trim();
	}

	onMount(() => {
		eventDays = buildDOMGigReferences();

		searchTerm = getSearchParam('s');
		freeToggle = getSearchParam('free') === 'true' || getSearchParam('pwyc') === 'true';
		favToggle = getSearchParam('favs') === 'true';

		const selectedGigs = localStorage.getItem('selectedgigs');
		if (selectedGigs) {
			selectedGigs
				.split(',')
				.filter((id) => eventDays.some((day) => day.events.some((e) => e.id === id)))
				.forEach((id) => favourites.add(id));

			localStorage.setItem('selectedgigs', [...favourites.values()]);
		}

		if (searchTerm && gigListElement) {
			gigListElement.scrollIntoView({
				behavior: 'auto',
				block: 'start'
			});
		}

		filterEvents();
	});

	// TODO tidy this up so we aren't building this reference from DOM queries
	function buildDOMGigReferences() {
		const groupNodes = document.querySelectorAll('[data-event-day]');
		return Array.from(groupNodes, (groupNode) => {
			const eventNodes = groupNode.querySelectorAll('[data-keywords]');
			return {
				groupNode,
				events: Array.from(eventNodes, (el) => ({
					el,
					id: el.lastChild.dataset.gigid,
					keywords: (el.dataset.keywords ?? '').toLowerCase(),
					free: el.dataset.free === 'true',
					pwyc: el.dataset.pwyc === 'true'
				}))
			};
		});
	}

	function filterEvents() {
		const term = searchTerm.toLowerCase();
		filterResults = setEventVisibility((event) => {
			return (
				(!term || event.keywords.includes(term)) &&
				(!freeToggle || event.free || event.pwyc) &&
				(!favToggle || favourites.has(event.id))
			);
		});
	}

	function setEventVisibility(fn) {
		let totalVisible = 0;

		for (const eventDay of eventDays) {
			let visibleCount = 0;

			for (const event of eventDay.events) {
				const isMatch = !!fn(event);
				event.el.classList.toggle('hidden', !isMatch);
				if (isMatch) visibleCount++;
			}
			eventDay.groupNode.classList.toggle('hidden', visibleCount === 0);
			totalVisible += visibleCount;
		}

		return totalVisible;
	}

	function updateSearchParams(updates) {
		const url = new URL(page.url);

		for (const [key, value] of Object.entries(updates)) {
			if (!value) {
				url.searchParams.delete(key);
			} else {
				url.searchParams.set(key, value);
			}
		}

		goto(url, { state: page.state, shallow: true, replace: true });
	}

	function handleSearch(e) {
		e.preventDefault();
		searchTerm = e.target.value.trim();

		clearTimeout(debounce);
		debounce = setTimeout(() => {
			filterEvents();
			updateSearchParams({ s: searchTerm });
		}, 250);
	}

	function handleToggleFreeGigs(e) {
		freeToggle = e.currentTarget.checked;

		filterEvents();
		updateSearchParams({ free: freeToggle });
	}

	function handleToggleFavGigs(e) {
		// TODO need to close the sharesheet if it is visible
		favToggle = e.target.checked;

		filterEvents();
		updateSearchParams({ favs: favToggle });
	}

	function handleFavClick(e) {
		e.target.classList.toggle('selected');

		let gigId = e.currentTarget.dataset.gigid;
		if (favourites.has(gigId)) {
			favourites.delete(gigId);
		} else {
			favourites.add(gigId);
		}

		localStorage.setItem('selectedgigs', [...favourites.values()]);
	}

	function showShareSheet(e) {
		document.body.classList.add('showsheet');
		showingShareSheet = true;
	}

	function clearSelectedFavs() {
		favourites.clear();
		favToggle = false;

		filterEvents();
		updateSearchParams({ favs: false });
	}

	function clearSearch(e) {
		searchTerm = '';
		filterEvents();
		updateSearchParams({ s: '' });
	}

	function handleSubmit(e) {
		e.preventDefault();
		if (searchTerm) {
			window?.plausible('Gig Search', { props: { gig_search: searchTerm } });
		}
	}

	function handleBlur(e) {
		if (searchTerm) {
			e.preventDefault();
			e.currentTarget.form.requestSubmit();
		}
	}

	function jumpToTop(e) {
		e.preventDefault();

		clearAllFilters(e);
		gigListElement.scrollIntoView({ block: 'start', behavior: 'smooth' });
	}

	function clearAllFilters(e) {
		e.preventDefault();

		searchTerm = '';
		favToggle = false;
		freeToggle = false;

		filterEvents();
		updateSearchParams({ s: '', free: false, favs: false });
	}
</script>

<SeoSocial title="Gig Guide" />

<main class="min-h-screen w-screen">
	<header class="mt-8 bg-gray-200 py-8">
		<!-- header -->
		<div class="place-self-center md:place-self-auto">
			<div class="flex flex-col items-center place-self-center">
				<Heading
					level={1}
					variant="md"
					class="text-stretch mb-10 text-center font-normal uppercase sm:max-w-lg md:mt-0"
					style="line-height : 1;">
					Welcome to Sydney’s most comprehensive gig guide
				</Heading>
				<div class="mt-2 text-xs italic">
					Not-for-profit • Ad-free • 100% human-researched • and <a
						href="/about/ai-policy"
						class="underline">0% AI</a
					>!
				</div>
			</div>
			<div class="mt-3 text-center font-semibold">
				There are {new Intl.NumberFormat('en-AU').format(data.gigs.totalCount)} gigs to be explored below.
			</div>
		</div>
		<div
			class="m-auto mt-5 flex max-w-xs flex-wrap items-center justify-center place-self-center rounded border-2 border-solid border-black bg-white p-2.5 shadow-[5px_5px] shadow-gray-500 md:max-w-4xl"
			style="/*background-image : url(/teebg.jpg); background-size : cover; background-position : center 35%*/">
			<div>
				<a href="https://store.sydneymusic.net/products/hot-shows-in-your-area-fan" target="_blank"
					><img src="/merch-maya-fan.jpg" class="h-48" alt="SydneyMusic folding fan" /></a>
			</div>
			<div>
				<a
					href="https://store.sydneymusic.net/products/hot-shows-in-your-area-t-shirt"
					target="_blank"
					><img
						src="/merch-tees.jpg"
						class="h-48"
						alt="‘Hot Shows’ SydneyMusic tee light and dark colourways" /></a>
			</div>
			<div class="mt-4 flex flex-col items-center justify-items-end px-4 md:mt-0 md:max-w-lg">
				<Heading class="m-0 font-medium" variant="md" level={3}>Support SydneyMusic ...</Heading>
				<div class="text-center">... and cross someone off your pressie list!</div>
				<Button
					href="https://store.sydneymusic.net"
					class="text-md mt-5"
					variant="primary"
					label="T-shirts! Fans! Stickers!"></Button>
				<div class="mt-2 text-sm">
					or <a href="https://square.link/u/eS7bgm8M" target="_blank" class="underline"
						>make a donation</a> as a gift
				</div>
				<div class="mt-3 text-center text-xs italic">
					Free next-day pickup, or order by 16/12 for holidays
				</div>
			</div>
		</div>
	</header>

	<div
		class="mx-auto flex max-w-5xl flex-col gap-10 overflow-x-clip px-5 pt-5 md:flex-row md:px-5 md:pt-10">
		<section class="flex-2">
			<!-- gig guide -->
			<div bind:this={gigListElement}>
				<section class="relative mb-8 flex flex-col gap-4">
					<form role="search" class="flex flex-col gap-2" onsubmit={handleSubmit}>
						<label for="search-input" class=" text-sm font-semibold text-ruby uppercase">
							Search:
						</label>
						<div class="relative flex w-full items-center pb-2">
							<input
								id="search-input"
								type="search"
								value={searchTerm}
								oninput={handleSearch}
								onblur={handleBlur}
								placeholder="Search for band names, venues and suburbs..."
								class="w-full rounded border-2 p-2.5 shadow-[5px_5px] shadow-gray-500" />
							<button
								type="button"
								onclick={clearSearch}
								class:hidden={!searchTerm}
								class="absolute right-2 size-8 cursor-pointer text-ruby">
								<span aria-hidden="true">✖</span>
								<span class="sr-only">clear search</span>
							</button>
						</div>
					</form>
					<div class="flex flex-col gap-2">
						<header class="text-sm font-semibold text-ruby uppercase">Filter:</header>
						<div class="filterbox w-full">
							<label for="toggle-freegigs" class="relative flex cursor-pointer items-center">
								<input
									type="checkbox"
									id="toggle-freegigs"
									class="sr-only"
									checked={freeToggle}
									onchange={handleToggleFreeGigs} />
								Free / pay-what-you-can
							</label>
							<FavouritesToggle
								value={favToggle}
								onchange={handleToggleFavGigs}
								selectedCount={favourites.size} />
						</div>
					</div>
					{#if freeToggle || favToggle || searchTerm}
						<div class="flex flex-col gap-2 md:flex-row md:justify-between">
							<p>
								Showing {filterResults} of {Intl.NumberFormat().format(data.gigs.totalCount)} gigs
							</p>
							<Button
								variant="secondary"
								size="sm"
								onclick={clearAllFilters}
								label="Show all gigs" />
						</div>
						<div
							class:hidden={favToggle}
							class="fixed inset-x-0 bottom-0 z-40 flex flex-col items-center justify-center gap-1 bg-white px-4 py-2 shadow-lg md:flex-row md:gap-4">
							<p class="">
								Showing {filterResults} of {Intl.NumberFormat().format(data.gigs.totalCount)} gigs
							</p>
							<Button
								aria-hidden="true"
								variant="secondary"
								size="sm"
								onclick={jumpToTop}
								label="Show all gigs and return to top" />
						</div>
					{/if}
				</section>

				{let count = 0}
				{#each data.gigs.items as gigDay}
					<section class="day flow-root" data-event-day>
						<div class="sticky-header border-b-2 border-black pb-3">
							<Heading
								level={2}
								variant="md"
								class="text-stretch font-normal text-nowrap uppercase">
								<span class="text-ruby">
									{gigDay.label.split(' ')[0]}
								</span>
								{gigDay.label.split(' ').slice(1).join(' ')}
							</Heading>
						</div>
						<ul class="gigs pt-4">
							{#each gigDay.items as event, eventIndex}
								<li
									data-keywords={event.keywords}
									data-free={event.isFree || event.isPwyc}
									data-pwyc={event.isPwyc}
									data-fav={favourites.has(event.id)}
									class:freegig={event.isFree || event.isPwyc}
									class:pwyc={event.isPwyc}
									class="eventcardhost flex gap-2">
									<Event
										name={event.promotedName}
										gigId={event.id}
										performers={event.performersListJson}
										calendarLink={event.calendarLink}
										venue={event.venue}
										website={event.website}
										comment={event.furtherInfo}
										initials={event.furtherInfoContributorInitials || 'NB'}
										time={event.time}
										isFree={event.isFree}
										isPwyc={event.isPwyc} />
									<button
										type="button"
										class:selected={favourites.has(event.id)}
										class="sharegig mb-auto w-5 cursor-pointer"
										data-gigid={event.id}
										data-gigStartDate={event.date}
										onclick={handleFavClick}>
										<img
											width={24}
											height={24}
											class="size-6"
											alt=""
											src="/shareability-unselected.svg" />
										<span class="sr-only">Add to your selections</span>
									</button>
								</li>
								{const promptIndex = count++}

								{#if !searchTerm && !favToggle && !freeToggle && (promptIndex + 1) % 10 === 0}
									<li>
										<Feedprompt index={Math.floor(promptIndex / 10)} donorStats={data.donorStats} />
									</li>
								{/if}
							{/each}
						</ul>
					</section>
				{/each}
				{#if !searchTerm && favToggle && filterResults === 0}
					<p class="mt-4 mb-10 block border border-black bg-yellow-50 p-2">
						You don't currently have any gigs selected. Select one or more checkboxes next to a gig
						to build your own list.
					</p>
					<Feedprompt index={0} donorStats={data.donorStats} />
				{/if}
				{#if searchTerm && filterResults === 0}
					<p class="mt-4 mb-10 block border border-black bg-yellow-50 p-2">
						Oops! We couldn't find any results for your search. Try using different keywords or
						check your spelling.
					</p>
					<Feedprompt index={0} donorStats={data.donorStats} />
				{/if}
				{#if searchTerm && filterResults}
					<p class="my-10 block border border-black bg-yellow-50 p-2">
						You've reached the end of the search results for <strong>'{searchTerm}'.</strong>
					</p>
					<Feedprompt index={0} donorStats={data.donorStats} />
				{/if}
			</div>
			{#if favourites.size > 0 && favToggle}
				<SharePrompt
					{filterResults}
					selectedCount={favourites.size}
					onShare={showShareSheet}
					onClear={clearSelectedFavs} />
			{/if}
			{#if showingShareSheet && favToggle}
				<ShareSheet selectedCount={favourites.size} />
			{/if}
		</section>

		<!-- First section -->
		<section class="flex-1">
			<!-- right col -->
			<div class="space-y-5 lg:mt-0">
				<Playlist showtitle="true" />
				<Heading level={3} variant="md" class="notch-left">About this guide</Heading>
				<div class="prose prose-sm">
					<p>
						This guide is as simple as we can practically get away with. We’ll include some
						occasional commentary (feel free to submit your own!) to help give you context on what
						can be a dizzyingly complex network of musicians, collectives, communities, and spaces,
						or just make sure you don’t miss out on catching your next favourite act.
					</p>
					<p>
						Got a gig you think should be listed here? <a href="mailto:gigs@sydneymusic.net"
							>Send our friendly team of Gig Researchers an email!</a>
					</p>
				</div>
				<div class="space-y-3">
					<Button label="Submit a gig" href="mailto:gigs@sydneymusic.net" />
				</div>

				<div class="prose prose-sm">
					<p>
						<span class="text-sm font-bold">Artists, managers, promoters, and venues:</span><br />
						Self-promo is fine — we love it when you let us know what you’ve got going on! But we won’t
						publish your marketing/social copy verbatim or give you special consideration in the guide.
						We generally don’t list cover/tribute bands or background-music sets at hospitality venues.
						All listings are at our own discretion. We will also graciously refuse any offer of door spots
						for shows where we can buy tickets.
					</p>

					<p>
						<strong>Affiliate disclosure:</strong><br />
						To keep SydneyMusic.net running, we’re testing out affiliate links programs with several ticketing
						providers. This means we may receive a little bit of money if you click through and buy tickets
						to a gig via the links here in the guide. We’re not tracking you, we still don’t have ads
						or cookies, and nothing else about our gig guide changes – we will never base any decisions
						about which gigs we highlight or list on whether they’re ticketed through a certain provider
						or not. And we’re still committed to total transparency. We’re just getting a little back
						for the clicks we send to big and medium ticketing companies – and buying tickets to shows
						at all levels is still one of the best ways to support our whole community.
					</p>
					<p>
						For more about how affiliate links work, or any other questions, feedback, and ideas
						about how to keep SydneyMusic sustainable, send us a message via <a
							href="mailto:contact@sydneymusic.net">e-mail</a>
						or
						<a href="https://instagram.com/sydneymusicdotnet">@sydneymusicdotnet on Instagram</a>,
						or <a href="https://discord.gg/hpe2EVZZ">join our Discord</a>.
					</p>
				</div>
				<div class="space-y-3">
					<Button label="Join the Discord!" href="https://discord.gg/jv8VKrXymJ" />
					<Button label="Other links" href="/links" />
				</div>
			</div>
		</section>
	</div>
</main>

<style>
	form[role='search'] input {
		margin-bottom: 0;
	}
	/* removes clear button from searchbar */
	input[type='search']::-ms-clear {
		display: none;
		width: 0;
		height: 0;
	}

	input[type='search']::-ms-reveal {
		display: none;
		width: 0;
		height: 0;
	}

	/* clears the 'X' in searchbar from Chrome */
	input[type='search']::-webkit-search-decoration,
	input[type='search']::-webkit-search-cancel-button,
	input[type='search']::-webkit-search-results-button,
	input[type='search']::-webkit-search-results-decoration {
		display: none;
	}
</style>
