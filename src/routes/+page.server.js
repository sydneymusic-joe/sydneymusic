import APId from '#lib/server/datocms/index.js';
import { formatDayOfWeek, formatDateLong } from '#lib/util/dates.mjs';
import { createCalendarLink, groupBy } from '#lib/server/util.mjs';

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
		let event = data.allEvents.map((i) => {
			let { gigStartDate, ...rest } = i;
			let d = new Date(gigStartDate);
			let gig = {
				date: d,
				time:
					(d.getHours() % 12) +
					':' +
					d.getMinutes().toString().padStart(2, '0') +
					(d.getHours() >= 12 ? 'pm' : 'am'),
				...rest
			};

			gig.calendarLink = createCalendarLink(gig);
			return gig;
		});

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

export async function load() {
	let reads = await getReads();
	let gigs = await getGigs();

	return {
		title: 'Welcome',
		reads,
		gigs
	};
}
