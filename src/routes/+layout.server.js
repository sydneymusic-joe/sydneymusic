export const prerender = true;
export const csr = false;

import { fetchDonorStats } from '#lib/server/data/donor-stats';

let donorStatsPromise;

export async function load({ fetch }) {
	donorStatsPromise ??= fetchDonorStats(fetch);

	return {
		donorStats: await donorStatsPromise
	};
}
