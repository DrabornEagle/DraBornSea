import { specifications } from './composer.jsx'
import { ByHost } from './ui.jsx'
import { useState, useRef } from 'preact/hooks'
import {
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  Star,
  Clock3,
  MapPin,
  Share2,
  Navigation,
  Check,
  X,
  CalendarDays,
  UsersRound,
  TicketCheck,
  ShieldCheck,
  Phone,
  CalendarPlus,
  ChevronDown,
  Anchor,
  Copy,
  Route,
  CircleAlert,
  Ticket,
  ImagePlus,
} from 'lucide-preact'
import {
  S,
  T,
  when,
  money,
  photo,
  unit,
  title,
  perks,
  current,
  trips,
  stateText,
  action,
  call,
  refresh,
  put,
  draw,
  page,
  sheet,
  back,
  toast,
  share,
  duration,
  dateText,
  shortDate,
} from './store.mjs'
import { day, at, clock, conflict, totalPrice, fresh, advance } from './core.mjs'
import { Stars, Favorite, Count, Dialog, categories } from './ui.jsx'
function Gallery({ t }) {
  const [idx, set] = useState(0),
    start = useRef(null)
  const move = (d) => set((idx + d + t.images.length) % t.images.length)
  return (
    <div
      class="gallery"
      onTouchStart={(e) => (start.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - start.current
        if (Math.abs(dx) > 48) move(dx < 0 ? 1 : -1)
      }}
    >
      <img key={idx} src={photo(t.images[idx], t.demo)} alt={title(t)} />
      <div class="row">
        <button class="round" onClick={() => share(t)} aria-label={T('Paylaş', 'Share')}>
          <Share2 />
        </button>
        <Favorite t={t} />
      </div>
      {t.images.length > 1 && (
        <>
          <button class="round prev" aria-label={T('Önceki', 'Previous')} onClick={() => move(-1)}>
            <ChevronLeft />
          </button>
          <button class="round next" aria-label={T('Sonraki', 'Next')} onClick={() => move(1)}>
            <ChevronRight />
          </button>
          <span>
            {idx + 1} / {t.images.length}
          </span>
        </>
      )}
    </div>
  )
}
const navigate = (p, label) => (
  <a
    class="link"
    href={'https://www.google.com/maps/dir/?api=1&destination=' + p.lat + ',' + p.lng}
    target="_blank"
    rel="noopener"
  >
    <Navigation />
    {label}
  </a>
)
const Trial = () => (
  <p class="notice">
    {T(
      'Örnek ilan. Görseller, ilan sahibi, fiyatlar, yorumlar ve kontenjanlar temsilidir. Gerçek rezervasyon veya ödeme oluşmaz.',
      'Demo. Images, host, price, reviews and availability are illustrative. No real booking or payment.',
      'Пример. Фото, организатор, цена, отзывы и места приведены для иллюстрации. Бронирования и оплаты нет.',
    )}
  </p>
)
export function Detail() {
  const t = current()
  const [date, setDate] = useState(() => day(t?.slots.find((z) => z.id === S.slot)?.departure || Date.now()))
  const [qty, setQty] = useState(S.booking?.qty ?? S.f.qty)
  const [id, setId] = useState(S.slot),
    [ride, setRide] = useState(S.booking?.ride ?? false)
  if (!t)
    return (
      <Dialog label={T('Tur bulunamadı', 'Unavailable')}>
        <p class="pad">{T('Bu ilan yayından kaldırıldı.', 'This listing was removed.')}</p>
      </Dialog>
    )
  const slots = t.slots.filter((s) => Date.parse(s.departure) > Date.now()),
    dates = [...new Set(slots.map((x) => day(x.departure)))]
  const s = slots.find((x) => x.id === id),
    todaySlots = slots.filter((x) => day(x.departure) === date),
    labels = perks()
  const full = !s || s.left < qty
  const total = s ? totalPrice(s, qty, ride, t.transfer) : 0
  function choose(d) {
    setDate(d)
    setId(slots.find((x) => day(x.departure) === d && x.left >= qty)?.id || '')
  }
  return (
    <Dialog visual wide label={title(t)}>
      <Gallery t={t} />
      <div class="details">
        <div class="story stack">
          <div class="between">
            <small class="link">
              <MapPin />
              {t.port} · {categories()[t.kind][1]}
            </small>
            <Stars t={t} />
          </div>
          <h1>{title(t)}</h1>
          <div class="row thin">
            <Clock3 />
            {duration(t.minutes)}
            <i />
            {t.lang}
          </div>
          <ByHost t={t} />
          {t.demo && <Trial />}
          <p class="copy">{T(t.info, t.english || t.info, t.russian || t.info)}</p>
          <h3>{T('Rota ve buluşma', 'Itinerary & meeting')}</h3>
          <div class="path">
            {[
              t.port,
              ...t.route.split(/[•,→]/).filter((x, i) => x.trim() && (i !== 0 || x.trim() !== t.port)),
            ].map((x, i) => (
              <div key={i}>{x.trim()}</div>
            ))}
          </div>
          {t.meeting && <p class="copy">{t.meeting}</p>}
          <div class="row wrap">
            {navigate(t, T('Yol tarifi', 'Directions'))}
            {fresh(t.gps) && navigate(t.gps, T('Canlı tekne konumu', 'Live boat location'))}
          </div>
          <h3>{T('Deneyime dahil', 'Included')}</h3>
          <div class="facilities">
            {Object.entries(labels)
              .filter(
                ([k]) =>
                  !['transfer', 'insurance'].includes(k) &&
                  (t.perks.includes(k) ||
                    (['boat', 'dive', 'fish'].includes(t.kind) &&
                      ['meal', 'drinks', 'foam', 'family', 'dive'].includes(k))),
              )
              .map(([k, v]) => (
                <span class={t.perks.includes(k) ? 'yes' : ''}>
                  {t.perks.includes(k) ? <Check /> : <X />}
                  {v}
                </span>
              ))}
          </div>
          {Object.entries(specifications()).map(
            ([id, label]) =>
              t[id] && (
                <div key={id}>
                  <h4>{label}</h4>
                  <p class="copy">{t[id]}</p>
                </div>
              ),
          )}
          <div class="reviews">
            <h3>
              {T('Misafir yorumları', 'Guest reviews')} ({t.reviews.length})
            </h3>
            {!t.reviews.length && <p>{T('Henüz yorum yok.', 'No reviews yet.')}</p>}
            {t.reviews.map((v, i) => (
              <div key={i}>
                <b>
                  <Star fill="currentColor" />
                  {v.stars} · {t.demo ? T('Örnek', 'Demo') : T('Katılımcı', 'Verified guest')}
                </b>
                <p>
                  {T(
                    v.comment,
                    v.en || v.comment,
                    t.demo ? 'Легко нашли место встречи. Вышли вовремя.' : v.comment,
                  )}
                </p>
              </div>
            ))}
          </div>
        </div>
        <div class="bookbox stack">
          <h3>{T('Tarih ve saat seç', 'Select date & time')}</h3>
          <label>
            <select value={date} onChange={(e) => choose(e.target.value)} aria-label={T('Tarih', 'Date')}>
              {dates.map((d) => (
                <option value={d} key={d}>
                  {dateText(d)}
                </option>
              ))}
            </select>
          </label>
          <div class="pills">
            {todaySlots.map((x) => (
              <button
                key={x.id}
                class={id === x.id ? 'on' : ''}
                disabled={!x.left}
                onClick={() => setId(x.id)}
              >
                {clock(x.departure)} · {x.left ? money(x.price) : T('Dolu', 'Full')}
              </button>
            ))}
          </div>
          {s && (
            <b class={s.left <= 3 ? 'warn' : 'ok'}>
              {s.left <= 3
                ? T('Son ' + s.left + ' yer kaldı', s.left + ' left', 'Осталось мест — ' + s.left)
                : T(s.left + ' yer müsait', s.left + ' available', 'Свободных мест — ' + s.left)}
            </b>
          )}
          <div class="between">
            <b style="text-transform:capitalize">{unit(t.kind)}</b>
            <Count n={qty} max={Math.min(30, s?.left || 30)} change={setQty} />
          </div>
          {t.perks.includes('transfer') && (
            <label class="agree">
              <input type="checkbox" checked={ride} onChange={() => setRide(!ride)} />
              {labels.transfer} (+{money(t.transfer)} / {unit(t.kind)})
            </label>
          )}
          {s &&
            conflict(
              trips().filter((b) => !!b.demo === !!t.demo),
              s,
              t.minutes,
            ) && (
              <p class="notice">
                {T('Bu saat başka bir planınla çakışıyor.', 'This overlaps another trip.')}
              </p>
            )}
          <div class="between">
            <span>{T('Toplam', 'Total')}</span>
            <h2>{money(total)}</h2>
          </div>
          <button
            class="primary"
            disabled={full || S.busy}
            onClick={() => {
              S.slot = id
              S.booking = { id, qty, ride, total }
              sheet(!t.demo && !S.user ? 'auth' : 'checkout')
            }}
          >
            {full
              ? T('Başka saat seç', 'Choose another time')
              : t.demo
                ? T('Rezervasyonu dene', 'Try a booking')
                : T('Rezervasyon yap', 'Reserve')}{' '}
            <ArrowRight />
          </button>
          <small>{T('Saatler Türkiye saatidir.', 'All times are local to Türkiye.')}</small>
        </div>
      </div>
    </Dialog>
  )
}
export function Checkout() {
  const t = current(),
    { id, qty, ride, total } = S.booking,
    s = t?.slots.find((x) => x.id === id)
  const changed =
    !s ||
    s.left < qty ||
    Date.parse(s.departure) <= Date.now() ||
    total !== totalPrice(s, qty, ride, t.transfer)
  const [insurance, ins] = useState(false)
  function submit(e) {
    e.preventDefault()
    const v = Object.fromEntries(new FormData(e.currentTarget))
    action(async () => {
      if (changed) return
      let booking
      if (t.demo) {
        if (S.trials.find((b) => b.state === 'trial' && b.slot === id))
          return toast(T('Bu deneme zaten planında.', 'Already in your plans.'))
        booking = {
          demo: true,
          id: 'D-' + Date.now().toString(36),
          slot: id,
          tour: t.id,
          title: t.title,
          en: t.en,
          ru: t.ru,
          company: t.company,
          operator_id: t.operator_id,
          images: t.images,
          departure: s.departure,
          quantity: qty,
          total,
          port: t.port,
          state: 'trial',
          minutes: t.minutes,
        }
        S.trials = [booking, ...S.trials]
        put('trials', S.trials)
      } else {
        booking = await call('book', { ...v, id, quantity: qty, insurance, total })
      }
      S.last = { id: booking.id, demo: t.demo }
      page('trips')
      sheet('success')
      await refresh()
    })
  }
  return (
    <Dialog label={T('Rezervasyon özeti', 'Booking summary')}>
      <form onSubmit={submit} class="pad stack">
        {changed ? (
          <p>
            {T(
              'Fiyat veya kontenjan değişti. Geri dönüp saat seç.',
              'Availability changed. Return to select a time.',
            )}
          </p>
        ) : (
          <>
            <div class="compact">
              <img src={photo(t.images[0], t.demo)} />
              <div>
                <h3>{title(t)}</h3>
                <small>
                  {t.company} · {t.port} · {when(s.departure)}
                </small>
              </div>
            </div>
            <div class="between">
              <span>
                {qty} {unit(t.kind)} × {money(s.price)}
              </span>
              <b>{money(qty * s.price)}</b>
            </div>
            {ride && (
              <div class="between">
                {perks().transfer}
                <b>{money(qty * t.transfer)}</b>
              </div>
            )}
            <div class="between">
              <h3>{T('Toplam', 'Total')}</h3>
              <h2>{money(total)}</h2>
            </div>
            {t.demo ? (
              <Trial />
            ) : (
              <>
                {['vip', 'hotel'].includes(t.kind) && (
                  <label>
                    {T('Toplam kişi sayısı', 'Total guests', 'Всего гостей')}
                    <input required min={qty} max={1000} defaultValue={qty} type="number" name="customers" />
                  </label>
                )}
                <label>
                  {T('Ad soyad', 'Full name')}
                  <input name="name" required minLength={3} maxLength={80} autoComplete="name" />
                </label>
                <label>
                  {T('Telefon', 'Phone')}
                  <input
                    name="phone"
                    type="tel"
                    required
                    pattern="[+0-9 \(\)\-]{8,24}"
                    minLength={8}
                    maxLength={24}
                    placeholder="+90 …"
                    autoComplete="tel"
                  />
                </label>
                {ride && (
                  <label>
                    {T('Alınacağın otel veya adres', 'Hotel or pickup address')}
                    <input name="pickup" required pattern=".*\S.*" maxLength={160} />
                  </label>
                )}
                <label>
                  {T('İlan sahibine not (isteğe bağlı)', 'Message to host (optional)')}
                  <textarea name="note" maxLength={400} />
                </label>
                {t.perks.includes('insurance') && (
                  <label class="agree">
                    <input type="checkbox" checked={insurance} onChange={() => ins(!insurance)} />
                    {T(
                      'Sigorta teklifi istiyorum. Fiyata dahil değil.',
                      'Ask for an insurance quote. Sold separately.',
                    )}
                  </label>
                )}
                <p>
                  {T(
                    'İlan sahibi talebini onaylayınca yerin kesinleşir. Ödemeyi ilan sahibine yaparsın. Başlangıç saatine kadar uygulamadan iptal edebilirsin.',
                    'The host must confirm. Pay the host directly. Cancel in the app before start time.',
                  )}
                </p>
                <label class="agree">
                  <input type="checkbox" required />
                  {T(
                    'İletişim ve rezervasyon bilgilerimin bu ilan sahibiyle paylaşılmasını kabul ediyorum.',
                    'Share my contact and reservation details with this host.',
                  )}
                </label>
              </>
            )}
            <button class="primary" disabled={S.busy}>
              {t.demo ? T('Denemeyi kaydet', 'Save demo') : T('Talebi gönder', 'Request booking')}{' '}
              <TicketCheck />
            </button>
          </>
        )}
      </form>
    </Dialog>
  )
}
export function Success() {
  return (
    <Dialog label={T('Seyahatlerim', 'My trips')}>
      <div class="pad stack center">
        <div class="done">
          <TicketCheck />
        </div>
        <h2>
          {S.last.demo
            ? T('Deneme kaydedildi', 'Demo saved')
            : T('Talebin ilan sahibine ulaştı', 'Request sent')}
        </h2>
        <b>#{S.last.id.slice(0, 8).toUpperCase()}</b>
        <p>
          {S.last.demo
            ? T('Bu deneme yalnızca bu cihazda saklanır.', 'This demo is stored on this device only.')
            : T('Onay durumunu Seyahatlerim’den takip et.', 'Check My trips for confirmation.')}
        </p>
        <button onClick={back} class="primary">
          {T('Planımı gör', 'View plans')}
        </button>
      </div>
    </Dialog>
  )
}
export function changeState(b, state) {
  action(async () => {
    if (b.demo) {
      S.trials = S.trials.filter((x) => x.id !== b.id)
      put('trials', S.trials)
    } else {
      await call('transition', { id: b.id, state })
      await refresh()
    }
    back()
    toast(T('Güncellendi', 'Updated'))
  })
}
export function Ask() {
  let { b, state } = S.confirm
  return (
    <Dialog label={T('İşlemi onayla', 'Confirm action')}>
      <div class="pad stack">
        <h3>{title(b)}</h3>
        <p>
          {when(b.departure)} · {b.quantity} {T('adet', 'places')}
        </p>
        <p>
          {b.demo
            ? T('Kaydedilen deneme silinecek.', 'Remove this demo.')
            : T('Yeni durum', 'New status') + ' · ' + stateText(state)}
        </p>
        <div class="between">
          <button class="soft" onClick={back}>
            {T('Vazgeç', 'Go back')}
          </button>
          <button class="primary" disabled={S.busy} onClick={() => changeState(b, state)}>
            {T('Onayla', 'Confirm')}
          </button>
        </div>
      </div>
    </Dialog>
  )
}
export const confirm = (b, state) => {
  S.confirm = { b, state }
  sheet('ask')
}
export function Review() {
  let [stars, set] = useState(5)
  return (
    <Dialog label={T('Yorum yaz', 'Leave a review')}>
      <form
        class="pad stack"
        onSubmit={(e) => {
          e.preventDefault()
          const comment = e.currentTarget.elements.comment.value
          action(async () => {
            await call('review', { id: S.reviewId, stars, comment })
            await refresh()
            back()
          })
        }}
      >
        <div class="row">
          {[1, 2, 3, 4, 5].map((i) => (
            <button type="button" aria-label={String(i)} onClick={() => set(i)}>
              <Star size={30} color="#f49c0a" fill={i <= stars ? '#f49c0a' : 'none'} />
            </button>
          ))}
        </div>
        <label>
          {T('Deneyimini paylaş', 'Your experience')}
          <textarea name="comment" minLength="2" maxLength="600" required />
        </label>
        <p>
          {T(
            'Yorumun herkese açık olacak. Kişisel bilgi ekleme.',
            'Your review will be public. Leave out personal information.',
          )}
        </p>
        <button class="primary" disabled={S.busy}>
          {T('Gönder', 'Submit')}
        </button>
      </form>
    </Dialog>
  )
}
function calendar(b) {
  const stamp = (ms) => new Date(ms).toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z',
    start = Date.parse(b.departure)
  return (
    'https://calendar.google.com/calendar/render?' +
    new URLSearchParams({
      action: 'TEMPLATE',
      text: title(b),
      location: b.port + ', Antalya',
      dates: stamp(start) + '/' + stamp(start + b.minutes * 60000),
    })
  )
}
export function Trips() {
  let list = trips().sort((a, b) => Date.parse(a.departure) - Date.parse(b.departure))
  return (
    <>
      <h1>{T('Seyahatlerim', 'My trips')}</h1>
      {list.length ? (
        <div class="ticketgrid">
          {list.map((b) => (
            <section key={b.id} class="ticket stack">
              <div class="between">
                <small>#{b.id.slice(0, 8).toUpperCase()}</small>
                <span class={'status ' + b.state}>{stateText(b.state)}</span>
              </div>
              <div class="compact">
                <img src={photo(b.images[0], b.demo)} />
                <div>
                  <h3>{title(b)}</h3>
                  <small>
                    {b.port} · {when(b.departure)}
                  </small>
                </div>
              </div>
              <div class="between">
                <b>
                  {b.quantity} {b.demo ? T('adet', 'units') : unit(b.kind)}
                </b>
                <h3>{money(b.total)}</h3>
              </div>
              {b.demo ? (
                <small>
                  {b.company ? b.company + ' · ' : ''}
                  {T('Cihazdaki örnek kayıt', 'On-device demo')}
                </small>
              ) : (
                <>
                  <div class="row wrap">
                    <a class="link" href={'tel:' + b.contact}>
                      <Phone />
                      {b.company}
                    </a>
                    {navigate(b, T('Yol tarifi', 'Directions'))}
                  </div>
                  {b.pickup && (
                    <p>
                      {perks().transfer} · {b.pickup}
                    </p>
                  )}
                  {b.insurance && <p>{perks().insurance}</p>}
                  {b.state === 'confirmed' && (
                    <a class="link" href={calendar(b)} target="_blank" rel="noopener">
                      <CalendarPlus />
                      {T('Takvime ekle', 'Add to calendar')}
                    </a>
                  )}
                </>
              )}
              {b.state === 'completed' && !b.reviewed && (
                <button
                  class="soft"
                  onClick={() => {
                    S.reviewId = b.id
                    sheet('review')
                  }}
                >
                  {T('Yorum yap', 'Review')}
                </button>
              )}
              {(b.demo ||
                (['pending', 'confirmed'].includes(b.state) && Date.parse(b.departure) > Date.now())) && (
                <button class="soft" onClick={() => confirm(b, 'cancelled')}>
                  {b.demo
                    ? T('Denemeyi kaldır', 'Remove demo')
                    : T('Rezervasyonu iptal et', 'Cancel reservation')}
                </button>
              )}
            </section>
          ))}
        </div>
      ) : (
        <div class="empty">
          <Ticket />
          <h3>{T('Henüz bir planın yok', 'No plans yet')}</h3>
          <button class="primary" onClick={() => page('home')}>
            {T('Turları keşfet', 'Explore')}
          </button>
        </div>
      )}
    </>
  )
}
