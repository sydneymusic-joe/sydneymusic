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

export const formatDateLong = (dateOrString) => {
	const d = new Date(dateOrString);
	return `${String(d.getDate()).padStart(2, '0')} ${String(formatMonth(d))}`;
};

export const formatDate = (dateOrString) => {
	const d = new Date(dateOrString);
	return `${formatMonth(d)} ${d.getFullYear()}`;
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

export const formatLocaleDateString = (date) => {
	return new Date(date).toLocaleDateString('en-AU', {
		weekday: 'long',
		year: 'numeric',
		month: 'long',
		day: 'numeric'
	});
};

export const formatLastUpdated = (date) => {
	let lastUpdated = new Date(date);
	return `${lastUpdated.getDate()} ${formatDate(lastUpdated)} @ ${lastUpdated
		.toTimeString()
		.substring(0, 5)}`;
};
