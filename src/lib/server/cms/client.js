import { DATOCMS_PREVIEW_TOKEN, DATOCMS_TOKEN } from '$app/env/private';
import { ClientError, GraphQLClient } from 'graphql-request';
import { previewMode } from '#lib/globals.mjs';

export const client = new GraphQLClient(`https://graphql.datocms.com/`, {
	headers: {
		Authorization: `Bearer ${previewMode ? DATOCMS_PREVIEW_TOKEN : DATOCMS_TOKEN}`,
		'Content-Type': 'application/json',
		...(previewMode && { 'X-Include-Drafts': true })
	}
});

export { gql } from 'graphql-request';
export const MAX_RESULT_COUNT = 500;
