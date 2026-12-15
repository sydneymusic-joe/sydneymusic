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
import { formatGigEvent } from '#lib/server/util.mjs';

let venueLookup, allEventsByVenueID, allEventsPastByVenueID;
let donorStatsPromise,
	eventsPromise,
	pastEventsPromise,
	venuesPromise,
	// articlesPromise,
	// jobsPromise,
	// linksPromise,
	// linkInBioPromise;

export async function load({ fetch }) {
	const [
		donorStats,
		allEvents,
		allEventsPast,
		allVenues,
		// { allArticles },
		// { allJobs },
		// { allLinks },
		// { linkInBio }
	] = await Promise.all([
		(donorStatsPromise ??= fetchDonorStats(fetch)),
		(eventsPromise ??= queryAllEvents()),
		(pastEventsPromise ??= queryAllEventsPast()),
		(venuesPromise ??= queryAllVenues()),
		// (articlesPromise ??= queryAllArticles()),
		// (jobsPromise ??= queryAllJobs()),
		// (linksPromise ??= queryAllLinks()),
		// (linkInBioPromise ??= queryLinkInBio())
	]);

	allEventsByVenueID ??= seedEventsByVenueID(allEvents);
	allEventsPastByVenueID ??= seedEventsByVenueID(allEventsPast);
	venueLookup ??= seedVenueLookup(allVenues);

	return {
		donorStats,
		allEvents,
		allEventsPast,
		allVenues,
		venueLookup,
		// allArticles,
		// allJobs,
		// allLinks,
		// linkInBio,
	};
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

function seedVenueLookup(allVenues) {
	const map = new Map();
	for (const venue of allVenues) {
		const venueData = { ...venue };
		venueData.pastEvents = allEventsPastByVenueID.get(venue.id) ?? [];
		venueData.upcomingEvents = allEventsByVenueID.get(venue.id) ?? [];
		map.set(venue.slug, venueData);
	}
	return map;
}

function seedEventsByVenueID(events) {
	const map = new Map();
	for (const event of events) {
		const venueId = event.venue.id;
		const formattedEvent = formatGigEvent(event);
		if (!map.has(venueId)) map.set(venueId, []);
		map.set(venueId, [...map.get(venueId), formattedEvent]);
	}
	return map;
}
