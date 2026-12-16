import { gql, client, MAX_RESULT_COUNT } from '#lib/server/cms/client';

const queryAllEventsMetaDocument = gql`
	query AllEventsMeta($filter: EventModelFilter) {
		_allEventsMeta(filter: $filter) {
			count
		}
	}
`;

export const queryAllEventsDocument = gql`
	query AllEvents(
		$first: IntType
		$offset: IntType
		$filter: EventModelFilter
		$orderBy: [EventModelOrderBy]
	) {
		allEvents(orderBy: $orderBy, first: $first, skip: $offset, filter: $filter) {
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
		_firstPublishedAt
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

export function queryAllEventsMeta(variables) {
	return client.request(queryAllEventsMetaDocument, variables);
}

export function queryEvents(variables) {
	return client.request(queryAllEventsDocument, variables);
}

export async function queryAllEventsBatch(
	totalCount,
	{ filter, orderBy, first = MAX_RESULT_COUNT }
) {
	const pageSize = Math.min(first, MAX_RESULT_COUNT);
	const pagesToQuery = Math.ceil(totalCount / pageSize);
	const batch = Array.from({ length: pagesToQuery }, (_, i) => ({
		document: queryAllEventsDocument,
		variables: {
			first: pageSize,
			offset: pageSize * i,
			filter: filter,
			orderBy: orderBy
		}
	}));
	return client.batchRequests(batch);
}

export async function queryAllEvents(variables) {
	const { _allEventsMeta } = await queryAllEventsMeta(variables);
	const batchResponse = await queryAllEventsBatch(_allEventsMeta.count, variables);
	return batchResponse.flatMap((res) => res.data.allEvents);
}
