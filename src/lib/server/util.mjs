import { formatLocaleDateString } from '#lib/util/dates.mjs';
import ical from 'ical-generator';

export const groupBy = (items, cb) => {
	const group = items
		.map((i) => ({ ...i, key: cb(i) }))
		.reduce((acc, i) => {
			const { key, ...item } = i; // Don't leak the key
			const prevItems = acc[key] ? acc[key] : [];
			return { ...acc, [key]: [...prevItems, item] };
		}, {});

	return Object.entries(group).map(([key, value]) => ({ label: key, items: value }));
};

export const quickGroupBy = (items, cb) => {
	const map = new Map();
	for (const item of items) {
		const key = cb(item);
		if (!map.has(key)) map.set(key, []);
		map.set(key, [...map.get(key), item]);
	}
	return Array.from(map, ([label, items]) => ({ label, items }));
};

export const createCalendarLink = (event, venue) => {
	const v = venue ? venue : event.venue;
	const start = new Date(event.date);
	const end = new Date(start);
	end.setTime(start.getTime() + 60 * 60 * 1000 * 2.5); // Default to 2.5 hours

	const cal = ical();
	cal.createEvent({
		start,
		end,
		summary:
			event.promotedName +
			(event.performersListJson ? ' w/ ' + event.performersListJson.join(', ') : ''),
		url: event.ticketUrl,
		location: v.venueName + (v.address ? ', ' + v.address : '') + (v.suburb ? ', ' + v.suburb : '')
	});
	return `data:text/calendar;charset=utf8,${encodeURIComponent(cal.toString())}`;
};

// Mapping of ticketing providers to their affiliate link templates
const ticketingProviderTemplates = {
	'ticketmaster.com.au':
		'https://ticketmaster.evyy.net/c/6123356/1965672/24024?u={url}&partnerpropertyid=6900038&MediaPartnerPropertyId=6900038',
	'moshtix.com.au':
		'https://ticketmaster.evyy.net/c/6123356/1958987/23905?u={url}&partnerpropertyid=6900038&MediaPartnerPropertyId=6900038',
	'ticketek.com.au':
		'https://ticketekau.pxf.io/c/6123356/1070554/13713?u={url}&partnerpropertyid=6900038&MediaPartnerPropertyId=6900038'
};

// Function to wrap URL in the appropriate affiliate link
export const getAffiliateLink = (url) => {
	for (const [provider, template] of Object.entries(ticketingProviderTemplates)) {
		if (url.includes(provider)) {
			const encodedUrl = encodeURIComponent(url);
			return template.replace('{url}', encodedUrl);
		}
	}
	return url; // Return the original URL if no provider matches
};

export const formatGigEvent = (event) => {
	const date = new Date(event.gigStartDate);
	const time = date.toLocaleTimeString('en-AU', { timeStyle: 'short' });
	const localeDateString = formatLocaleDateString(date);

	const gig = {
		date,
		time,
		localeDateString,
		keywords: null,
		website: event.ticketUrl ? getAffiliateLink(event.ticketUrl) : null,
		...event
	};

	gig.furtherInfoContributorInitials ||= 'NB';
	gig.calendarLink = createCalendarLink(gig, event);

	return gig;
};
