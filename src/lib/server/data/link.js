import { gql, client } from '#lib/server/cms/client';

const queryAllLinksDocument = gql`
	query AllLinks($first: IntType, $offset: IntType) {
		allLinks(orderBy: [category_ASC, title_ASC], first: $first, skip: $offset) {
			title
			url
			description
			category
		}
	}
`;

export function queryAllLinks() {
	return client.request(queryAllLinksDocument, { first: 100, offset: 0 });
}
