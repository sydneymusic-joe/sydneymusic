export const prerender = true;
export const csr = false;

/****************************************/

import { fetchDonorStats } from '#lib/server/data/donor-stats.js';
import { queryAllArticles } from '#lib/server/data/article.js';
import { queryAllVenuesBatch, queryAllVenuesMeta } from '#lib/server/data/venue.js';
import {
	queryAllEventsBatch,
	queryAllEventsMeta,
	queryAllEventsMetaPast,
	queryAllEventsPastBatch
} from '#lib/server/data/event.js';

let donorStatsPromise, eventsPromise, pastEventsPromise, venuesPromise, articlesPromise;

export async function load({ fetch }) {
	const [donorStats, allEvents, allEventsPast, allVenues, { allArticles }] = await Promise.all([
		(donorStatsPromise ??= fetchDonorStats(fetch)),
		(eventsPromise ??= queryAllEvents()),
		(pastEventsPromise ??= queryAllEventsPast()),
		(venuesPromise ??= queryAllVenues()),
		(articlesPromise ??= queryAllArticles())
	]);

	// gigs this week
	// latest reads
	// venue past gigs
	// venue upcoming gigs
	// jobs
	// links
	// link in bio
	return {
		donorStats,
		allEvents,
		allEventsPast,
		allVenues,
		allArticles
	};
}

async function queryAllEvents() {
	const currentDate = new Date();
	currentDate.setHours(0);

	const variables = { startDate: currentDate.toISOString() };
	const { _allEventsMeta } = await queryAllEventsMeta(variables);
	const batchResponse = await queryAllEventsBatch(_allEventsMeta.count, variables);
	return batchResponse.flatMap((res) => res.data.allEvents);
}

async function queryAllEventsPast() {
	const currentDate = new Date();
	currentDate.setHours(0);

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
