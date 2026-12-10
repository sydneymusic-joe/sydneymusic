import APId from '#lib/server/datocms/index.js';
import { formatDayOfWeek, formatDateLong } from '#lib/util/dates.mjs';
import { createCalendarLink, groupBy, formatGigEvent } from '#lib/server/util.mjs';

const getGigs = async () => {
	// ToDo: We're doing this in the or server's local timezone.
	// Is this okay? (I think it's okay, but I'm not sure)
	const n = new Date();
	n.setHours(0, 0, 0, 0); // Start of Day

	const d = new Date();
	d.setDate(d.getDate() + 6); // 1 week
	d.setHours(23, 59, 59, 999); // End of day

	const counter = await APId(`
	{
		_allEventsMeta(
			filter: {
				gigStartDate: {gte : "${n.toISOString()}", lt: "${d.toISOString()}"}
			}
		) {
			count
		}
	}
	`);

	const data = await APId(`{
      allEvents(
        orderBy: [gigStartDate_ASC],
        first: 50,
        filter: {
          gigStartDate: { gte : "${n.toISOString()}", lte: "${d.toISOString()}" }
        }
      ) {
		id
	 	gigStartDate
		promotedName
		ticketUrl
		performersListJson
		furtherInfo
		furtherInfoContributorInitials
		isFree
		venue {
			venueName
			address
			suburb
			url,
			slug
		}
      }
    }`);

	if (data) {
		let event = data.allEvents.map(formatGigEvent);
		let byDay = groupBy(event, ({ date }) => `${formatDayOfWeek(date)}:${formatDateLong(date)}`);

		byDay.thisWeek = counter._allEventsMeta.count;

		return byDay;
	}
	return {};
};

const getReads = async () => {
	const data = await APId(`query {
		allArticles(orderBy: _firstPublishedAt_DESC, first: 4) {
			headline
			excerpt
			slug,
			_firstPublishedAt
		  }
		}`);
	if (data) {
		return data.allArticles;
	}
	return {};
};

export async function load({ parent }) {
	const { allEvents, allArticles } = await parent();
	let reads = await getReads();
	let gigs = await getGigs();

	// gigs this week
	const eventsThisWeek = upcomingEventsThisWeek(allEvents);
	// latest reads
	const latestReads = allArticles.slice(0, 4);
	return {
		title: 'Welcome',
		reads,
		gigs,
		eventsThisWeek,
		latestReads
	};
}

function upcomingEventsThisWeek(events = []) {
	const todayNextWeek = new Date();
	todayNextWeek.setHours(0, 0, 0, 0);
	todayNextWeek.setDate(todayNextWeek.getDate() + 7);

	return events.filter((ev) => {
		const eventDate = new Date(ev.gigStartDate);
		return eventDate < todayNextWeek;
	});
}
