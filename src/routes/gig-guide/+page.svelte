<script>
	import { onMount, tick } from 'svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { SvelteSet } from 'svelte/reactivity';
	import Button from '#lib/components/button.svelte';
	import Event from '#lib/components/event.svelte';
	import Feedprompt from '#lib/components/feedprompt.svelte';
	import Heading from '#lib/components/heading.svelte';
	import Playlist from '#lib/components/playlist.svelte';
	import SeoSocial from '#lib/components/seo-social.svelte';
	import { createCalendarLink } from '#lib/globals.mjs';
	import DonationForm from '#lib/components/donation-form.svelte';
	import FavouritesToggle from '#lib/components/gig-guide/FavouritesToggle.svelte';
	import SharePrompt from '#lib/components/gig-guide/SharePrompt.svelte';
	import ShareSheet from '#lib/components/gig-guide/ShareSheet.svelte';
	import { twJoin } from 'tailwind-merge';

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
	let scrollY = $state(0);
	let windowHeight = $state(0);
	let hasScrolled = $derived(scrollY >= Math.floor(windowHeight / 1.5));

	function getSearchParam(key) {
		return (page.url.searchParams.get(key) ?? '').trim();
	}

	onMount(() => {
		buildDOMGigReferences();

		searchTerm = getSearchParam('s');
		freeToggle = getSearchParam('free') === 'true' || getSearchParam('pwyc') === 'true';
		favToggle = getSearchParam('favs') === 'true';

		const selectedGigs = localStorage.getItem('selectedgigs');

		if (selectedGigs) {
			// TODO: filter out the stale gigs in the favourites list
			selectedGigs.split(',').forEach((id) => favourites.add(id));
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

		eventDays = Array.from(groupNodes, (groupNode) => {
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

	// if we have an empty string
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

	function updateSearchParam(key, value) {
		const url = new URL(window.location.href);

		if (value) {
			url.searchParams.set(key, value);
		} else {
			url.searchParams.delete(key);
		}
		goto(url, { state: page.state, shallow: true, replace: true });
	}

	function handleSearch(e) {
		e.preventDefault();
		searchTerm = e.target.value.trim();

		clearTimeout(debounce);
		debounce = setTimeout(() => {
			filterEvents();
			updateSearchParam('s', searchTerm);
		}, 250);
	}

	function handleToggleFreeGigs(e) {
		freeToggle = e.currentTarget.checked;

		filterEvents();
		updateSearchParam('free', freeToggle);
	}

	function handleToggleFavGigs(e) {
		// TODO need to close the sharesheet if it is visible
		favToggle = e.target.checked;

		filterEvents();
		updateSearchParam('favs', favToggle);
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

	function clearSelectedFavs() {
		favourites.clear();
		favToggle = false;

		filterEvents();
		updateSearchParam('favs', favToggle);
	}

	function showShareSheet(e) {
		document.body.classList.add('showsheet');
		showingShareSheet = true;
	}

	function clearSearch(e) {
		searchTerm = '';
		filterEvents();
		updateSearchParam('s', searchTerm);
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

	function jumpToTop() {
		clearAllFilters();
		gigListElement.scrollIntoView({ block: 'start', behavior: 'smooth' });
		// window.scrollTo({ top: 0, block: 'start', behavior: 'smooth' });
	}

	function onFocusSearch(e) {
		e.target.setSelectionRange(0, e.target.value.length);
		gigListElement.scrollIntoView({ block: 'start', behavior: 'smooth' });
	}

	function clearAllFilters() {
		searchTerm = '';
		favToggle = false;
		freeToggle = false;

		filterEvents();

		updateSearchParam('s', searchTerm);
		updateSearchParam('favs', freeToggle);
		updateSearchParam('free', freeToggle);
	}
</script>

<svelte:window bind:scrollY bind:innerHeight={windowHeight} />

<SeoSocial title="Gig Guide" />

<main class="min-h-screen w-screen">
	<header>
		<div
			class="relative h-48 py-5 md:h-72 md:py-8"
			style="background-image : url(/teebg.jpg); background-size : cover; background-position : center 35%">
			<div class="flex h-full flex-col items-center justify-items-end">
				<Button
					href="https://store.sydneymusic.net"
					class="text-md bg-white"
					variant="outline"
					label="T-shirts shipping now!"></Button>
			</div>
		</div>
		<!-- header -->
		<div class="mt-10 place-self-center md:place-self-auto">
			<div class="flex justify-center">
				<Heading
					level={1}
					variant="md"
					class="stretch mt-5 mb-10 text-center font-normal uppercase sm:max-w-lg md:mt-0"
					style="line-height : 1;">
					Welcome to Sydney’s most comprehensive gig guide
				</Heading>
			</div>
			<div class="text-center font-semibold md:mr-10">
				There are {new Intl.NumberFormat('en-AU').format(data.gigs.totalCount)} gigs to be explored below.
			</div>
		</div>
	</header>

	<div class="mx-auto flex max-w-5xl flex-col overflow-x-clip px-5 pt-5 md:flex-row md:pt-10">
		<section class="contents min-w-2/3 space-y-5 md:flex md:flex-col">
			<!-- gig guide -->
			<div bind:this={gigListElement} class="md:pr-10">
				<section class="mb-4 flex flex-col gap-4">
					<form role="search" class="flex flex-col gap-2" onsubmit={handleSubmit}>
						<label for="search-input" class=" text-sm font-semibold text-ruby uppercase">
							Search:
						</label>
						<div class="relative flex w-full items-center">
							<input
								id="search-input"
								onfocus={onFocusSearch}
								type="search"
								value={searchTerm}
								oninput={handleSearch}
								onblur={handleBlur}
								placeholder="Search gigs, venues and band names..."
								class="w-full rounded border-2 p-2.5 shadow-[5px_5px] shadow-gray-500" />
							<button
								type="button"
								onclick={clearSearch}
								class={twJoin(
									'absolute right-2 size-8 cursor-pointer text-ruby',
									!searchTerm && 'hidden'
								)}>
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
							<FavouritesToggle value={favToggle} onchange={handleToggleFavGigs} />
						</div>
					</div>
				</section>

				{#if freeToggle || favToggle || searchTerm}
					<div
						class={twJoin(
							'block bg-white py-2 text-sm italic',
							hasScrolled && !favToggle
								? 'fixed bottom-0 left-1/2 z-20 -translate-x-1/2 rounded-t-md px-3 text-center shadow-md'
								: 'text-right'
						)}>
						<p>
							Showing <strong>{filterResults}</strong> of
							<strong>{Intl.NumberFormat().format(data.gigs.totalCount)}</strong> gigs
						</p>
						<button
							class="cursor-pointer font-semibold text-ruby hover:underline"
							onclick={jumpToTop}
							class:hidden={!hasScrolled || favToggle}>Show all gigs and return to top</button>
					</div>
				{/if}

				{let index = 0}
				{#each data.gigs.items as gigDay}
					<section class="day flow-root" data-event-day>
						<Heading
							level={2}
							variant="md"
							class="sticky-header stretch mt-8 mb-8 border-b border-black font-normal uppercase">
							<span class="text-ruby">
								{gigDay.label.split(' ')[0]}
							</span>
							{gigDay.label.split(' ').slice(1).join(' ')}
						</Heading>
						<ul class="gigs">
							{#each gigDay.items as event}
								<li
									data-keywords={event.keywords}
									data-free={event.isFree || event.isPwyc}
									data-pwyc={event.isPwyc}
									data-fav={favourites.has(event.id)}
									class={twJoin(
										'eventcardhost flex gap-2',
										(event.isFree || event.isPwyc) && 'freegig',
										event.isPwyc && 'pwycgig'
									)}>
									<Event
										name={event.promotedName}
										gigId={event.id}
										performers={event.performersListJson}
										calendarLink={createCalendarLink(event)}
										venue={event.venue}
										website={event.ticketUrl}
										comment={event.furtherInfo}
										initials={event.furtherInfoContributorInitials}
										time={event.time}
										isFree={event.isFree}
										isPwyc={event.isPwyc} />
									<button
										type="button"
										class={twJoin(
											'sharegig mb-auto w-5 cursor-pointer',
											favourites.has(event.id) && 'selected'
										)}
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
								{#if !filterResults && index++}
									<li>
										<Feedprompt Index={index} />
									</li>
								{/if}
							{/each}
						</ul>
					</section>
				{/each}
				{#if searchTerm && filterResults === 0}
					<p class="mt-4 mb-10 block border border-black bg-yellow-50 p-2">
						Oops! We couldn't find any results for your search. Try using different keywords or
						check your spelling.
					</p>
				{/if}
				{#if searchTerm && filterResults}
					<p class="my-20 p-2 text-center">
						You've reached the end of the search results for <strong>'{searchTerm}'.</strong>
					</p>
				{/if}
			</div>
			{#if favourites.size > 0 && favToggle}
				<SharePrompt
					{filterResults}
					selectedCount={favourites.size}
					onShare={showShareSheet}
					onClear={clearSelectedFavs}
					onJump={() => {}} />
			{/if}
			{#if showingShareSheet && favToggle}
				<ShareSheet selectedCount={favourites.size} />
			{/if}
		</section>

		<!-- First section -->
		<section class="contents min-w-1/3 md:flex md:flex-col">
			<!-- right col -->
			<div class="space-y-5">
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
