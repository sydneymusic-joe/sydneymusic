import { client, gql, MAX_RESULT_COUNT } from '#lib/server/cms/client.js';
import { form } from '$app/server';

const queryAllVenuesMetaDocument = gql`
	query AllVenuesMeta {
		_allVenuesMeta(filter: { hideFromDirectory: { eq: false }, suburb: { isPresent: true } }) {
			count
		}
	}
`;

const queryAllVenuesDocument = gql`
	query AllVenues($first: IntType, $offset: IntType) {
		allVenues(
			filter: { hideFromDirectory: { eq: false }, suburb: { isPresent: true } }
			orderBy: [suburb_ASC, venueName_ASC]
			first: $first
			skip: $offset
		) {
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

export function queryAllVenues(variables) {
	return client.request(queryAllVenuesDocument, variables);
}

export function queryAllVenuesBatch(totalCount, { first = MAX_RESULT_COUNT } = {}) {
	const pageSize = Math.min(first, MAX_RESULT_COUNT);
	const pagesToQuery = Math.ceil(totalCount / pageSize);

	const batch = Array.from({ length: pagesToQuery }, (_, i) => ({
		document: queryAllVenuesDocument,
		variables: { first: pageSize, offset: pageSize * i }
	}));

	return client.batchRequests(batch);
}
