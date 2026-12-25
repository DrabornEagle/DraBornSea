import { Report } from './dashboard.jsx'
export { Manage } from './dashboard.jsx'
import { SupportButton, openSupport } from './support.jsx'
import { liked, trips, all, storefront } from './store.mjs'
import { Palette, MessagesSquare, ChevronLeft, ArrowUpRight, Ticket, Sun, Moon, Sunset } from 'lucide-preact'
import { useState, useRef } from 'preact/hooks'
import {
  S,
  T,
  api,
  action,
  back,
  sheet,
  page,
  refresh,
  call,
  money,
  when,
  perks,
  put,
  draw,
  toast,
  upload,
  photo,
  live,
  stopLive,
  stateText,
} from './store.mjs'
import { day, advance, schedule, ports } from './core.mjs'
import { categories, Pills, SeaMap, Dialog, languageButton } from './ui.jsx'
import { confirm } from './booking.jsx'
import {
  Store,
  ShieldCheck,
  Check,
  ChevronRight,
  Plus,
  ImagePlus,
  Clock3,
  LogOut,
  Phone,
  UserRound,
  Mail,
  MapPin,
  Heart,
  CalendarDays,
  ArrowRight,
  LocateFixed,
  Eye,
  EyeOff,
  Shield,
  Globe,
  Anchor,
  Navigation,
} from 'lucide-preact'

