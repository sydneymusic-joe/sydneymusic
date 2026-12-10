export const prerender = true;
export const csr = false;

/****************************************/

import { fetchDonorStats } from '#lib/server/data/donor-stats';
import { queryAllArticles } from '#lib/server/data/article';
import { queryAllVenuesBatch, queryAllVenuesMeta } from '#lib/server/data/venue';
import {
	queryAllEventsBatch,
	queryAllEventsMeta,
	queryAllEventsMetaPast,
	queryAllEventsPastBatch
} from '#lib/server/data/event';
import { queryAllJobs } from '#lib/server/data/job';
import { queryAllLinks } from '#lib/server/data/link';
import { queryLinkInBio } from '#lib/server/data/linkInBio.js';

let venueGigCache;
let donorStatsPromise,
	eventsPromise,
	pastEventsPromise,
	venuesPromise,
	articlesPromise,
	jobsPromise,
	linksPromise,
	linkInBioPromise;

export async function load({ fetch }) {
	venueGigCache = new Map();
	const [
		donorStats,
		allEvents,
		allEventsPast,
		allVenues,
		{ allArticles },
		{ allJobs },
		{ allLinks },
		{ linkInBio }
	] = await Promise.all([
		(donorStatsPromise ??= fetchDonorStats(fetch)),
		(eventsPromise ??= queryAllEvents()),
		(pastEventsPromise ??= queryAllEventsPast()),
		(venuesPromise ??= queryAllVenues()),
		(articlesPromise ??= queryAllArticles()),
		(jobsPromise ??= queryAllJobs()),
		(linksPromise ??= queryAllLinks()),
		(linkInBioPromise ??= queryLinkInBio())
	]);

	// venue past gigs
	// const venueId = 'ClDnA1Z_TSOYSCUDImT7eg';
	// const pastVenueEvents = eventsByVenueID(allEventsPast, { cacheKey: 'past', venueId });
	// // venue upcoming gigs
	// const upcomingVenueEvents = eventsByVenueID(allEvents, { cacheKey: 'upcoming', venueId });

	return {
		donorStats,
		allEvents,
		allEventsPast,
		allVenues,
		allArticles,
		allJobs,
		allLinks,
		linkInBio
	};
}

function eventsByVenueID(events, { cacheKey = '$$', venueId }) {
	const key = cacheKey.concat('__', venueId);

	if (venueGigCache.has(key)) {
		return venueCache.get(key);
	}

	const results = events.filter((ev) => ev.venue.id === venueId);
	venueGigCache.set(key, results);
	return results;
}

async function queryAllEvents() {
	const currentDate = new Date();
	currentDate.setHours(0, 0, 0, 0);

	const variables = { startDate: currentDate.toISOString() };
	const { _allEventsMeta } = await queryAllEventsMeta(variables);
	const batchResponse = await queryAllEventsBatch(_allEventsMeta.count, variables);
	return batchResponse.flatMap((res) => res.data.allEvents);
}

async function queryAllEventsPast() {
	const currentDate = new Date();
	currentDate.setHours(0, 0, 0, 0);

	const variables = { startDate: currentDate.toISOString() };
	const { _allEventsMeta } = await queryAllEventsMetaPast(variables);
	const batchResponse = await queryAllEventsPastBatch(_allEventsMeta.count, variables);
	return batchResponse.flatMap((res) => res.data.allEvents);
}

async function queryAllVenues() {
	const { _allVenuesMeta } = await queryAllVenuesMeta();
	const batchResponse = await queryAllVenuesBatch(_allVenuesMeta.count);
	return batchResponse.flatMap((res) => res.data.allVenues);
}
