import { client, gql, MAX_RESULT_COUNT } from '#lib/server/cms/client';

const queryAllVenuesMetaDocument = gql`
	query AllVenuesMeta {
		_allVenuesMeta {
			count
		}
	}
`;

const queryAllVenuesDocument = gql`
	query AllVenues(
		$orderBy: [VenueModelOrderBy] = [suburb_ASC, venueName_ASC]
		$first: IntType
		$offset: IntType
	) {
		allVenues(orderBy: $orderBy, first: $first, skip: $offset) {
			...VenueFragment
		}
	}

	fragment VenueFragment on VenueRecord {
		id
		slug
		url
		venueName
		address
		suburb
		postcode
		isRip
		capacity
		hideFromDirectory
		blurb {
			value
		}
		# Venue event count
		_allReferencingEventsMeta {
			count
		}
	}
`;

export function queryAllVenuesMeta(variables) {
	return client.request(queryAllVenuesMetaDocument, variables);
}

export function queryVenues(variables) {
	return client.request(queryAllVenuesDocument, variables);
}

export function queryAllVenuesBatch(totalCount, { orderBy, first = MAX_RESULT_COUNT } = {}) {
	const pageSize = Math.min(first, MAX_RESULT_COUNT);
	const pagesToQuery = Math.ceil(totalCount / pageSize);
	const batch = Array.from({ length: pagesToQuery }, (_, i) => ({
		document: queryAllVenuesDocument,
		variables: { first: pageSize, offset: pageSize * i, orderBy }
	}));

	return client.batchRequests(batch);
}

export async function queryAllVenues(variables) {
	const { _allVenuesMeta } = await queryAllVenuesMeta(variables);
	const batchResponse = await queryAllVenuesBatch(_allVenuesMeta.count, variables);
	return batchResponse.flatMap((res) => res.data.allVenues);
}
