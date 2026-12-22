/** Post dates are date-only, so format them in UTC to avoid off-by-one days. */
export function formatDate(date: Date, month: 'long' | 'short' = 'long'): string {
	return date.toLocaleDateString('en-GB', {
		day: 'numeric',
		month,
		year: 'numeric',
		timeZone: 'UTC'
	});
}
