export const csr = false;

import APId from '#lib/server/datocms/index.js';
import { groupBy } from '#lib/server/util.mjs';

const getVenues = async () => {
	const pagesize = 400;
	let iter = 0;
	let ret = 400;

	let data = null;
	while (ret == 400) {
		const dataLinks = await APId(`{
			allVenues(
				filter : { hideFromDirectory : {eq : false}, suburb : {isPresent : true} },
				orderBy : [suburb_ASC, venueName_ASC],
				first : ${pagesize},
				skip : ${pagesize * iter}
			) {
				venueName,
				suburb,
				slug,
				isRip,
				_allReferencingEventsMeta {
					count
				}
			}
		}`);
		ret = dataLinks.allVenues.length;
		iter++;

		if (data) {
			data.allVenues = data.allVenues.concat(dataLinks.allVenues);
			continue;
		}

		data = dataLinks;
	}

	if (data) {
		let bySuburb = groupBy(data.allVenues, ({ suburb }) => suburb);
		return bySuburb;
	}
};

export async function load() {
	let venues = await getVenues();

	return {
		venues
	};
}
