import { gql, client, MAX_RESULT_COUNT } from '#lib/server/cms/client';

const queryAllEventsMetaDocument = gql`
	query AllEventsMeta($startDate: DateTime) {
		_allEventsMeta(filter: { gigStartDate: { gte: $startDate } }) {
			count
		}
	}
`;

const queryAllEventsMetaPastDocument = gql`
	query AllEventsMeta($startDate: DateTime) {
		_allEventsMeta(filter: { gigStartDate: { lt: $startDate } }) {
			count
		}
	}
`;

export const queryAllEventsDocument = gql`
	query AllEvents($startDate: DateTime, $first: IntType, $offset: IntType) {
		allEvents(
			orderBy: [gigStartDate_ASC]
			first: $first
			skip: $offset
			filter: { gigStartDate: { gte: $startDate } }
		) {
			...EventFragment
		}
	}

	fragment EventFragment on EventRecord {
		id
		gigStartDate
		promotedName
		ticketUrl
		performersListJson
		furtherInfo
		furtherInfoContributorInitials
		isFree
		isPwyc
		_publishedAt
		venue {
			venueName
			address
			suburb
			postcode
			url
			slug
			isRip
			capacity
			id
			blurb {
				value
			}
		}
	}
`;

export const queryAllEventsPastDocument = gql`
	query AllEvents($startDate: DateTime, $first: IntType, $offset: IntType) {
		allEvents(
			orderBy: [gigStartDate_DESC]
			first: $first
			skip: $offset
			filter: { gigStartDate: { lt: $startDate } }
		) {
			...EventFragment
		}
	}

	fragment EventFragment on EventRecord {
		id
		gigStartDate
		promotedName
		ticketUrl
		performersListJson
		furtherInfo
		furtherInfoContributorInitials
		isFree
		isPwyc
		venue {
			venueName
			address
			suburb
			postcode
			url
			slug
			isRip
			capacity
			id
			blurb {
				value
			}
		}
	}
`;

export function queryAllEventsMeta({ startDate }) {
	return client.request(queryAllEventsMetaDocument, { startDate });
}

export function queryAllEventsMetaPast({ startDate }) {
	return client.request(queryAllEventsMetaPastDocument, { startDate });
}

export function queryEvents({ startDate, first, offset = 0 }) {
	return client.request(queryAllEventsDocument, { startDate, first, offset });
}

export async function queryAllEventsBatch(
	totalCount,
	{ startDate, first = MAX_RESULT_COUNT } = {}
) {
	const pageSize = Math.min(first, MAX_RESULT_COUNT);
	const pagesToQuery = Math.ceil(totalCount / pageSize);

	const batch = Array.from({ length: pagesToQuery }, (_, i) => ({
		document: queryAllEventsDocument,
		variables: { startDate, first: pageSize, offset: pageSize * i }
	}));

	return client.batchRequests(batch);
}

export function queryAllEventsPastBatch(totalCount, { startDate, first = MAX_RESULT_COUNT } = {}) {
	const pageSize = Math.min(first, MAX_RESULT_COUNT);
	const pagesToQuery = Math.ceil(totalCount / pageSize);

	const batch = Array.from({ length: pagesToQuery }, (_, i) => ({
		document: queryAllEventsPastDocument,
		variables: { startDate, first: pageSize, offset: pageSize * i }
	}));

	return client.batchRequests(batch);
}

export async function queryAllEvents() {
	const currentDate = new Date();
	currentDate.setHours(0, 0, 0, 0);

	const variables = { startDate: currentDate.toISOString() };
	const { _allEventsMeta } = await queryAllEventsMeta(variables);
	const batchResponse = await queryAllEventsBatch(_allEventsMeta.count, variables);
	return batchResponse.flatMap((res) => res.data.allEvents);
}

export async function queryAllEventsPast() {
	const currentDate = new Date();
	currentDate.setHours(0, 0, 0, 0);

	const variables = { startDate: currentDate.toISOString() };
	const { _allEventsMeta } = await queryAllEventsMetaPast(variables);
	const batchResponse = await queryAllEventsPastBatch(_allEventsMeta.count, variables);
	return batchResponse.flatMap((res) => res.data.allEvents);
}
