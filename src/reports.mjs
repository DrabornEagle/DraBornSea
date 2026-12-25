import { advance, at, day } from './core.mjs'

// All reporting windows include their first date and exclude their end date.
export function windowFor(period, anchor = day()) {
  const date = new Date(at(anchor, '12:00'))
  if (period === 'month') {
    const start = anchor.slice(0, 7) + '-01'
    return { start, end: advance(start, 32).slice(0, 7) + '-01' }
  }
  if (period === 'week') {
    const start = advance(anchor, -((date.getUTCDay() + 6) % 7))
    return { start, end: advance(start, 7) }
  }
  return { start: anchor, end: advance(anchor, 1) }
}
export function summarize(sales, period, anchor, operator = '') {
  const { start, end } = windowFor(period, anchor)
  const rows = sales.filter((r) => (!operator || r.operator_id === operator) && r.day >= start && r.day < end)
  const totals = { orders: 0, customers: 0, gross: 0, fees: 0 }
  for (const row of rows) for (const k of Object.keys(totals)) totals[k] += Number(row[k])
  totals.fees = Math.round(totals.fees * 100) / 100
  return { ...totals, net: Math.round((totals.gross - totals.fees) * 100) / 100, start, end }
}
