import { queryAllEvents } from './event';
import { queryAllVenues } from './venue';
import { formatGigEvent } from '../util.mjs';

let dataPromise;

export function getData() {
	return (dataPromise ??= fetchData());
}

async function fetchData() {
	const currentDate = new Date();
	currentDate.setHours(0, 0, 0, 0);

	const [allEvents, allEventsPast, allVenues] = await Promise.all([
		queryAllEvents({
			filter: { gigStartDate: { gte: currentDate.toISOString() } },
			orderBy: ['gigStartDate_ASC']
		}),
		queryAllEvents({
			filter: { gigStartDate: { lt: currentDate.toISOString() } },
			orderBy: ['gigStartDate_DESC']
		}),
		queryAllVenues({ orderBy: ['suburb_ASC', 'venueName_ASC'] })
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
