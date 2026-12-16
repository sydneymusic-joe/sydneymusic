import { queryEvents } from '#lib/server/data/event';
import { getData } from '#lib/server/data/index';
import { formatGigEvent } from '#lib/server/util.mjs';

export async function load() {
	const { allEvents } = await getData();

	const gigs = allEvents
		.slice()
		.sort((a, b) => new Date(b._publishedAt) - new Date(a._publishedAt))
		.slice(0, 49)
		.map(formatGigEvent);

	return { gigs };
}
