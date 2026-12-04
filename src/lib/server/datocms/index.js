import { DATOCMS_TOKEN } from '$app/env/private';
import { GraphQLClient, gql } from 'graphql-request';
import { previewMode } from '#lib/globals.mjs';

export const client = new GraphQLClient(`https://graphql.datocms.com/`, {
	headers: {
		Authorization: `Bearer ${
			previewMode ? import.meta.env.VITE_DATOCMS_PREVIEW_TOKEN : DATOCMS_TOKEN
		}`,
		'Content-Type': 'application/json',
		...(previewMode && { 'X-Include-Drafts': true })
	}
});

export default (query) =>
	client.request(gql`
		${query}
	`);
