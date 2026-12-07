export const prerender = true;
export const csr = false;

let donorStatsPromise;

async function fetchDonorStats(fetch) {
	try {
		const res = await fetch('https://donorstats.sydneymusic.net/donorstats.json');

		if (!res.ok) {
			throw new Error(`HTTP ${res.status}`);
		}

		const data = await res.json();

		if (!Number.isFinite(data?.recurringBudgetPercent)) {
			throw new Error('Invalid donor statistics');
		}

		return data;
	} catch (error) {
		console.warn('[Donor statistics unavailable]', error);

		return null;
	}
}

export async function load({ fetch }) {
	// cache the donorstats promise for child pages
	donorStatsPromise ??= fetchDonorStats(fetch);

	const data = await donorStatsPromise;

	const sponsorPercent = 20 /* RØDE */ + 22.2 /* Neilson Foundation */ + 8.7; /* GigTea */
	const recurringBudgetPercent = data?.recurringBudgetPercent ?? 22;

	const totalFundedPercent = Math.round(sponsorPercent + recurringBudgetPercent);

	return {
		donorStats: {
			...data,
			recurringBudgetPercent,
			sponsorPercent,
			totalFundedPercent
		}
	};
}
