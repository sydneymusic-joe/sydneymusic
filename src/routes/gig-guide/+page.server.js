export const csr = true;

import APId from '#lib/server/datocms/index.js';
import { formatDate, formatLocaleDateString, formatLastUpdated } from '#lib/util/dates.mjs';
import {
	createCalendarLink,
	getAffiliateLink,
	formatGigEvent,
	quickGroupBy
} from '#lib/server/util.mjs';

export async function load({ parent }) {
	const { allEvents } = await parent();

	return {
		lastUpdated: getLastUpdated(allEvents),
		gigs: formatGigGuide(allEvents)
	};
}

function getLastUpdated(allEvents) {
	let previousDate = new Date(0);

	for (const event of allEvents) {
		const nextDate = new Date(event._publishedAt);
		if (nextDate > previousDate) {
			previousDate = nextDate;
		}
	}

	return formatLastUpdated(previousDate);
}

function formatGigGuide(allEvents) {
	const gigs = allEvents.map((event) => {
		const gig = formatGigEvent(event);

		gig.keywords = [
			gig.localeDateString,
			event.promotedName ?? '',
			(event.performersListJson ?? []).length ? event.performersListJson.join(' ') : '',
			event.venue.venueName ?? '',
			event.venue.suburb ?? '',
			!!event.isFree ? 'free' : '',
			!!event.isPwyc ? 'pwyc' : ''
		]
			.join(' ')
			.trim();

		return gig;
	});

	return {
		totalCount: gigs.length,
		items: quickGroupBy(gigs, (g) => g.localeDateString)
	};
}
