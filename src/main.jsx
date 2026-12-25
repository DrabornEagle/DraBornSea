import { Chat, Support } from './support.jsx'
import { Languages } from './ui.jsx'
import { storefront, share } from './store.mjs'
import { render } from 'preact'
import { useState, useEffect } from 'preact/hooks'
import {
  Search,
  Play,
  Pause,
  Share2,
  UserRound,
  LockKeyhole,
  MapPin,
  ChevronDown,
  ArrowRight,
  Globe,
  Compass,
  Heart,
  CalendarDays,
  Ticket,
  UsersRound,
  Map,
  SlidersHorizontal,
  ArrowUpRight,
  ChevronRight,
  Check,
  CloudOff,
  Clock3,
  X,
  MoveRight,
  Star,
  Anchor,
  PartyPopper,
  Waves,
  Store,
  MapPinned,
  ArrowDownUp,
  Sun,
  LayoutGrid,
  Sparkles,
  Navigation,
  ChevronLeft,
  List,
  ShipWheel,
  Sunset,
  ChevronUp,
  LifeBuoy,
} from 'lucide-preact'
import {
  S,
  T,
  init,
  language,
  draw,
  refresh,
  put,
  top,
  found,
  liked,
  page,
  sheet,
  all,
  select,
  update,
  reset,
  perks,
  sorts,
  shortDate,
  title,
  when,
  money,
  photo,
  back,
} from './store.mjs'
import { normalize, defaults, match, day, advance, fresh } from './core.mjs'
import { Brand, Card, Filter, Count, Dialog, SeaMap, languageButton, categories } from './ui.jsx'
import { Checkout, Detail, Success, Trips, Ask, Review } from './booking.jsx'
import { Profile, Auth, Privacy, Business, Manage, GPS, Slot, Create } from './business.jsx'
const modals = {
  chat: Chat,
  language: Languages,
  filter: Filter,
  auth: Auth,
  detail: Detail,
  checkout: Checkout,
  success: Success,
  ask: Ask,
  review: Review,
  privacy: Privacy,
  slot: Slot,
  create: Create,
  gps: GPS,
}
function City() {
  const enter = () => {
    put('city', true)
    reset()
    page('home')
  }
  return (
    <section class="entry">
      <div class="entrybg"></div>
      <div class="frame">
        <div class="between top">
          <Brand hero />
          <div class="row">
            {languageButton()}
            <button class="glass" onClick={() => (S.user ? page('profile') : sheet('auth'))}>
              <UserRound />
              {S.user ? T('Profilim', 'Profile') : T('Giriş yap', 'Sign in')}
            </button>
          </div>
        </div>
        <div class="welcome">
          <div class="eyebrow">
            <span />
            {T('ŞEHRİNİ SEÇ', 'CHOOSE A CITY')}
          </div>
          <h1>
            {T('Tatilin nerede', 'Where will your')}
            <br />
            <em>{T('başlıyor?', 'trip begin?')}</em>
          </h1>
          <p>
            {T('Tekne turları, doğa maceraları ve konaklama.', 'Boat tours, outdoor adventures and stays.')}
          </p>
          <div class="cities">
            <button class="city active" onClick={enter}>
              <img src="img/sea1.webp" alt="" />
              <div>
                <strong>Antalya</strong>
                <small>{T('Akdeniz', 'Mediterranean')}</small>
              </div>
              <span>
                <ArrowRight />
              </span>
            </button>
            <button class="city soon" disabled>
              <img src="img/sea2.webp" alt="" />
              <div>
                <strong>Muğla</strong>
                <small>{T('Çok yakında', 'Coming soon')}</small>
              </div>
              <LockKeyhole />
            </button>
          </div>
          {!S.user && (
            <button class="guest" onClick={enter}>
              {T('Misafir olarak devam et', 'Continue as guest')} <ChevronRight />
            </button>
          )}
        </div>
        <div class="bottomline between">
          <button onClick={() => sheet('privacy')}>{T('Gizlilik ve yardım', 'Privacy & support')}</button>
          <span>
            <MapPin />
            {T('Antalya, Türkiye', 'Antalya, Türkiye')}
          </span>
        </div>
      </div>
    </section>
  )
}
const links = () => [
  ['home', Compass, T('Keşfet', 'Explore')],
  ['map', Map, T('Harita', 'Map')],
  ['saved', Heart, T('Favoriler', 'Saved')],
  ['trips', Ticket, T('Seyahatlerim', 'My trips')],
  ['profile', UserRound, T('Profilim', 'Profile')],
]
function Nav() {
  const nav = links().map(([k, I, label]) => (
    <button key={k} class={S.page === k ? 'active' : ''} onClick={() => page(k)}>
      <I />
      {label}
      {k === 'profile' && S.mine.unread > 0 && <i class="unreadDot" />}
    </button>
  ))
  return (
    <>
      <div class="nav">
        <div class="frame between">
          <Brand />
          <nav>{nav}</nav>
          <div class="row tools">
            <button class="place" onClick={() => page('city')}>
              <MapPin />
              Antalya
              <ChevronDown />
            </button>
            {languageButton()}
            <button class="user" onClick={() => (S.user ? page('profile') : sheet('auth'))}>
              <UserRound />
              {S.user ? T('Profilim', 'Profile') : T('Giriş yap', 'Sign in')}
            </button>
          </div>
        </div>
      </div>
      <nav class="bottomnav">{nav}</nav>
    </>
  )
}
function SearchBox() {
  let f = S.f
  const [show, set] = useState(false)
  function submit(e) {
    e.preventDefault()
    set(false)
    document.querySelector('#results')?.scrollIntoView({ behavior: 'smooth' })
  }
  return (
    <form class="search" onSubmit={submit}>
      <label class="where">
        <Search />
        <div>
          <b>{T('Nereye?', 'Where?')}</b>
          <input
            type="search"
            value={f.q}
            onInput={(e) => update({ q: e.target.value })}
            placeholder={T('Koy, bölge veya tur ara', 'Bay, area or tour')}
          />
        </div>
      </label>
      <label class="when">
        <CalendarDays />
        <div>
          <b>{T('Ne zaman?', 'When?')}</b>
          <span>{f.date ? shortDate(f.date) : T('Tüm tarihler', 'Any date')}</span>
        </div>
        <input
          aria-label={T('Tarih seç', 'Select date')}
          type="date"
          value={f.date}
          min={day()}
          onClick={(e) => {
            try {
              e.target.showPicker()
            } catch {}
          }}
          onChange={(e) => update({ date: e.target.value })}
        />
      </label>
      <div class="quantity">
        <button type="button" onClick={() => set(!show)}>
          <UsersRound />
          <div>
            <b>{T('Kaç kişi?', 'How many?')}</b>
            <span>
              {f.qty} {T('kişi', 'guests')}
            </span>
          </div>
          <ChevronDown />
        </button>
        {show && (
          <div class="bubble">
            <Count n={f.qty} change={(qty) => update({ qty })} />
            <button type="button" class="round" onClick={() => set(false)}>
              <Check />
            </button>
          </div>
        )}
      </div>
      <button class="primary" aria-label={T('Ara', 'Search')}>
        <Search />
        <span>{T('Ara', 'Search')}</span>
      </button>
    </form>
  )
}
const categoriesArt = {
  all: 'coast',
  boat: 'sea0',
  dive: 'dive',
  atv: 'sea6',
  jeep: 'sea7',
  fly: 'sea8',
  fish: 'fish',
  camp: 'camp',
  airport: 'road',
  vip: 'vip',
  hotel: 'hotel',
}
function Hero() {
  const [index, move] = useState(0),
    [paused, pause] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const slides = [
    [
      'coast',
      'Kemer',
      T('Antalya’yı', 'Discover', 'Откройте'),
      T('keşfet', 'Antalya', 'Анталью'),
      'boat',
      T('Tekne turları', 'Boat tours', 'Морские туры'),
    ],
    ['dive', 'Kaş', T('Maviye', 'Dive', 'Время'), T('dal', 'deeper', 'нырять'), 'dive', T('Dalış', 'Diving')],
    [
      'sea8',
      'Alanya',
      T('Göğe', 'Take', 'Пора'),
      T('yüksel', 'flight', 'летать'),
      'fly',
      T('Yamaç paraşütü', 'Paragliding'),
    ],
  ]
  useEffect(() => {
    if (paused) return
    const timer = setInterval(() => {
      if (!document.hidden && !top() && !document.activeElement?.closest('.search')) move((i) => (i + 1) % 3)
    }, 8000)
    return () => clearInterval(timer)
  }, [paused])
  const [img, port, first, last, kind, cta] = slides[index]
  return (
    <div class="hero panorama">
      <div class="scenery" aria-hidden="true">
        <img key={img} src={'img/' + img + '.webp'} alt="" />
      </div>
      <div class="caption" key={index}>
        <span class="kicker">
          <Sun /> {port.toLocaleUpperCase('tr-TR')} · ANTALYA
        </span>
        <h1>
          {first} <em>{last}</em>
        </h1>
        <button
          class="heroLink"
          onClick={() => {
            S.f = { ...defaults(), kind }
            draw()
            document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' })
          }}
        >
          {cta} <ArrowUpRight />
        </button>
      </div>
      <div class="slides">
        {slides.map((s, i) => (
          <button
            aria-label={s[1]}
            key={s[1]}
            class={index === i ? 'current' : ''}
            onClick={() => {
              pause(true)
              move(i)
            }}
          >
            <i />
          </button>
        ))}
        <button
          aria-label={paused ? T('Oynat', 'Play', 'Пуск') : T('Duraklat', 'Pause', 'Пауза')}
          onClick={() => pause(!paused)}
        >
          {paused ? <Play /> : <Pause />}
        </button>
      </div>
      <SearchBox />
    </div>
  )
}
function Directory() {
  const groups = new Map()
  for (const t of match(all(), defaults())) {
    if (!t.operator_id) continue
    if (!groups.has(t.operator_id)) groups.set(t.operator_id, [])
    groups.get(t.operator_id).push(t)
  }
  const [q, filter] = useState('')
  const visible = [...groups.values()].filter((g) =>
    g.some((t) => normalize(t.company + ' ' + t.port + ' ' + title(t)).includes(normalize(q))),
  )
  return (
    <div class="stack directory">
      <div class="between">
        <h1>{T('İşletmeler', 'Operators')}</h1>
        <button class="soft" onClick={() => page('business')}>
          <Store />
          {T('Başvuru', 'Apply', 'Заявка')}
        </button>
      </div>
      <input
        type="search"
        placeholder={T(
          'İşletme, bölge veya tur ara',
          'Find a company, area or tour',
          'Компания, район или тур',
        )}
        value={q}
        onInput={(e) => filter(e.target.value)}
      />
      <div class="grid">
        {visible.map((g) => (
          <button key={g[0].operator_id} class="shop" onClick={() => storefront(g[0].operator_id)}>
            <img alt="" src={photo(g[0].images[0], g[0].demo)} />
            <span>
              <small>
                {g[0].demo ? T('Örnek işletme', 'Demo operator', 'Пример компании') : g[0].region}
              </small>
              <h3>{g[0].company}</h3>
              <small>
                {g.length} {T('deneyim', 'activities', 'вариантов')} ·{' '}
                {[...new Set(g.map((t) => t.port))].join(' / ')}
              </small>
            </span>
            <ArrowUpRight />
          </button>
        ))}
      </div>
      {!visible.length && <p>{T('Bu seçimlere uygun sonuç yok.', 'No matching results.')}</p>}
    </div>
  )
}
function Operator() {
  const [kind, change] = useState('all')
  const group = match(all(), defaults()).filter((t) => t.operator_id === S.operator)
  const t = group[0],
    kinds = ['all', ...new Set(group.map((x) => x.kind))]
  return (
    <div class="stack">
      <div class="between">
        <button class="link" onClick={() => page('directory')}>
          <ChevronLeft />
          {T('İşletmeler', 'Operators')}
        </button>
        {t && (
          <button
            class="soft"
            onClick={() => share({ title: t.company, storefront: true, id: t.operator_id })}
          >
            <Share2 />
            {T('Paylaş', 'Share')}
          </button>
        )}
      </div>
      {t ? (
        <>
          <div
            class="storehead"
            style={{
              backgroundImage:
                'linear-gradient(92deg,#041935ed,#09254066),url("' + photo(t.images[0], t.demo) + '")',
            }}
          >
            <span class="eyebrow">
              <Store />
              {t.demo
                ? T('Örnek işletme', 'Demo operator', 'Пример компании')
                : T('İşletme', 'Operator', 'Организатор')}
            </span>
            <h1>{t.company}</h1>
            <span>
              {t.region || [...new Set(group.map((x) => x.port))].join(' · ')} · {group.length}{' '}
              {T('deneyim', 'activities', 'вариантов')}
            </span>
          </div>
          {t.about && <p>{t.about}</p>}
          <div class="pills">
            {kinds.map((k) => (
              <button class={kind === k ? 'on' : ''} onClick={() => change(k)}>
                {categories()[k][1]}
              </button>
            ))}
          </div>
          <div class="grid">
            {group
              .filter((x) => kind === 'all' || x.kind === kind)
              .map((x) => (
                <Card key={x.id} t={x} />
              ))}
          </div>
        </>
      ) : (
        <p>{T('Şu anda uygun ilan yok.', 'No available listings.', 'Нет доступных предложений.')}</p>
      )}
    </div>
  )
}
function Categories() {
  const [right, set] = useState(false)
  return (
    <div class="railwrap">
      <div
        class="rail"
        onScroll={(e) => set(e.target.scrollLeft + e.target.clientWidth >= e.target.scrollWidth - 4)}
      >
        {Object.entries(categories()).map(([k, [Icon, label]]) => (
          <button key={k} class={S.f.kind === k ? 'active' : ''} onClick={() => update({ kind: k })}>
            <span class="catPic">
              <img src={'img/' + categoriesArt[k] + '.webp'} alt="" />
              <Icon />
            </span>
            {label}
          </button>
        ))}
      </div>
      <button
        class="round"
        aria-label={T('Kaydır', 'Scroll', 'Прокрутить')}
        onClick={(e) =>
          e.currentTarget.previousElementSibling.scrollBy({ left: right ? -660 : 440, behavior: 'smooth' })
        }
      >
        {right ? <ChevronLeft /> : <ChevronRight />}
      </button>
    </div>
  )
}
function Quick() {
  const f = S.f,
    keys = perks()
  const perk = (k) => () =>
    update({ perks: f.perks.includes(k) ? f.perks.filter((p) => p !== k) : [...f.perks, k] })
  const buttons = [
    [
      CalendarDays,
      T('Bugün', 'Today'),
      f.date === day(),
      () => update({ date: f.date === day() ? '' : day() }),
    ],
    [Clock3, '09:00', f.time === '09:00', () => update({ time: f.time === '09:00' ? '' : '09:00' })],
    [Waves, 'Suluada', f.q === 'Suluada', () => update({ q: f.q === 'Suluada' ? '' : 'Suluada' })],
    [UsersRound, keys.family, f.perks.includes('family'), perk('family')],
    [PartyPopper, keys.foam, f.perks.includes('foam'), perk('foam')],
    [Anchor, keys.dive, f.perks.includes('dive'), perk('dive')],
    [
      Star,
      T('En yüksek puan', 'Top rated'),
      f.sort === 'high',
      () => update({ sort: f.sort === 'high' ? 'suggested' : 'high' }),
    ],
    [
      ArrowDownUp,
      T('En ucuz', 'Cheapest'),
      f.sort === 'low',
      () => update({ sort: f.sort === 'low' ? 'suggested' : 'low' }),
    ],
  ]
  return (
    <div class="filters">
      <button class="filterbtn" onClick={() => sheet('filter')}>
        <SlidersHorizontal />
        {T('Filtrele', 'Filters')}
      </button>
      <div class="rail pills">
        {buttons.map(([I, name, on, click]) => (
          <button key={name} class={on ? 'on' : ''} onClick={click}>
            <I />
            {name}
          </button>
        ))}
      </div>
    </div>
  )
}
function Explore({ map = false }) {
  const f = S.f,
    items = found(),
    hasFilters = JSON.stringify(f) !== JSON.stringify(defaults())
  const promos = items.filter((t) => t.promo === 'ad')
  const [boats, set] = useState(['all', 'boat', 'fish', 'dive'].includes(f.kind))
  let pins = boats ? items.filter((t) => ['boat', 'dive', 'fish'].includes(t.kind)) : items
  useEffect(() => {
    if (map && !['all', 'boat', 'dive', 'fish'].includes(f.kind)) set(false)
  }, [f.kind])
  return (
    <>
      {map ? (
        <div class="maphead between">
          <h1>{T('Antalya haritası', 'Antalya map')}</h1>
          <button class="soft" onClick={() => page('home')}>
            <List />
            {T('Liste', 'List')}
          </button>
        </div>
      ) : (
        <Hero />
      )}
      {!map && (
        <div class="shortcut between">
          <h3>{T('Deneyimler', 'Experiences', 'Впечатления')}</h3>
          <button class="link" onClick={() => page('directory')}>
            <Store />
            {T('İşletmeler', 'Operators')}
            <ChevronRight />
          </button>
        </div>
      )}
      <Categories />
      <div id="results">
        <Quick />
        {hasFilters && (
          <div class="activefilters">
            <span>
              {[
                f.kind !== 'all' && categories()[f.kind][1],
                f.q,
                f.port,
                f.date && shortDate(f.date),
                f.time,
                f.qty > 1 && f.qty + ' ' + T('kişi', 'guests'),
                ...f.perks.map((k) => perks()[k]),
                f.max > 0 && '≤ ' + money(f.max),
                f.rare && T('Son yerler', 'Almost full'),
                f.onlyLive && T('Gerçek ilanlar', 'Live offers'),
              ]
                .filter(Boolean)
                .join(' · ')}
            </span>
            <button class="link" onClick={reset}>
              <X />
              {T('Temizle', 'Clear')}
            </button>
          </div>
        )}
        {S.online === false && (
          <button class="notice row" onClick={refresh}>
            <CloudOff />
            {T('Bağlantı yok. Tekrar dene.', 'Offline. Retry.')}
          </button>
        )}
        {map ? (
          <>
            <div class="between maptoggle">
              <div class="pills">
                <button class={boats ? 'on' : ''} onClick={() => set(true)}>
                  {T('Tekneler', 'Boats')}
                </button>
                <button class={!boats ? 'on' : ''} onClick={() => set(false)}>
                  {T('Hepsi', 'All')}
                </button>
              </div>
              <small>
                {pins.length} {T('sonuç', 'results')}
              </small>
            </div>
            <SeaMap items={pins} />
            <p class="mapnote">
              {T(
                'İşaretler buluşma noktalarını gösterir. Yeşil işaretler işletmenin paylaştığı canlı konumlardır.',
                'Pins show meeting points. Green pins are live positions shared by operators.',
              )}
            </p>
          </>
        ) : null}
        {!map && promos.length > 0 && (
          <button class="sponsor" onClick={() => select(promos[0])}>
            <img src={photo(promos[0].images[0])} />
            <span>
              <small>{T('Reklam', 'Ad')}</small>
              <h3>{title(promos[0])}</h3>
            </span>
            <ArrowUpRight />
          </button>
        )}
        <div class="between sectiontitle">
          <div>
            <h2>
              {map
                ? T('Haritadaki rotalar', 'On the map')
                : f.kind === 'all'
                  ? T('Popüler deneyimler', 'Popular experiences')
                  : categories()[f.kind][1]}
            </h2>
            <small>
              {(map ? pins : items).length} {T('sonuç', 'results')}
              {(map ? pins : items).some((t) => t.demo) && T(' · Örnek ilanlar dahil', ' · Includes demos')}
            </small>
          </div>
          <div class="row">
            <label class="sort">
              <ArrowDownUp />
              <select
                value={f.sort}
                aria-label={T('Sıralama', 'Sort')}
                onChange={(e) => update({ sort: e.target.value })}
              >
                {Object.entries(sorts()).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            {!map && (
              <button class="soft seeMap" onClick={() => page('map')}>
                <Map />
                {T('Haritada gör', 'Map view')}
              </button>
            )}
          </div>
        </div>
        {(map ? pins : items).length ? (
          <div class="grid">
            {(map ? pins : items).map((t) => (
              <Card key={t.id} t={t} />
            ))}
          </div>
        ) : (
          <div class="empty">
            <Compass />
            <h3>{T('Bu seçimlere uygun sonuç yok.', 'No matching results.')}</h3>
            <p>
              {T(
                'Tarihi veya filtreleri değiştir. Geçmiş saatler listelenmez.',
                'Try a new date or filter. Past departures are hidden.',
              )}
            </p>
            <button
              class="soft"
              onClick={() => {
                reset()
                set(false)
              }}
            >
              {T('Filtreleri temizle', 'Clear filters')}
            </button>
          </div>
        )}
      </div>
    </>
  )
}
function Saved() {
  const ids = liked(),
    list = match(all(), defaults()).filter((t) => ids.includes(t.id))
  return (
    <>
      <h1>{T('Favorilerim', 'Saved')}</h1>
      {!S.user && (
        <p class="lead">
          {T('Misafir favorileri bu cihazda saklanır.', 'Guest favourites are stored on this device.')}
        </p>
      )}
      {list.length ? (
        <div class="grid">
          {list.map((t) => (
            <Card t={t} key={t.id} />
          ))}
        </div>
      ) : (
        <div class="empty">
          <Heart />
          <h3>{T('Beğendiğin rotaları kaydet', 'Save your favourite trips')}</h3>
          <button class="primary" onClick={() => page('home')}>
            {T('Keşfet', 'Explore')}
          </button>
        </div>
      )}
    </>
  )
}
function App() {
  const layer = top(),
    Modal = modals[layer],
    Page = {
      operator: Operator,
      directory: Directory,
      support: Support,
      saved: Saved,
      trips: Trips,
      profile: Profile,
      business: Business,
      manage: Manage,
    }[S.page]
  document.documentElement.lang = S.lang
  document.documentElement.dataset.theme = S.page === 'city' ? 'azure' : S.theme
  document.querySelector('meta[name="theme-color"]').content =
    { midnight: '#061427', coral: '#92243a', azure: '#0733b5' }[document.documentElement.dataset.theme] ||
    '#0733b5'
  document.body.classList.toggle('locked', !!layer)
  return (
    <>
      {S.page === 'city' ? (
        <City />
      ) : (
        <>
          <Nav />
          <main key={S.page} class={'frame ' + (Page ? 'subpage' : '')}>
            {Page ? <Page /> : <Explore map={S.page === 'map'} />}
            <footer class="between">
              <small>DraBornSea · v0.2</small>
              <button onClick={() => sheet('privacy')}>{T('Gizlilik ve yardım', 'Privacy & help')}</button>
              <button onClick={() => page('directory')}>
                <Store />
                {T('İşletmeler', 'Operators')}
              </button>
            </footer>
          </main>
        </>
      )}
      {Modal && <Modal key={layer} />}
      {S.toast && !Modal && (
        <div class="toast" role="status">
          {S.toast}
        </div>
      )}
      {S.shareId && (
        <button class="sharing" onClick={() => page('business')}>
          <Navigation />
          {T('Konum paylaşılıyor', 'Sharing location', 'Геолокация включена')}
        </button>
      )}
    </>
  )
}
let root = document.getElementById('app')
init(() => render(<App />, root))
setTimeout(() => document.getElementById('splash')?.remove(), 1550)
