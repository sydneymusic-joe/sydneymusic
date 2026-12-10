import { gql, client } from '#lib/server/cms/client';

const queryLinkInBioDocument = gql`
	query {
		linkInBio {
			headline
			welcomeParagraph
			links {
				title
				description
				url
				articleLink {
					headline
					excerpt
					slug
					heroImage {
						url
					}
				}
				image {
					url
				}
				visible
			}
		}
	}
`;

export function queryLinkInBio() {
	return client.request(queryLinkInBioDocument);
}
