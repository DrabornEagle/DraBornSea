import { useState } from 'preact/hooks'
import { S, T, action, call, money, refresh, toast, when, storefront, all } from './store.mjs'
import { summarize } from './reports.mjs'
import { advance, day, normalize, at } from './core.mjs'
import { SupportButton } from './support.jsx'
import {
  ChevronLeft,
  ChevronRight,
  UsersRound,
  Ticket,
  Wallet,
  Store,
  ArrowUpRight,
  CalendarDays,
  Coins,
  Check,
  Phone,
  TrendingUp,
  ShieldCheck,
  Clock3,
} from 'lucide-preact'

export function fee(o) {
  return o.fee_mode === 'person' ? money(o.flat_fee) + ' / ' + T('kişi', 'guest') : '%' + o.rate
}
const states = () => ({
  pending: T('İncelemede', 'Pending', 'На проверке'),
  active: T('Onaylı', 'Approved', 'Активна'),
  blocked: T('Pasif', 'Suspended', 'Приостановлена'),
})
const periods = () => ({
  day: T('Günlük', 'Day', 'День'),
  week: T('Haftalık', 'Week', 'Неделя'),
  month: T('Aylık', 'Month', 'Месяц'),
})

function RevenueChart({ range, operator, fmt, onPick }) {
  const [metric, select] = useState('net')
  const [active, setActive] = useState('')
  const metrics = {
    net: T('Net kazanç', 'Net', 'Доход'),
    customers: T('Müşteri', 'Guests', 'Гости'),
    fees: T('Komisyon', 'Commission', 'Комиссия'),
  }
  const points = []
  const days = S.mine.sales.filter(
    (s) => (!operator || s.operator_id === operator) && s.day >= range.start && s.day < range.end,
  )
  for (let date = range.start; date < range.end && date <= day(); date = advance(date, 1))
    points.push(summarize(days, 'day', date))
  const peak = Math.max(...points.map((x) => x[metric]), 1)
  const current =
    points.find((p) => p.start === active) ||
    points.reduce((best, p) => (p[metric] > best[metric] ? p : best), points[0])
  const val = (p) => (metric === 'customers' ? p.customers + ' ' + T('kişi', 'guests') : money(p[metric]))
  if (!current) return null
  return (
    <div class="trends">
      <div class="pills">
        {Object.entries(metrics).map(([k, v]) => (
          <button
            type="button"
            class={metric === k ? 'on' : ''}
            onClick={() => {
              select(k)
              setActive('')
            }}
          >
            {v}
          </button>
        ))}
      </div>
      <div class="spark" key={metric}>
        {points.map((p) => (
          <button
            key={p.start}
            onClick={() => setActive(p.start)}
            aria-label={fmt(p.start) + ' · ' + val(p)}
            aria-pressed={p === current}
          >
            <i style={{ height: (p[metric] / peak) * 100 + '%' }} />
            <small>{Number(p.start.slice(-2))}</small>
          </button>
        ))}
      </div>
      <button type="button" class="between" onClick={() => onPick(current.start)}>
        <b>{fmt(current.start)}</b>
        <strong>{val(current)}</strong>
        <ChevronRight />
      </button>
    </div>
  )
}
export function Report({ company }) {
  const [period, choose] = useState('day'),
    [anchor, go] = useState(''),
    [id, select] = useState('')
  const { sales, partners } = S.mine,
    date = anchor || day()
  const r = summarize(sales, period, date, company?.public_id || id)
  const fmt = (d, options = { day: 'numeric', month: 'short', year: 'numeric' }) =>
    new Date(at(d, '12:00')).toLocaleDateString(T('tr-TR', 'en-GB'), {
      ...options,
      timeZone: 'Europe/Istanbul',
    })
  const pageTitle =
    period === 'month'
      ? fmt(date, { month: 'long', year: 'numeric' })
      : period === 'week'
        ? fmt(r.start, { day: 'numeric', month: 'short' }) + ' – ' + fmt(advance(r.end, -1))
        : fmt(date)
  return (
    <section class="panel stack report">
      <div class="between">
        <h3>
          <TrendingUp />
          {T('Kazanç raporu', 'Earnings', 'Выручка')}
        </h3>
        {company ? (
          <b>
            {T('Komisyon', 'Commission', 'Комиссия')} · {fee(company)}
          </b>
        ) : (
          <small>
            {partners.length} {T('işletme', 'operators', 'компаний')}
          </small>
        )}
      </div>
      {!company && (
        <select
          aria-label={T('İşletme', 'Operator', 'Организатор')}
          value={id}
          onChange={(e) => select(e.target.value)}
        >
          <option value="">{T('Tüm işletmeler', 'All operators', 'Все компании')}</option>
          {partners.map((o) => (
            <option key={o.public_id} value={o.public_id}>
              {o.company} · {o.region || o.public_id.slice(0, 5)}
            </option>
          ))}
        </select>
      )}
      <div class="periods">
        {Object.entries(periods()).map(([key, label]) => (
          <button class={key === period ? 'active' : ''} key={key} onClick={() => choose(key)}>
            {label}
          </button>
        ))}
      </div>
      <div class="between range">
        <button class="round" onClick={() => go(advance(r.start, -1))} aria-label={T('Önceki', 'Previous')}>
          <ChevronLeft />
        </button>
        <label>
          <CalendarDays />
          {pageTitle}
          <input
            min="2000-01-01"
            aria-label={T('Tarih seç', 'Select date')}
            value={date}
            type="date"
            max={day()}
            onClick={(e) => {
              try {
                e.currentTarget.showPicker()
              } catch {}
            }}
            onChange={(e) => {
              if (e.target.validity.valid) go(e.target.value)
            }}
          />
        </label>
        <button
          class="round"
          onClick={() => go(r.end)}
          disabled={r.end > day()}
          aria-label={T('Sonraki', 'Next')}
        >
          <ChevronRight />
        </button>
      </div>
      <div key={period + date + id} class="ledger">
        {[
          [UsersRound, T('Gelen müşteri', 'Guests served', 'Гостей'), r.customers],
          [Ticket, T('Tamamlanan', 'Completed'), r.orders],
          [Coins, T('Ciro', 'Gross sales', 'Оборот'), money(r.gross)],
          [Wallet, T('Komisyon', 'Commission', 'Комиссия'), money(r.fees)],
        ].map(([Icon, name, value]) => (
          <div key={name}>
            <small>
              <Icon />
              {name}
            </small>
            <strong>{value}</strong>
          </div>
        ))}
        <div class="net">
          <small>{T('İşletme net kazancı', 'Operator net earnings', 'Доход после комиссии')}</small>
          <strong>{money(r.net)}</strong>
        </div>
      </div>
      {period !== 'day' && r.orders > 0 && (
        <RevenueChart
          key={r.start + period + id}
          range={r}
          operator={company?.public_id || id}
          fmt={fmt}
          onPick={(d) => {
            choose('day')
            go(d)
          }}
        />
      )}
      <small>
        {T(
          'Türkiye saatiyle hizmetin başladığı tarih esas alınır. Yalnızca tamamlanan rezervasyonlar sayılır. Net kazanç, cirodan komisyon düşüldükten sonra kalan tutardır.',
          'Based on the service start date in Türkiye. Only completed bookings count. Net equals gross less commission.',
          'По дате начала услуги в Турции. Учитываются только завершённые бронирования. Доход показан за вычетом комиссии.',
        )}
      </small>
      {r.end <= day() && (
        <button class="link" onClick={() => go('')}>
          {T('Bugüne dön', 'Back to today', 'Сегодня')}
        </button>
      )}
      {!company && !id && partners.length > 0 && (
        <div class="breakdown">
          <h4>{T('İşletme bazında', 'By operator', 'По компаниям')}</h4>
          {partners.map((o) => {
            const item = summarize(sales, period, date, o.public_id)
            return (
              <button key={o.uid} onClick={() => select(o.public_id)}>
                <span>
                  <b>{o.company}</b>
                  <small>
                    {item.customers} {T('kişi', 'guests')} · {T('Komisyon', 'Commission', 'Комиссия')}{' '}
                    {money(item.fees)}
                  </small>
                </span>
                <b>{money(item.net)}</b>
                <ChevronRight />
              </button>
            )
          })}
        </div>
      )}
    </section>
  )
}
async function save(op, p) {
  await call(op, p)
  await refresh()
  toast(T('Kaydedildi.', 'Saved.'))
}
function Settings({ o }) {
  const [mode, set] = useState(o.fee_mode)
  const [status, change] = useState(o.status)
  return (
    <form
      class="panel stack"
      onSubmit={(e) => {
        e.preventDefault()
        const values = Object.fromEntries(new FormData(e.currentTarget))
        action(() => save('approve', { id: o.uid, fee_mode: mode, status, ...values }))
      }}
    >
      <div class="between">
        <h3>{o.company}</h3>
        <span class={'status ' + (o.status === 'active' ? 'completed' : '')}>{states()[o.status]}</span>
      </div>
      <div>
        <small>
          {o.region} · {when(o.created)}
        </small>
        <p>{o.about}</p>
      </div>
      <div class="between wrap">
        <a class="link" href={'tel:' + o.phone}>
          <Phone />
          {o.phone}
        </a>
        {all().some((t) => t.operator_id === o.public_id) && (
          <button type="button" class="link" onClick={() => storefront(o.public_id)}>
            {T('İlanlarını gör', 'View offers', 'Предложения')}
            <ArrowUpRight />
          </button>
        )}
      </div>
      <label>
        {T('İşletme durumu', 'Account status', 'Статус компании')}
        <select value={status} onChange={(e) => change(e.target.value)}>
          {Object.entries(states()).map(([k, v]) => (
            <option value={k}>{v}</option>
          ))}
        </select>
      </label>
      <div class="two">
        <label>
          {T('Komisyon modeli', 'Fee model', 'Модель комиссии')}
          <select value={mode} onChange={(e) => set(e.target.value)}>
            <option value="percent">{T('Yüzde', 'Percentage', 'Процент')}</option>
            <option value="person">{T('Müşteri başı', 'Per guest', 'За гостя')}</option>
          </select>
        </label>
        {mode === 'person' ? (
          <label key="tl">
            {T('Kişi başı (₺)', 'Per guest (₺)', 'За гостя (₺)')}
            <input
              required
              type="number"
              name="flat_fee"
              min="0"
              max="2000000"
              step="0.01"
              defaultValue={o.flat_fee}
            />
          </label>
        ) : (
          <label key="pct">
            {T('Oran (%)', 'Rate (%)', 'Ставка (%)')}
            <input required type="number" name="rate" min="0" max="100" step="0.01" defaultValue={o.rate} />
          </label>
        )}
      </div>
      <small>
        {T(
          'Yeni rezervasyonlara uygulanır. Komisyon satış tutarını aşamaz.',
          'Applies to new bookings, capped at the booking total.',
          'Для новых бронирований. Комиссия не превышает стоимость заказа.',
        )}
      </small>
      <button disabled={S.busy} class="primary">
        <Check />
        {T('Ayarları kaydet', 'Save settings', 'Сохранить')}
      </button>
    </form>
  )
}
export function Manage() {
  const [tab, show] = useState('operators'),
    [q, search] = useState(''),
    [status, filter] = useState('')
  if (!S.mine.admin) return null
  const { partners, campaigns } = S.mine
  const operators = partners.filter(
    (o) =>
      (!status || o.status === status) &&
      normalize([o.company, o.region, o.phone].join(' ')).includes(normalize(q)),
  )
  return (
    <div class="workspace stack">
      <div class="adminhead">
        <span>
          <ShieldCheck /> DraBornSea
        </span>
        <h1>{T('Yönetim paneli', 'Admin panel', 'Управление')}</h1>
        <div class="admincounts">
          {Object.entries(states()).map(([k, v]) => (
            <button
              class={status === k ? 'chosen' : ''}
              onClick={() => {
                show('operators')
                filter(status === k ? '' : k)
                search('')
                document.getElementById('companies')?.scrollIntoView({ behavior: 'smooth' })
              }}
            >
              <strong>{partners.filter((o) => o.status === k).length}</strong>
              {v}
            </button>
          ))}
        </div>
      </div>
      <SupportButton />
      <Report />
      <div id="companies" class="periods">
        <button class={tab === 'operators' ? 'active' : ''} onClick={() => show('operators')}>
          {T('İşletmeler', 'Operators')}
        </button>
        <button class={tab === 'promo' ? 'active' : ''} onClick={() => show('promo')}>
          {T('Tanıtımlar', 'Promotions', 'Продвижение')}
        </button>
      </div>
      {tab === 'operators' ? (
        <>
          <input
            type="search"
            placeholder={T(
              'Ad, bölge veya telefon ara',
              'Name, area or phone',
              'Название, район или телефон',
            )}
            value={q}
            onInput={(e) => search(e.target.value)}
          />
          <div class="pills">
            {Object.entries({ '': T('Tümü', 'All'), ...states() }).map(([k, v]) => (
              <button class={k === status ? 'on' : ''} onClick={() => filter(k)}>
                {v}
              </button>
            ))}
          </div>
          {!operators.length && (
            <div class="empty panel">
              <Store />
              <h3>
                {partners.length
                  ? T('Sonuç yok', 'No matches', 'Ничего не найдено')
                  : T('Henüz başvuru yok', 'No applications yet', 'Заявок пока нет')}
              </h3>
              <p>
                {T(
                  'Başvurular burada incelemeye açılır.',
                  'Review applications here.',
                  'Заявки появятся здесь.',
                )}
              </p>
            </div>
          )}
          {operators.map((o) => (
            <Settings key={[o.uid, o.status, o.rate, o.flat_fee, o.fee_mode].join(':')} o={o} />
          ))}
        </>
      ) : (
        <>
          <p>
            {T(
              'Tanıtımı yalnızca anlaşmalı ilanlarda aç. Otomatik tahsilat yapılmaz.',
              'Activate only for agreed listings. No automatic charges.',
              'Только для согласованных объявлений. Автоматических списаний нет.',
            )}
          </p>
          {!campaigns.length && (
            <div class="empty">
              <Store />
              {T('Henüz ilan yok.', 'No listings yet.', 'Объявлений пока нет.')}
            </div>
          )}
          {campaigns.map((t) => (
            <form
              key={t.id + t.promo + t.until}
              class="panel stack"
              onSubmit={(e) => {
                e.preventDefault()
                const v = Object.fromEntries(new FormData(e.currentTarget))
                action(() => save('promote', { id: t.id, ...v }))
              }}
            >
              <h3>
                {t.company} · {t.title}
              </h3>
              {t.promo && (
                <small>
                  {T('Bitiş', 'Ends', 'До')} {when(t.until)}
                </small>
              )}
              <div class="two">
                <label>
                  {T('Tanıtım', 'Promotion', 'Продвижение')}
                  <select name="promo">
                    {Object.entries({
                      '': T('Yok', 'None', 'Нет'),
                      premium: 'Premium',
                      featured: T('Öne çıkar', 'Featured'),
                      ad: T('Reklam', 'Ad'),
                    }).map(([k, v]) => (
                      <option selected={k === t.promo} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {T('Gün', 'Day', 'Дни')}
                  <input type="number" min="1" max="365" defaultValue="7" name="days" required />
                </label>
              </div>
              <button class="soft" disabled={S.busy}>
                {T('Uygula', 'Apply')}
              </button>
            </form>
          ))}
        </>
      )}
    </div>
  )
}
