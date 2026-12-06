import { DATOCMS_SHOWDRAFTS } from '$app/env/public';

export const previewMode = DATOCMS_SHOWDRAFTS == 'true';

import ical from 'ical-generator';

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
