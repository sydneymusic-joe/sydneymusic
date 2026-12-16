import { DATOCMS_SHOWDRAFTS } from '$app/env/public';

export const previewMode = DATOCMS_SHOWDRAFTS == 'true';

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
