import { formatGigEvent } from '../util.mjs';
import { queryAllEvents, queryAllEventsPast } from './event';
import { queryAllVenues } from './venue';

let dataPromise;

export function getData() {
	return (dataPromise ??= fetchData());
}

async function fetchData() {
	const [allEvents, allEventsPast, allVenues] = await Promise.all([
		queryAllEvents(),
		queryAllEventsPast(),
		queryAllVenues()
	]);

	const allEventsByVenueID = seedEventsByVenueID(allEvents);
	const allEventsPastByVenueID = seedEventsByVenueID(allEventsPast);

	const venueLookup = new Map(
		allVenues.map((venue) => [
			venue.slug,
			{
				...venue,
				pastEvents: allEventsPastByVenueID.get(venue.id) ?? [],
				upcomingEvents: allEventsByVenueID.get(venue.id) ?? []
			}
		])
	);

	return {
		allEvents,
		allEventsPast,
		allVenues,
		venueLookup
	};
}

function seedEventsByVenueID(events) {
	const map = new Map();

	for (const event of events) {
		const venueId = event.venue.id;

		if (!map.has(venueId)) map.set(venueId, []);

		map.get(venueId).push(formatGigEvent(event));
	}

	return map;
}
