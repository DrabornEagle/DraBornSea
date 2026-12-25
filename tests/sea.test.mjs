import test from 'node:test'
import assert from 'node:assert/strict'
import {
  samples,
  day,
  clock,
  at,
  advance,
  normalize,
  match,
  defaults,
  schedule,
  totalPrice,
  conflict,
  fresh,
} from '../src/core.mjs'
const d = '2026-12-25',
  now = Date.parse(at(d, '08:50')),
  tours = samples(d)
const filtered = (f, when = now) => match(tours, { ...defaults(), ...f }, when)
test('TR date conversion, including midnight and year rollover', () => {
  assert.equal(day('2026-12-24T21:01:00Z'), d)
  assert.equal(advance('2026-12-31', 1), '2027-01-01')
  assert.equal(clock('2026-12-25T06:00:00Z'), '09:00')
  assert.equal(normalize('KAŞ İĞDE Çıralı'), 'kas igde cirali')
})
test('10 categories with illustrative offers only', () => {
  assert.equal(new Set(tours.map((t) => t.kind)).size, 10)
  assert.equal(filtered({ onlyLive: true }).length, 0)
  assert.equal(filtered({}).length, 30)
})
test('all filters evaluate the same slot, not separate days', () => {
  const f = {
    kind: 'boat',
    time: '09:00',
    date: d,
    qty: 3,
    q: 'SuLUada',
    port: 'Adrasan',
    perks: ['family', 'meal'],
    rare: true,
  }
  assert.equal(filtered(f).length, 1)
  assert.equal(filtered({ ...f, qty: 4 }).length, 0)
  assert.equal(filtered({ ...f, max: 1200 }).length, 0)
  assert.equal(filtered(f, Date.parse(at(d, '09:01'))).length, 0)
  assert.equal(filtered({ perks: ['foam'] })[0].port, 'Alanya')
  assert.equal(filtered({ kind: 'boat', perks: ['dive'] })[0].port, 'Kemer')
})
test('price and rating sort, closed departures, missing rating', () => {
  assert.equal(filtered({ kind: 'boat', sort: 'low' })[0].best.price, 700)
  assert.equal(filtered({ sort: 'high' })[0].stars, 5)
  assert.deepEqual(match([{ ...tours[0], slots: [{ ...tours[0].slots[0], left: 0 }] }], defaults(), now), [])
})
test('host schedule caps, duplicates and past times', () => {
  let slots = schedule(d, '06:00, 09:00, 09:00, 13:00', 2, 1250, 12, now)
  assert.equal(slots.length, 5)
  assert.equal(slots[0].departure, at(d, '09:00'))
  assert.throws(() => schedule(d, '24:01', 2, 1250, 12, now))
  assert.throws(() => schedule(d, '09:00', 121, 1, 1, now))
  assert.throws(() => schedule(d, '06:00', 1, 1, 1, now))
})
test('transfer pricing, overlap and stale location', () => {
  const s = tours[0].slots[0]
  assert.equal(totalPrice(s, 2, true, 250), 3000)
  assert.equal(totalPrice(s, 2, false, 250), 2500)
  assert.ok(conflict([{ departure: at(d, '08:59'), minutes: 30, state: 'confirmed' }], s, 60))
  assert.ok(!conflict([{ departure: at(d, '10:00'), minutes: 30, state: 'confirmed' }], s, 60))
  assert.ok(!conflict([{ departure: s.departure, minutes: 60, state: 'cancelled' }], s, 60))
  assert.ok(!fresh({ seen: new Date(Date.now() - 151000).toISOString() }))
})
test('departure points, detailed examples and photos are usable in all languages', async () => {
  const { portPictures, ports } = await import('../src/core.mjs')
  const { existsSync } = await import('node:fs')
  for (const port of Object.keys(portPictures)) assert.ok(filtered({ port }).length)
  assert.equal(filtered({ q: 'Suluada' }).length, 2)
  assert.equal(filtered({ q: 'rafting' })[0].port, 'Belek')
  assert.equal(filtered({ q: 'каяке' })[0].port, 'Üçağız')
  assert.equal(filtered({ q: 'Özel yat' })[0].port, 'Kemer')
  assert.ok(filtered({ port: 'Adrasan', time: '08:00' }).some((x) => x.title.includes('Şnorkel')))
  for (const t of tours) {
    assert.ok(ports[t.port] && t.operator_id && t.company && t.english && t.russian && t.info && t.ru)
    assert.ok(t.images.length >= 2 && t.images.length <= 5)
    for (const img of t.images)
      assert.ok(existsSync(new URL('../web/img/' + img + '.webp', import.meta.url)), img)
  }
})
