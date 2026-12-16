import { gql, client } from '#lib/server/cms/client';

const queryAllJobsDocument = gql`
	query AllJobs {
		allJobs {
			roleTitle
			subheadSpecs
			shortDescription
			permalink
			applicationsClose
		}
	}
`;

export function queryAllJobs() {
	return client.request(queryAllJobsDocument);
}
