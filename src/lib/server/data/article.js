import { gql, client, MAX_RESULT_COUNT } from '#lib/server/cms/client.js';

const queryAllArticlesDocument = gql`
	query AllArticles($first: IntType) {
		allArticles(orderBy: _firstPublishedAt_DESC, first: $first) {
			slug
			headline
			excerpt
			bodyContent {
				value
				links {
					__typename
					... on RecordInterface {
						id
						__typename
					}
					... on EventRecord {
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
							url
							slug
						}
					}
					... on EmbedVideoModelRecord {
						id
						__typename
						title
						videoId
					}
					... on EmbedTweetModelRecord {
						id
						__typename
						username
						tweetUrl
						timestamp
						retweets
						replies
						profileImage {
							title
							url
						}
						name
						likes
						content
					}
				}
				blocks {
					... on StructuredTextAssetRecord {
						id
						__typename
						file {
							id
							url
							title
							alt
							width
							height
						}
					}
				}
			}
			heroImage {
				title
				url
				alt
			}
			author {
				authorName
				authorUrl
			}
			_firstPublishedAt
		}
	}
`;

export function queryAllArticles({ first = 100 } = {}) {
	const pageSize = Math.min(first, MAX_RESULT_COUNT);
	return client.request(queryAllArticlesDocument, { first: pageSize });
}