function data(e) {
  e.preventDefault()
  return Object.fromEntries(new FormData(e.currentTarget))
}
async function change(op, p, close = false) {
  await call(op, p)
  await refresh()
  if (close) back()
  toast(T('Kaydedildi.', 'Saved.'))
}
export function Auth() {
  const [create, set] = useState(false)
  async function submit(e) {
    const v = data(e)
    action(async () => {
      let { data: result, error } = create ? await api.auth.signUp(v) : await api.auth.signInWithPassword(v)
      if (error) throw error
      if (!result.session) {
        set(false)
        return toast(T('Doğrulama için e-postanı kontrol et.', 'Check your email to confirm.'))
      }
      S.user = result.user
      await refresh()
      const next = S.layers.at(-2),
        intent = S.intent
      back()
      if (intent === 'support') openSupport()
      else if (next === 'detail' && S.booking) sheet('checkout')
      else if (S.page === 'city') {
        put('city', true)
        page('home')
      }
      toast(T('Hoş geldin!', 'Welcome!'))
    })
  }
  return (
    <Dialog label={create ? T('Hesap oluştur', 'Create account') : T('Giriş yap', 'Sign in')}>
      <form class="pad stack" onSubmit={submit}>
        <img class="authlogo" src="icon.png" alt="DraBornSea" />
        <h2>{T('Planların her yerde yanında.', 'Your trips, on every device.')}</h2>
        <p>
          {T('DraBornDubai hesabınla da giriş yapabilirsin.', 'You can also use your DraBornDubai account.')}
        </p>
        <label>
          {T('E-posta', 'Email')}
          <input type="email" required name="email" autoComplete="email" placeholder="ornek@posta.com" />
        </label>
        <label>
          {T('Şifre', 'Password')}
          <input
            type="password"
            name="password"
            minLength={create ? 8 : 1}
            maxLength="128"
            autoComplete={create ? 'new-password' : 'current-password'}
            placeholder={create ? T('En az 8 karakter', '8 characters minimum') : '••••••••'}
            required
          />
        </label>
        <button class="primary" disabled={S.busy}>
          {create ? T('Kayıt ol', 'Register') : T('Giriş yap', 'Sign in')} <ArrowRight />
        </button>
        <button type="button" class="link" onClick={() => set(!create)}>
          {create ? T('Hesabım var', 'Already have an account') : T('Yeni hesap oluştur', 'Create account')}
        </button>
        <button
          type="button"
          class="subtle"
          onClick={() => {
            if (S.page === 'city') {
              put('city', true)
              page('home')
            } else back()
          }}
        >
          {T('Misafir olarak keşfet', 'Explore as a guest')}
        </button>
      </form>
    </Dialog>
  )
}
export function Profile() {
  const themes = {
    azure: [Sun, T('Akdeniz', 'Azure', 'Лазурь')],
    midnight: [Moon, T('Gece', 'Midnight', 'Ночь')],
    coral: [Sunset, T('Mercan', 'Coral', 'Коралл')],
  }
  const business = S.mine.partner
  return (
    <div class="profilePage">
      <section class="passport">
        <div class="between">
          <span class="eyebrow">
            <Anchor /> DraBornSea
          </span>
          <button class="changeCity" onClick={() => page('city')}>
            <MapPin />
            Antalya
            <ChevronRight />
          </button>
        </div>
        <div class="identity">
          <span>{S.user ? S.user.email?.[0].toUpperCase() : <UserRound />}</span>
          <div>
            <small>
              {S.mine.admin ? T('Yönetici', 'Administrator', 'Администратор') : T('Profilim', 'My profile')}
            </small>
            <h2>{S.user?.email || T('Misafir', 'Guest')}</h2>
          </div>
        </div>
        {!S.user && (
          <button class="sign" onClick={() => sheet('auth')}>
            {T('Giriş yap', 'Sign in')}
            <ArrowRight />
          </button>
        )}
        <div class="profileStats">
          <button onClick={() => page('saved')}>
            <Heart />
            <span>
              <strong>{liked().length}</strong>
              <small>{T('Favoriler', 'Saved')}</small>
            </span>
            <ChevronRight />
          </button>
          <button onClick={() => page('trips')}>
            <Ticket />
            <span>
              <strong>{trips().length}</strong>
              <small>{T('Seyahatlerim', 'My trips')}</small>
            </span>
            <ChevronRight />
          </button>
        </div>
      </section>
      <div class="profileActions stack">
        {S.mine.admin && (
          <button class="adminLink" onClick={() => page('manage')}>
            <ShieldCheck />
            {T('Yönetim paneli', 'Admin panel', 'Управление')}
            <ChevronRight />
          </button>
        )}
        <button class="partnerLink" onClick={() => page('business')}>
          <span>
            <Store />
          </span>
          <div>
            <b>
              {business
                ? T('İşletme paneli', 'Operator centre')
                : T('İşletme başvurusu', 'Operator application', 'Заявка организатора')}
            </b>
            <small>
              {business?.company ||
                T('Tur ve aktivitelerini yayımla', 'Publish your activities', 'Разместите свои туры')}
            </small>
          </div>
          <ArrowUpRight />
        </button>
        <SupportButton />
      </div>
      <section class="panel stylebox stack">
        <div class="between">
          <h3>
            <Palette />
            {T('Görünüm', 'Appearance', 'Оформление')}
          </h3>
          {languageButton()}
        </div>
        <div class="palettes">
          {Object.entries(themes).map(([id, [Icon, name]]) => (
            <button
              key={id}
              class={id}
              aria-pressed={S.theme === id}
              onClick={() => {
                S.theme = id
                put('theme', id)
                draw()
              }}
            >
              <span>
                <Icon />
                {S.theme === id && <Check />}
              </span>
              {name}
            </button>
          ))}
        </div>
      </section>
      <div class="menu settings">
        <button onClick={() => page('directory')}>
          <Store />
          <b>{T('İşletmeler', 'Operators')}</b>
          <ChevronRight />
        </button>
        <button onClick={() => sheet('language')}>
          <Globe />
          <b>{T('Dil', 'Language', 'Язык')}</b>
          <small>{{ ru: 'Русский', en: 'English', tr: 'Türkçe' }[S.lang]}</small>
          <ChevronRight />
        </button>
        <button onClick={() => sheet('privacy')}>
          <Shield />
          <b>{T('Gizlilik ve yardım', 'Privacy & support')}</b>
          <ChevronRight />
        </button>
        {S.user && (
          <button
            onClick={() =>
              action(async () => {
                stopLive()
                const { error } = await api.auth.signOut({ scope: 'local' })
                if (error) throw error
                page('home')
              })
            }
          >
            <LogOut />
            <b>{T('Çıkış yap', 'Sign out')}</b>
            <ChevronRight />
          </button>
        )}
      </div>
    </div>
  )
}
export function Privacy() {
  return (
    <Dialog label={T('Gizlilik ve yardım', 'Privacy & support')}>
      <div class="pad stack">
        <p>
          {T(
            'Misafir favorileri ve deneme kayıtları bu cihazda saklanır. Hesapla giriş yaptığında gerçek rezervasyonlar ve hesap favorileri Supabase üzerinden eşitlenir. E-posta ile oturum hizmeti DraBornDubai ile ortaktır.',
            'Guest favourites and demos stay on this device. Account favourites and real reservations sync with Supabase. Email authentication is shared with DraBornDubai.',
          )}
        </p>
        <p>
          {T(
            'Ad, telefon ve talep bilgilerini seçtiğin işletme görür. Tur fotoğrafları ve yorumlar herkese açıktır. İşletmenin isteğe bağlı konum paylaşımı açıkken teknenin konumu haritada herkese görünür. Harita OpenStreetMap üzerinden yüklenir.',
            'The selected operator receives your name, phone and request. Photos, reviews and optional boat positions are public. Maps load from OpenStreetMap.',
          )}
        </p>
        <p>
          {T(
            'Rezervasyonu Seyahatlerim’den takip et. Uygulamada kart bilgisi alınmaz. Hesap ve veri silme taleplerin, şikâyetlerin ve destek için bize yaz.',
            'Track reservations in My trips. No card details are collected. Contact us for deletion, reports and support.',
          )}
        </p>
        <p>
          {T(
            'Destek mesajların ve hesap adın yönetici tarafından görülebilir.',
            'The administrator can see your support messages and username.',
            'Администратор видит ваши сообщения в поддержку и имя аккаунта.',
          )}
        </p>
        <SupportButton />
        <a class="link" href="mailto:support@draborneagle.com?subject=DraBornSea">
          <Mail />
          support@draborneagle.com
        </a>
      </div>
    </Dialog>
  )
}
export function Business() {
  const [tab, set] = useState('sales')
  const { partner: o, owned, inbox } = S.mine
  return (
    <div class="stack workspace">
      <button class="link" onClick={() => page('profile')}>
        <ChevronLeft />
        {T('Profilim', 'My profile')}
      </button>
      <div class="adminhead">
        <span>
          <Store />
          DraBornSea
        </span>
        <h1>
          {!o
            ? T('İşletme başvurusu', 'Operator application', 'Заявка организатора')
            : T('İşletme paneli', 'Operator centre')}
        </h1>
      </div>
      {!o ? (
        <form
          class="panel stack narrow"
          onSubmit={(e) => {
            let v = data(e)
            action(() => change('apply', v))
          }}
        >
          <h3>{T('İşletmeni kaydet', 'Register your business', 'Регистрация компании')}</h3>
          <p>
            {T(
              'Yönetici onayından sonra ilan ve seans ekleyebilirsin. İşletme adı, bölge ve tanıtım herkese, telefonun ise rezervasyon yapan müşterilere gösterilir.',
              'Once approved, add listings and time slots. Your name, area and description are public. Only customers who book see your phone number.',
              'После одобрения добавляйте туры и сеансы. Название, регион и описание публичны. Телефон виден клиентам после бронирования.',
            )}
          </p>
          {!S.user ? (
            <button type="button" class="primary" onClick={() => sheet('auth')}>
              {T('Başvuru için giriş yap', 'Sign in to apply', 'Войти и подать заявку')}
              <ArrowRight />
            </button>
          ) : S.online === false ? (
            <button type="button" class="soft" onClick={refresh}>
              {T('Bağlantı yok. Tekrar dene.', 'Offline. Retry.')}
            </button>
          ) : (
            <>
              <label>
                {T('İşletme adı', 'Business name', 'Название компании')}
                <input name="company" minLength="2" maxLength="80" required />
              </label>
              <label>
                {T('İşletme telefonu', 'Business phone', 'Телефон компании')}
                <input
                  pattern="[+0-9 \(\)\-]{8,24}"
                  type="tel"
                  name="phone"
                  minLength="8"
                  maxLength="24"
                  required
                />
              </label>
              <label>
                {T('Hizmet bölgesi', 'Area', 'Район обслуживания')}
                <input name="region" required minLength="2" maxLength="80" placeholder="Kaş, Antalya" />
              </label>
              <label>
                {T('İşletme tanıtımı', 'Business description', 'Описание компании')}
                <textarea required minLength="10" maxLength="600" rows="4" name="about" />
              </label>
              <button class="primary" disabled={S.busy}>
                {T('Başvuruyu gönder', 'Submit application', 'Отправить заявку')} <ArrowRight />
              </button>
            </>
          )}
        </form>
      ) : o.status !== 'active' ? (
        <p class="notice">
          {o.company} ·{' '}
          {o.status === 'pending'
            ? T('Başvurun inceleniyor.', 'Application under review.', 'Заявка на рассмотрении.')
            : T(
                'İşletmen pasif. Destekle iletişime geç.',
                'Your business is suspended. Contact support.',
                'Работа компании приостановлена. Обратитесь в поддержку.',
              )}
        </p>
      ) : (
        <>
          <div class="between">
            <h2>{o.company}</h2>
            <button
              class="primary"
              onClick={() => {
                S.edit = null
                sheet('create')
              }}
            >
              <Plus />
              {T('İlan ekle', 'Add listing', 'Добавить')}
            </button>
          </div>
          {all().some((t) => t.operator_id === o.public_id) && (
            <button class="link" onClick={() => storefront(o.public_id)}>
              {T('İşletme sayfam', 'Public profile', 'Страница компании')} <ArrowUpRight />
            </button>
          )}
          <Report company={o} />
          <div class="pills">
            <button class={tab === 'sales' ? 'on' : ''} onClick={() => set('sales')}>
              {T('Rezervasyonlar', 'Bookings', 'Бронирования')} ({inbox.length})
            </button>
            <button class={tab === 'tours' ? 'on' : ''} onClick={() => set('tours')}>
              {T('İlanlarım', 'My listings', 'Мои туры')} ({owned.length})
            </button>
          </div>
          {tab === 'sales' ? (
            <div class="ticketgrid">
              {!inbox.length && (
                <p>{T('Henüz rezervasyon yok.', 'No bookings yet.', 'Бронирований пока нет.')}</p>
              )}
              {inbox.map((b) => (
                <div key={b.id} class="ticket stack">
                  <div class="between">
                    <strong>#{b.id.slice(0, 8).toUpperCase()}</strong>
                    <span class={'status ' + b.state}>{stateText(b.state)}</span>
                  </div>
                  <h3>
                    {b.title} · {b.quantity} {T('adet', 'units')} · {b.customers} {T('kişi', 'guests')}
                  </h3>
                  <b>{when(b.departure)}</b>
                  <a href={'tel:' + b.phone} class="link">
                    <Phone />
                    {b.name} · {b.phone}
                  </a>
                  {b.pickup && (
                    <p>
                      {T('Transfer', 'Transfer', 'Трансфер')} · {b.pickup}
                    </p>
                  )}
                  {b.insurance && (
                    <p>{T('Sigorta teklifi istiyor', 'Insurance quote requested', 'Запрос страховки')}</p>
                  )}
                  <p>{b.note}</p>
                  <div class="between">
                    <b>{money(b.total)}</b>
                    <small>
                      {T('Komisyon', 'Commission', 'Комиссия')} {money(b.commission)}
                    </small>
                  </div>
                  <div class="row wrap">
                    {b.state === 'pending' && Date.parse(b.departure) > Date.now() && (
                      <button class="primary" onClick={() => confirm(b, 'confirmed')}>
                        {T('Onayla', 'Confirm', 'Подтвердить')}
                      </button>
                    )}
                    {b.state === 'confirmed' &&
                      Date.parse(b.departure) + (owned.find((t) => t.id === b.tour)?.minutes || 0) * 60000 <=
                        Date.now() && (
                        <button class="primary" onClick={() => confirm(b, 'completed')}>
                          {T('Tamamla', 'Complete', 'Завершить')}
                        </button>
                      )}
                    {['confirmed', 'pending'].includes(b.state) && (
                      <button class="soft" onClick={() => confirm(b, 'rejected')}>
                        {T('İptal et', 'Cancel', 'Отменить')}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              {!owned.length && (
                <p>
                  {T(
                    'İlk ilanını ekleyerek başla.',
                    'Add your first listing.',
                    'Добавьте первое предложение.',
                  )}
                </p>
              )}
              {owned.map((t) => (
                <section class="panel stack" key={t.id}>
                  <div class="compact">
                    <img src={photo(t.images[0])} />
                    <div>
                      <h3>{t.title}</h3>
                      <p>
                        {t.port} ·{' '}
                        {t.published
                          ? T('Yayında', 'Published', 'Опубликовано')
                          : T('Gizli', 'Hidden', 'Скрыто')}
                      </p>
                    </div>
                  </div>
                  <div class="row wrap">
                    <button
                      class="soft"
                      onClick={() => {
                        S.edit = t
                        sheet('create')
                      }}
                    >
                      <Plus />
                      {T('Seans', 'Time slot', 'Сеанс')}
                    </button>
                    <button
                      class="soft"
                      disabled={S.busy}
                      onClick={() =>
                        action(async () => {
                          if (S.shareId === t.id) stopLive()
                          await change('publish', { id: t.id, on: !t.published })
                        })
                      }
                    >
                      {t.published ? <EyeOff /> : <Eye />}
                      {t.published ? T('Gizle', 'Hide', 'Скрыть') : T('Yayımla', 'Publish', 'Опубликовать')}
                    </button>
                    {['boat', 'dive', 'fish'].includes(t.kind) && t.published && (
                      <button
                        class="soft"
                        onClick={() => {
                          if (S.shareId === t.id || t.gps)
                            action(async () => {
                              stopLive()
                              await change('position', { id: t.id, on: false })
                            })
                          else {
                            S.gps = t.id
                            sheet('gps')
                          }
                        }}
                      >
                        <LocateFixed />
                        {S.shareId === t.id || t.gps
                          ? T('Konumu durdur', 'Stop sharing', 'Не делиться')
                          : T('Canlı konum', 'Live position', 'Геолокация')}
                      </button>
                    )}
                  </div>
                  <details>
                    <summary>
                      {T('Seanslar ·', 'Slots ·', 'Сеансы ·')} {t.slots.length}
                    </summary>
                    {t.slots.map((s) => (
                      <div class="between slotline" key={s.id}>
                        <div>
                          <b>{when(s.departure)}</b>
                          <p>
                            {money(s.price)} · {s.taken}/{s.capacity} {T('dolu', 'booked', 'занято')} ·{' '}
                            {s.opened ? T('Açık', 'Open', 'Открыто') : T('Kapalı', 'Closed', 'Закрыто')}
                          </p>
                        </div>
                        <button
                          class="link"
                          onClick={() => {
                            S.editSlot = s
                            sheet('slot')
                          }}
                        >
                          {T('Düzenle', 'Edit', 'Изменить')} <ChevronRight />
                        </button>
                      </div>
                    ))}
                  </details>
                </section>
              ))}
            </>
          )}
          <button class="link" onClick={openSupport}>
            {T('Reklam ve öne çıkarma talebi', 'Request promotion', 'Запросить продвижение')} <ArrowRight />
          </button>
        </>
      )}
      <SupportButton />
    </div>
  )
}
export function GPS() {
  return (
    <Dialog label={T('Canlı konum', 'Live position', 'Геолокация')}>
      <div class="pad stack">
        <p>
          {T(
            'Bu telefonun konumu herkese görünür. Yalnızca teknedeyken başlat. Uygulama açıkken 45 saniyede bir güncellenir. Güncelleme kesilirse 150 saniye içinde gizlenir.',
            'Location is public. Start only on the boat. Updates every 45 seconds while open and disappears after 150 seconds without an update.',
            'Геолокация видна всем. Включайте только на судне. Обновляется каждые 45 секунд в приложении и скрывается через 150 секунд без обновлений.',
          )}
        </p>
        <button
          class="primary"
          disabled={S.busy}
          onClick={() =>
            action(async () => {
              await live(S.gps)
              back()
              await refresh()
            })
          }
        >
          {T('Konumumu paylaş', 'Share my location', 'Поделиться')}
        </button>
      </div>
    </Dialog>
  )
}
export function Create() {
  const [point, setPoint] = useState(ports['Adrasan']),
    [features, set] = useState([]),
    [images, setImages] = useState([]),
    [kind, choose] = useState('boat')
  const editing = S.edit
  const cache = useRef(new Map())
  const submit = (e) => {
    const v = data(e),
      files = Array.from(e.currentTarget.elements.images?.files || [])
    action(async () => {
      const slots = schedule(v.from, v.times, +v.days, +v.price, +v.capacity)
      if (editing) return change('add_slots', { id: editing.id, slots }, true)
      if (files.length < 1 || files.length > 5) throw Error('PHOTOS')
      const paths = []
      for (const f of files) {
        if (!cache.current.has(f)) cache.current.set(f, await upload(f))
        paths.push(cache.current.get(f))
      }
      await change(
        'create',
        {
          ...v,
          images: paths,
          kind,
          lat: point[0],
          lng: point[1],
          slots,
          perks: features,
          transfer: features.includes('transfer') ? Number(v.transfer) : 0,
        },
        true,
      )
    })
  }
  return (
    <Dialog
      label={
        editing
          ? T('Seans ekle', 'Add slots', 'Добавить сеансы')
          : T('Yeni ilan', 'New listing', 'Новое предложение')
      }
    >
      <form onSubmit={submit} class="pad stack">
        {editing ? (
          <h3>{editing.title}</h3>
        ) : (
          <>
            <label>
              {T('Kategori', 'Category', 'Категория')}
              <select value={kind} onChange={(e) => choose(e.target.value)}>
                {Object.entries(categories())
                  .slice(1)
                  .map(([k, v]) => (
                    <option value={k}>{v[1]}</option>
                  ))}
              </select>
            </label>
            <label>
              {T('İlan başlığı', 'Listing title', 'Заголовок')}
              <input
                name="title"
                required
                minLength="3"
                maxLength="90"
                placeholder={T(
                  'Örn. Suluada tekne turu',
                  'E.g. Suluada boat tour',
                  'Например, круиз на Сулуаду',
                )}
              />
            </label>
            <label>
              {T('Kalkış / buluşma bölgesi', 'Departure / meeting point', 'Место отправления')}
              <input
                list="ports"
                name="port"
                required
                minLength="2"
                maxLength="80"
                placeholder="Adrasan"
                onInput={(e) => {
                  if (Object.hasOwn(ports, e.target.value)) setPoint(ports[e.target.value])
                }}
              />
              <datalist id="ports">
                {Object.keys(ports).map((x) => (
                  <option value={x} />
                ))}
              </datalist>
            </label>
            <p>
              {T(
                'Buluşma noktasını haritaya dokunarak işaretle.',
                'Tap the meeting point on the map.',
                'Укажите место встречи на карте.',
              )}
            </p>
            <SeaMap point={point} change={setPoint} />
            <div class="two">
              {[T('Enlem', 'Latitude', 'Широта'), T('Boylam', 'Longitude', 'Долгота')].map((l, i) => (
                <label>
                  {l}
                  <input
                    type="number"
                    step="any"
                    min={i ? 29 : 35.9}
                    max={i ? 32.8 : 37.7}
                    required
                    value={point[i]}
                    onChange={(e) => setPoint(point.map((p, j) => (j === i ? Number(e.target.value) : p)))}
                  />
                </label>
              ))}
            </div>
            <label class="agree">
              <input type="checkbox" required />
              {T(
                'Buluşma konumunu doğruladım.',
                'I verified the meeting point.',
                'Место встречи подтверждено.',
              )}
            </label>
            <label>
              {T('Rota / hizmet içeriği', 'Route / service', 'Маршрут или услуга')}
              <input
                name="route"
                required
                minLength="2"
                maxLength="300"
                placeholder="Suluada, Fener Koyu, Adrasan"
              />
            </label>
            <label>
              {T('Ayrıntılar', 'Details', 'Описание')}
              <textarea
                name="info"
                maxLength="2400"
                required
                placeholder={T(
                  'Program, koşullar ve yanınızda getirmeniz gerekenler',
                  'Itinerary, terms and what to bring',
                  'Программа, условия и что взять с собой',
                )}
              />
            </label>
            <div class="two">
              <label>
                {T('Süre (dakika)', 'Duration (minutes)', 'Время (минуты)')}
                <input type="number" name="minutes" min="10" max="10080" required />
              </label>
              <label>
                {T('Diller', 'Languages', 'Языки')}
                <input name="lang" defaultValue="TR" maxLength="55" required />
              </label>
            </div>
            <h4>{T('Özellikler', 'Features', 'Особенности')}</h4>
            <Pills items={perks()} selected={features} onChange={set} />
            {features.includes('transfer') && (
              <label>
                {T('Birim başına otel transferi (₺)', 'Hotel pickup per unit (₺)', 'Трансфер за единицу (₺)')}
                <input type="number" name="transfer" min="0" max="200000" defaultValue="0" required />
              </label>
            )}
            <label>
              <ImagePlus />
              {T('Fotoğraflar · 1–5 adet', 'Photos · 1–5 files', 'Фото · 1–5 файлов')}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                name="images"
                required
                onChange={(e) => setImages(Array.from(e.target.files).map((f) => f.name))}
              />
            </label>
            <small>
              {images.join(', ') ||
                T(
                  'JPG, PNG veya WebP · en fazla 12 MB / dosya',
                  'JPG, PNG or WebP · up to 12 MB each',
                  'JPG, PNG или WebP · до 12 МБ',
                )}
            </small>
          </>
        )}
        <div class="two">
          <label>
            {T('İlk tarih', 'Start date', 'Первая дата')}
            <input type="date" name="from" min={day()} defaultValue={advance(day(), 1)} required />
          </label>
          <label>
            {T('Gün sayısı', 'Number of days', 'Число дней')}
            <input name="days" type="number" min="1" max="120" defaultValue="1" required />
          </label>
        </div>
        <label>
          {T('Başlama saatleri · Türkiye saati', 'Start times in Türkiye', 'Начало по времени Турции')}
          <input name="times" defaultValue="09:00" placeholder="09:00, 14:00" required />
        </label>
        <small>
          {T(
            'Virgülle birden çok saat girebilirsin. En fazla 120 seans. Geçmiş saatler atlanır.',
            'Separate times with commas. Up to 120 slots. Past times are skipped.',
            'Укажите время через запятую. До 120 сеансов. Прошедшие сеансы пропускаются.',
          )}
        </small>
        <div class="two">
          <label>
            {(editing?.kind || kind) === 'hotel'
              ? T('Oda / gece', 'Room / night', 'Номер за ночь')
              : (editing?.kind || kind) === 'vip'
                ? T('Araç', 'Car', 'Автомобиль')
                : T('Kişi', 'Guest', 'Гость')}{' '}
            {T('fiyatı (₺)', 'price (₺)', 'цена (₺)')}
            <input name="price" type="number" required min="1" max="2000000" />
          </label>
          <label>
            {T('Kapasite / seans', 'Capacity per slot', 'Мест за сеанс')}
            <input name="capacity" type="number" required min="1" max="1000" />
          </label>
        </div>
        <button class="primary" disabled={S.busy}>
          {S.busy
            ? T('Kaydediliyor…', 'Saving…', 'Сохранение…')
            : editing
              ? T('Seansları ekle', 'Add slots', 'Добавить сеансы')
              : T('Yayımla', 'Publish', 'Опубликовать')}
        </button>
      </form>
    </Dialog>
  )
}
export function Slot() {
  let s = S.editSlot
  return (
    <Dialog label={T('Seansı düzenle', 'Edit time slot', 'Изменить сеанс')}>
      <form
        class="pad stack"
        onSubmit={(e) => {
          const v = data(e)
          action(() =>
            change(
              'edit_slot',
              { id: s.id, price: +v.price, capacity: +v.capacity, opened: !!v.opened },
              true,
            ),
          )
        }}
      >
        <h3>{when(s.departure)}</h3>
        <p>
          {s.taken}{' '}
          {T(
            'yer ayrılmış. Değişiklikler mevcut taleplerin tutarını etkilemez.',
            'places reserved. Existing booking prices stay unchanged.',
            'забронировано. Цены прежних заявок не меняются.',
          )}
        </p>
        <label>
          {T('Fiyat (₺)', 'Price (₺)', 'Цена (₺)')}
          <input name="price" type="number" required min="1" max="2000000" defaultValue={s.price} />
        </label>
        <label>
          {T('Kapasite', 'Capacity', 'Вместимость')}
          <input
            name="capacity"
            type="number"
            required
            min={Math.max(1, s.taken)}
            max="1000"
            defaultValue={s.capacity}
          />
        </label>
        <label class="agree">
          <input type="checkbox" name="opened" defaultChecked={s.opened} />
          {T('Yeni taleplere açık', 'Accept new bookings', 'Принимать заявки')}
        </label>
        <button class="primary" disabled={S.busy}>
          {T('Güncelle', 'Update', 'Обновить')}
        </button>
      </form>
    </Dialog>
  )
}
