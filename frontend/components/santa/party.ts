// Optional party details that go into every Secret Santa text message.
// Keep the limits in sync with projects/secretSanta/index.mjs.

export interface PartyDetails {
  group: string
  // whole dollars, as typed
  budget: string
  // YYYY-MM-DD from the date input
  date: string
}

export const MAX_DETAIL_LENGTH = 40

export const emptyDetails = (): PartyDetails => ({
  group: '',
  budget: '',
  date: ''
})

export const isValidBudget = (budget: string): boolean =>
  budget === '' || /^\d{1,4}$/.test(budget)

// "2026-12-18" -> "Friday 18 December"
export const formatPartyDate = (date: string): string => {
  const [year, month, day] = date.split('-').map(Number)
  if (!year || !month || !day) {
    return ''
  }
  return new Date(year, month - 1, day).toLocaleDateString('en-AU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  })
}

// what the Lambda receives: only the details that were filled in
export const toPayload = (details: PartyDetails) => ({
  groupName: details.group.trim().slice(0, MAX_DETAIL_LENGTH) || undefined,
  budget: details.budget || undefined,
  date: formatPartyDate(details.date) || undefined
})
