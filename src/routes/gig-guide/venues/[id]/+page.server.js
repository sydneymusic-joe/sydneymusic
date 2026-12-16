import API from '#lib/server/datocms/index.js';
import { formatDate, formatDay } from '#lib/util/dates.mjs';
import { createCalendarLink, formatGigEvent, quickGroupBy } from '#lib/server/util.mjs';
import { previewMode } from '#lib/globals.mjs';
import { getData } from '#lib/server/data/index.js';

export async function load({ params }) {
	const { venueLookup } = await getData();
	const venue = venueLookup.get(params.id);

	const upcomingGigs = venue.upcomingEvents.length
		? quickGroupBy(venue.upcomingEvents, (e) => formatDate(e.date)).map((month) => ({
				...month,
				items: quickGroupBy(month.items, (i) => [i.date.getDate(), formatDay(i.date)].join(':'))
			}))
		: [];

	const pastGigs = venue.pastEvents.length
		? quickGroupBy(venue.pastEvents, (e) => formatDate(e.date)).map((month) => ({
				...month,
				items: quickGroupBy(month.items, (i) => [i.date.getDate(), formatDay(i.date)].join(':'))
			}))
		: [];

	return {
		title: 'Venue Listing',
		venue,
		upcomingGigs,
		pastGigs
	};
}
