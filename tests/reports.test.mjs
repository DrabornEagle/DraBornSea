import { test } from 'node:test'
import assert from 'node:assert/strict'
import { summarize, windowFor } from '../src/reports.mjs'
import { samples, defaults, match, day } from '../src/core.mjs'
const rows = [
  ['a', '2026-12-21', 2, 1500, 100],
  ['b', '2026-12-27', 4, 3200, 129.5],
  ['a', '2026-12-28', 1, 680, 50.25],
  ['a', '2027-01-01', 3, 450, 100],
].map(([operator_id, day, customers, gross, fees]) => ({
  operator_id,
  day,
  orders: 1,
  customers,
  gross,
  fees,
}))
test('periods are Turkish service dates, Monday through Sunday and calendar months', () => {
  assert.deepEqual(windowFor('week', '2026-12-27'), { start: '2026-12-21', end: '2026-12-28' })
  assert.deepEqual(windowFor('month', '2026-12-31'), { start: '2026-12-01', end: '2027-01-01' })
  assert.equal(windowFor('month', '2028-02-29').end, '2028-03-01')
  assert.equal(day('2026-12-31T21:15:00Z'), '2027-01-01')
})
test('per-operator filters, net, guests and empty days', () => {
  assert.equal(summarize(rows, 'day', '2026-12-27', 'a').customers, 0)
  assert.equal(summarize(rows, 'day', '2026-12-21', 'a').customers, 2)
  assert.equal(summarize(rows, 'week', '2026-12-27').net, 4470.5)
  assert.equal(summarize(rows, 'month', '2026-12-20', 'a').net, 2029.75)
  assert.equal(summarize(rows, 'month', '2026-12-20').customers, 7)
  assert.equal(summarize(rows, 'month', '2026-12-20').orders, 3)
})
test('operator and Cyrillic search', () => {
  const seed = samples()
  assert.equal(new Set(seed.map((o) => o.operator_id)).size, 5)
  assert.equal(match(seed, { ...defaults(), q: 'Сулуада' })[0].port, 'Adrasan')
  assert.equal(match(seed, { ...defaults(), q: 'Mavi Pruva' }).length, 2)
})
