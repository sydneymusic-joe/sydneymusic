export const csr = false;

import { getData } from '#lib/server/data/index.js';
import { quickGroupBy } from '#lib/server/util.mjs';

export async function load() {
	const { allVenues } = await getData();

	const filteredVenues = allVenues.filter(
		({ suburb, hideFromDirectory }) => !!suburb && !hideFromDirectory
	);

	return { venues: quickGroupBy(filteredVenues, ({ suburb }) => suburb) };
}
