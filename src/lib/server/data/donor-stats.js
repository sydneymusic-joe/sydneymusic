export async function fetchDonorStats(fetch) {
	try {
		const res = await fetch('https://donorstats.sydneymusic.net/donorstats.json');

		if (!res.ok) {
			throw new Error(`HTTP ${res.status}`);
		}

		const data = await res.json();

		if (!Number.isFinite(data?.recurringBudgetPercent)) {
			throw new Error('Invalid donor statistics');
		}

		const sponsorPercent = 20 /* RØDE */ + 22.2 /* Neilson Foundation */ + 8.7; /* GigTea */
		const recurringBudgetPercent = data?.recurringBudgetPercent ?? 22;

		const totalFundedPercent = Math.round(sponsorPercent + recurringBudgetPercent);

		return {
			...data,
			recurringBudgetPercent,
			sponsorPercent,
			totalFundedPercent
		};
	} catch (error) {
		console.warn('[Donor statistics unavailable]', error);

		return null;
	}
}
