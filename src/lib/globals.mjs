export const previewMode =
	(import.meta.env ? import.meta.env : process.env).VITE_DATOCMS_SHOWDRAFTS == 'true';

// ToDo get this from contentful?
export const navigation = [
	{ title: 'Gigs', href: '/gig-guide' },
	{ title: 'Venues', href: '/gig-guide/venues' },
	{ title: 'Reads', href: '/reads' },
	{ title: 'Merch', href: 'https://store.sydneymusic.net' }
];

export const navigationFooterMusic = [
	{ title: 'Home', href: '/' },
	{ title: 'Sydney Gig Guide', href: '/gig-guide' },
	{ title: 'Venue Directory', href: '/gig-guide/venues' },
	{ title: 'Weekly Gig Guide Playlist', href: '/playlist' }
];

export const navigationFooterSupport = [
	{ title: 'Make a Donation', href: '/support' },
	{ title: 'Commercial Sponsorship', href: '/support/commercial' },
	{ title: 'Wall of Legends', href: '/support/wall-of-legends' },
	{ title: 'Merch Store', href: 'https://store.sydneymusic.net' },
	{ title: 'Join the Discord!', href: 'https://discord.gg/jv8VKrXymJ' }
];

export const navigationFooterAbout = [
	{ title: 'About', href: '/about' },
	{ title: 'AI Policy', href: '/about/ai-policy' },
	{ title: 'Reads', href: '/reads' },
	{ title: 'Contact', href: '/contact' },
	{ title: 'Links', href: '/links' },
	{ title: 'License our API', href: '/api-license' }
];

export const formatDay = (dateOrString) => {
	const d = new Date(dateOrString);
	const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
	return days[d.getDay()];
};

export const formatMonth = (dateOrString) => {
	const d = new Date(dateOrString);
	const months = [
		'January',
		'February',
		'March',
		'April',
		'May',
		'June',
		'July',
		'August',
		'September',
		'October',
		'November',
		'December'
	];
	return months[d.getMonth()];
};

export const formatDate = (dateOrString) => {
	const d = new Date(dateOrString);
	return `${formatMonth(d)} ${d.getFullYear()}`;
};

export const formatDateLong = (dateOrString) => {
	const d = new Date(dateOrString);
	return `${String(d.getDate()).padStart(2, '0')} ${String(formatMonth(d))}`;
};

export const groupBy = (items, cb) => {
	const group = items
		.map((i) => ({ ...i, key: cb(i) }))
		.reduce((acc, i) => {
			const { key, ...item } = i; // Don't leak the key
			const prevItems = acc[key] ? acc[key] : [];
			return { ...acc, [key]: [...prevItems, item] };
		}, {});

	return Object.entries(group).map(([key, value]) => ({ label: key, items: value }));
};

export const isToday = (date) => {
	const today = new Date();
	return today.toDateString() === date.toDateString();
};

export const isTomorrow = (date) => {
	const tomorrow = new Date();
	tomorrow.setDate(tomorrow.getDate() + 1);
	return tomorrow.toDateString() === date.toDateString();
};

export const formatDayOfWeek = (date) =>
	isToday(date) ? 'Today' : isTomorrow(date) ? 'Tomorrow' : formatDay(date);
