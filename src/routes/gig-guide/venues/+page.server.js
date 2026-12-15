export const csr = false;

import APId from '#lib/server/datocms/index.js';
import { quickGroupBy } from '#lib/server/util.mjs';

export async function load({ parent }) {
	const { allVenues } = await parent();

	const filteredVenues = allVenues.filter(
		({ suburb, hideFromDirectory }) => !!suburb && !hideFromDirectory
	);

	return { venues: quickGroupBy(filteredVenues, ({ suburb }) => suburb) };
}
