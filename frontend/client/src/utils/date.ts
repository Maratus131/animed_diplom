const DASH = '—'

export function parseISODate(dateString?: string | null): Date | null {
	if (!dateString) return null

	const parts = dateString.split('-')
	if (parts.length !== 3) return null

	const [year, month, day] = parts.map(Number)

	if (!year || !month || !day) return null

	return new Date(year, month - 1, day)
}


export function formatDateShort(dateString?: string | null): string {
	const date = parseISODate(dateString)
	if (!date) return DASH

	return new Intl.DateTimeFormat('ru-RU').format(date)
}


export function formatDateLong(dateString?: string | null): string {
	const date = parseISODate(dateString)
	if (!date) return DASH

	return new Intl.DateTimeFormat('ru-RU', {
		day: 'numeric',
		month: 'long',
		year: 'numeric',
	}).format(date)
}

export function formatDateTimeLong(dateTimeString?: string | null): string {
	if (!dateTimeString) return DASH

	const date = new Date(dateTimeString)
	if (Number.isNaN(date.getTime())) return DASH

	const formatted = new Intl.DateTimeFormat('ru-RU', {
		day: 'numeric',
		month: 'long',
		year: 'numeric',
		hour: '2-digit',
		minute: '2-digit',
	}).format(date)

	return formatted.replace(' г.,', ' г.')
}
