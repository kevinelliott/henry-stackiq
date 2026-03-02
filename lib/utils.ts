export function formatCurrency(amount: number | null, annual = false): string {
  if (amount == null) return '—'
  const val = annual ? amount * 12 : amount
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val)
}

export function daysUntil(dateStr: string | null): number | null {
  if (!dateStr) return null
  const diff = new Date(dateStr).getTime() - Date.now()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

export function renewalStatus(days: number | null): 'expired' | 'urgent' | 'soon' | 'ok' | 'unknown' {
  if (days == null) return 'unknown'
  if (days < 0) return 'expired'
  if (days <= 7) return 'urgent'
  if (days <= 30) return 'soon'
  return 'ok'
}

export const CATEGORIES = [
  'Engineering', 'Marketing', 'Sales', 'Finance', 'HR', 'Design',
  'Analytics', 'Communication', 'Security', 'Infrastructure', 'Legal', 'Other'
]

export const STATUS_OPTIONS = ['active', 'evaluating', 'cancelled']
export const BILLING_CYCLES = ['monthly', 'annual', 'one-time']
