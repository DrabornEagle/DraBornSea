import { useEffect, useRef, useState } from 'preact/hooks'
import {
  Sailboat,
  LayoutGrid,
  Motorbike,
  CarFront,
  Waves,
  Wind,
  Fish,
  TentTree,
  PlaneLanding,
  CarTaxiFront,
  Hotel,
  Minus,
  Plus,
  Check,
  Globe,
  MapPin,
  X,
  ChevronLeft,
  ArrowRight,
  Heart,
  Clock3,
  Star,
  UsersRound,
  CalendarDays,
  ChevronDown,
  Anchor,
  Navigation,
  LocateFixed,
  ChevronRight,
  ShieldCheck,
  Store,
} from 'lucide-preact'
import {
  S,
  T,
  title,
  when,
  photo,
  money,
  duration,
  perks,
  liked,
  fav,
  unit,
  draw,
  back,
  language,
  sheet,
  storefront,
  update,
  page,
  select,
  top,
  sorts,
  put,
  reset,
  position,
  toast,
  explain,
  action,
} from './store.mjs'
import { rating, ports, day, clock, fresh, defaults } from './core.mjs'
import L from 'leaflet'
import { api } from './store.mjs'

let mapAccess
async function getPublicStyle(force) {
  if (!force && mapAccess && mapAccess.until > Date.now()) return mapAccess.token
  const { data, error } = await api.rpc('dsea_map_style', {}, { get: true })
  if (error || typeof data !== 'string' || !/^pk\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+$/.test(data))
    throw Error('MAP_CONFIG')
  mapAccess = { token: data, until: Date.now() + 120000 }
  return data
}
import { Layers, RotateCw } from 'lucide-preact'
export const categories = () => ({
  all: [LayoutGrid, T('Tümü', 'All')],
  boat: [Sailboat, T('Tekne turları', 'Boat tours')],
  dive: [Waves, T('Dalış', 'Diving')],
  atv: [Motorbike, T('ATV Safari', 'ATV Safari', 'Квадроциклы')],
  jeep: [CarFront, T('Jeep Safari', 'Jeep Safari', 'Джип-сафари')],
  fly: [Wind, T('Yamaç paraşütü', 'Paragliding')],
  fish: [Fish, T('Balık avı', 'Fishing')],
  camp: [TentTree, T('Kamp', 'Camping')],
  airport: [PlaneLanding, T('Havalimanı', 'Airport')],
  vip: [CarTaxiFront, T('VIP araç', 'VIP car')],
  hotel: [Hotel, T('Otel', 'Hotel')],
})
export const languageButton = () => (
  <button
    class="lang"
    onClick={() => sheet('language')}
    aria-label={T('Dil seç', 'Choose language', 'Выбор языка')}
  >
    <Globe />
    {S.lang.toUpperCase()}
  </button>
)
export function Languages() {
  return (
    <Dialog label={T('Dil seç', 'Choose language', 'Выбор языка')}>
      <div class="pad stack">
        {Object.entries({ tr: 'Türkçe', en: 'English', ru: 'Русский' }).map(([id, name]) => (
          <button
            class={'languageChoice ' + (S.lang === id ? 'chosen' : '')}
            key={id}
            onClick={() => {
              language(id)
              back()
            }}
          >
            <span>{id.toUpperCase()}</span>
            {name}
            {S.lang === id && <Check />}
          </button>
        ))}
      </div>
    </Dialog>
  )
}
export function ByHost({ t }) {
  if (!t.operator_id) return <strong>{t.company}</strong>
  return (
    <button class="hostLink" type="button" onClick={() => storefront(t.operator_id)}>
      <span>
        <Store />
      </span>
      <div>
        <small>
          {t.demo
            ? T('Örnek ilan sahibi', 'Demo host', 'Пример компании')
            : T('İlan sahibi', 'Host', 'Организатор')}
        </small>
        <b>{t.company}</b>
      </div>
      <ChevronRight />
    </button>
  )
}
export const Brand = ({ hero = false }) => (
  <button
    class="brand"
    onClick={() => {
      if (!hero) {
        reset()
        page('home')
      }
    }}
  >
    <img src="icon.png" alt="" />
    <strong>
      DraBorn<span>Sea</span>
    </strong>
  </button>
)
export function Count({ n, change, max = 30 }) {
  return (
    <div class="counter">
      <button type="button" disabled={n <= 1} onClick={() => change(n - 1)} aria-label={T('Azalt', 'Minus')}>
        <Minus />
      </button>
      <b>{n}</b>
      <button type="button" disabled={n >= max} aria-label={T('Artır', 'Plus')} onClick={() => change(n + 1)}>
        <Plus />
      </button>
    </div>
  )
}
export const Pills = ({ items, selected, onChange }) => (
  <div class="pills">
    {Object.entries(items).map(([k, v]) => (
      <button
        type="button"
        key={k}
        class={selected.includes(k) ? 'on' : ''}
        onClick={() => onChange(selected.includes(k) ? selected.filter((x) => x !== k) : [...selected, k])}
      >
        {selected.includes(k) && <Check />}
        {v}
      </button>
    ))}
  </div>
)
export function Dialog({ children, label, wide = false, visual = false }) {
  const ref = useRef()
  useEffect(() => {
    const focused = document.activeElement
    ref.current.showModal()
    requestAnimationFrame(() => ref.current?.querySelector('header button')?.focus({ preventScroll: true }))
    return () => {
      ref.current?.close()
      focused?.focus?.({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        back()
      }}
      aria-label={label}
      class={(wide ? 'wide ' : '') + (visual ? 'visual' : '')}
      onClick={(e) => {
        if (e.target === ref.current) back()
      }}
    >
      <div class="inside">
        <header>
          <button class="round" aria-label={T('Kapat', 'Close')} onClick={back}>
            {S.layers.length > 1 ? <ChevronLeft /> : <X />}
          </button>
          <h2>{label}</h2>
        </header>
        {children}
        {S.toast && (
          <div role="status" class="toast">
            {S.toast}
          </div>
        )}
      </div>
    </dialog>
  )
}
export function Favorite({ t }) {
  let on = liked().includes(t.id)
  return (
    <button
      type="button"
      class={'round fav ' + (on ? 'loved' : '')}
      aria-label={on ? T('Favorilerden çıkar', 'Unsave') : T('Favorilere ekle', 'Save')}
      aria-pressed={on}
      onClick={() => fav(t.id)}
    >
      <Heart fill={on ? 'currentColor' : 'none'} />
    </button>
  )
}
export function Stars({ t }) {
  return rating(t) ? (
    <span class="stars">
      <Star fill="currentColor" />
      {rating(t).toFixed(1)}
    </span>
  ) : (
    <span class="stars">{T('Yeni', 'New')}</span>
  )
}
export function Card({ t }) {
  let s = t.best,
    tag = perks(),
    [Icon, kind] = categories()[t.kind]
  return (
    <article class="tour">
      <button class="cover" onClick={() => select(t)} aria-label={title(t)}>
        <img src={photo(t.images[0], t.demo)} alt="" loading="lazy" />
        <div class="flags">
          {s.left <= 3 && (
            <span class="few">
              {T('Son ' + s.left + ' yer', 'Only ' + s.left + ' left', 'Осталось мест — ' + s.left)}
            </span>
          )}
          {t.demo ? (
            <span>{T('Örnek', 'Demo')}</span>
          ) : t.promo ? (
            <span>
              {t.promo === 'ad'
                ? T('Reklam', 'Ad')
                : t.promo === 'featured'
                  ? T('Öne çıkan', 'Featured')
                  : 'Premium'}
            </span>
          ) : null}
        </div>
        <span class="type">
          <Icon />
          {kind}
        </span>
        {s.left > 3 && (
          <span class="remaining">
            {s.left} {T('yer', 'left')}
          </span>
        )}
      </button>
      <Favorite t={t} />
      {S.page !== 'host' && <ByHost t={t} />}
      <button class="body" onClick={() => select(t)}>
        <div class="between">
          <small>
            <MapPin />
            {t.port}
          </small>
          <Stars t={t} />
        </div>
        <h3>{title(t)}</h3>
        <div class="row thin">
          <span>
            <CalendarDays />
            {when(s.departure)}
          </span>{' '}
          <i />{' '}
          <span>
            <Clock3 />
            {duration(t.minutes)}
          </span>
        </div>
        <div class="features">
          {t.perks.slice(0, 3).map((k) => (
            <span key={k}>{tag[k]}</span>
          ))}
        </div>
        <div class="between price">
          <div>
            <strong>{money(s.price)}</strong> <small>/ {unit(t.kind)}</small>
          </div>
          <span class="link">
            <b>{T('İncele', 'Details')}</b>
            <ArrowRight />
          </span>
        </div>
      </button>
    </article>
  )
}
export function Filter() {
  const [f, set] = useState({ ...S.f }),
    patch = (obj) => set({ ...f, ...obj })
  return (
    <Dialog label={T('Filtreler', 'Filters')}>
      <div class="pad stack">
        <div class="between">
          <h4>{T('Kişi / adet', 'Guests / units')}</h4>
          <Count n={f.qty} change={(qty) => patch({ qty })} />
        </div>
        <div class="two">
          <label>
            {T('Tarih', 'Date')}
            <input type="date" min={day()} value={f.date} onInput={(e) => patch({ date: e.target.value })} />
          </label>
          <label>
            {T('Kalkış saati', 'Start time')}
            <input type="time" value={f.time} onInput={(e) => patch({ time: e.target.value })} />
          </label>
        </div>
        <div class="two">
          <label>
            {T('Bölge', 'Area')}
            <select value={f.port} onChange={(e) => patch({ port: e.target.value })}>
              <option value="">{T('Tüm Antalya', 'All Antalya')}</option>
              {[...new Set([...Object.keys(ports), ...S.list.map((t) => t.port)])].map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <label>
            {T('En yüksek fiyat (₺)', 'Price limit (₺)')}
            <input
              type="number"
              min="0"
              placeholder={T('Sınırsız', 'Unlimited')}
              value={f.max || ''}
              onInput={(e) => patch({ max: Math.max(0, Number(e.target.value)) })}
            />
          </label>
        </div>
        <h4>{T('Özellikler', 'Features')}</h4>
        <Pills items={perks()} selected={f.perks} onChange={(perks) => patch({ perks })} />
        <label class="agree">
          <input type="checkbox" checked={f.rare} onChange={() => patch({ rare: !f.rare })} />
          {T('Son 3 yer veya daha az', '3 or fewer left')}
        </label>
        <label class="agree">
          <input type="checkbox" checked={f.onlyLive} onChange={() => patch({ onlyLive: !f.onlyLive })} />
          {T('Örnekleri gizle', 'Hide demos')}
        </label>
        <div class="between">
          <button class="soft" onClick={() => set(defaults())}>
            {T('Temizle', 'Clear')}
          </button>
          <button
            class="primary"
            onClick={() => {
              update(f)
              back()
            }}
          >
            {T('Uygula', 'Apply')}
            <Check />
          </button>
        </div>
      </div>
    </Dialog>
  )
}
export function SeaMap({ items, point, change }) {
  const box = useRef(),
    map = useRef(),
    last = useRef(''),
    [selected, set] = useState(''),
    [satellite, switchStyle] = useState(false),
    [retry, attempt] = useState(0),
    [loading, setLoading] = useState(true),
    [failed, setFailed] = useState(false)
  const active = items?.find((t) => t.id === selected)
  useEffect(() => {
    const m = L.map(box.current, {
      scrollWheelZoom: false,
      attributionControl: false,
      zoomSnap: 0.25,
    }).setView(point || [36.57, 30.8], point ? 11 : 8)
    map.current = m
    m.setMinZoom(3)
    m.setMaxZoom(20)
    if (change) m.on('click', (e) => change([+e.latlng.lat.toFixed(5), +e.latlng.lng.toFixed(5)]))
    let obs = new ResizeObserver(() => m.invalidateSize())
    obs.observe(box.current)
    return () => {
      obs.disconnect()
      m.remove()
    }
  }, [])
  useEffect(() => {
    const m = map.current
    let live = true,
      success = false
    setFailed(false)
    const style = satellite ? 'satellite-streets-v12' : 'outdoors-v12'
    let tiles
    setLoading(true)
    getPublicStyle(retry > 0)
      .then((token) => {
        if (!live) return
        tiles = L.tileLayer(
          'https://api.mapbox.com/styles/v1/mapbox/' +
            style +
            '/tiles/512/{z}/{x}/{y}@2x?access_token=' +
            encodeURIComponent(token),
          {
            tileSize: 512,
            zoomOffset: -1,
            minZoom: 3,
            maxZoom: 20,
            updateWhenIdle: true,
            keepBuffer: 1,
          },
        )
          .on('tileload', () => {
            success = true
            if (live) {
              setFailed(false)
              setLoading(false)
            }
          })
          .on('tileerror', () => {
            if (live && !success) {
              setFailed(true)
              setLoading(false)
            }
          })
          .addTo(m)
      })
      .catch(() => {
        if (live) {
          setFailed(true)
          setLoading(false)
        }
      })
    return () => {
      live = false
      tiles?.remove()
    }
  }, [satellite, retry])
  const coord = (t) => {
    const p = fresh(t.gps) ? t.gps : t
    return [p.lat, p.lng]
  }
  const groupKey = (t) => coord(t).join(',') + (fresh(t.gps) ? 'live' : '')
  const nearby = active ? items.filter((t) => groupKey(t) === groupKey(active)) : []
  const currentIndex = nearby.indexOf(active)
  const data = JSON.stringify(point || items?.map((t) => [t.id, t.best.price, ...coord(t), !!fresh(t.gps)]))
  useEffect(() => {
    let m = map.current,
      g = L.layerGroup().addTo(m)
    if (point) {
      L.marker(point, {
        icon: L.divIcon({ html: '<span class="dotmarker"></span>', className: '', iconSize: [20, 20] }),
      }).addTo(g)
      m.panTo(point)
    } else {
      const groups = new Map()
      for (const t of items) {
        const key = groupKey(t)
        if (!groups.has(key)) groups.set(key, [])
        groups.get(key).push(t)
      }
      const positions = items.map(coord)
      let ids = items.map((t) => t.id).join()
      if (ids && last.current !== ids) {
        last.current = ids
        m.fitBounds(positions, { padding: [42, 56], maxZoom: 12, animate: false })
      }
      function place() {
        g.clearLayers()
        const used = []
        const size = m.getSize()
        groups.forEach((group) => {
          const t =
            group.find((x) => x.id === selected) ||
            group.reduce((a, b) => (a.best.price <= b.best.price ? a : b))
          const here = coord(t),
            live = fresh(t.gps),
            base = m.latLngToContainerPoint(here)
          if (base.x < 0 || base.y < 0 || base.x > size.x || base.y > size.y) return
          const choices = []
          for (let x = -3; x <= 3; x++)
            for (let y = -5; y <= 5; y++) {
              const test = base.add([x * 72, y * 35])
              if (test.x < 37 || test.x > size.x - 37 || test.y < 19 || test.y > size.y - 22) continue
              if (!used.some((p) => Math.abs(test.x - p.x) < 69 && Math.abs(test.y - p.y) < 32))
                choices.push(test)
            }
          let pick = choices.sort((a, b) => a.distanceTo(base) - b.distanceTo(base))[0] || base
          used.push(pick)
          const dest = m.containerPointToLatLng(pick)
          if (pick.distanceTo(base) > 2) {
            L.polyline([here, dest], { interactive: false, weight: 2, color: '#1559b8', opacity: 0.8 }).addTo(
              g,
            )
            L.circleMarker(here, {
              radius: 4,
              color: '#fff',
              weight: 1,
              fillColor: '#1559b8',
              fillOpacity: 1,
              interactive: false,
            }).addTo(g)
          }
          const html =
            '<span class="pin ' +
            (live ? 'live' : '') +
            (t.id === selected ? ' current' : '') +
            '">' +
            (live ? '● ' : '') +
            money(t.best.price) +
            (group.length > 1 ? '<b>' + group.length + '</b>' : '') +
            '</span>'
          L.marker(dest, {
            title: t.port + ' · ' + title(t),
            icon: L.divIcon({ html, className: 'marker', iconSize: [66, 30], iconAnchor: [33, 15] }),
          })
            .addTo(g)
            .on('click', () => set(t.id))
        })
      }
      place()
      m.on('moveend resize', place)
      return () => {
        m.off('moveend resize', place)
        g.remove()
      }
    }
    return () => g.remove()
  }, [data, selected, S.lang])
  return (
    <section class={'geomap ' + (point ? 'picker' : '')}>
      <div class="mapstage">
        <div ref={box} class="tiles" />
        <button
          type="button"
          class="styleSwap"
          aria-pressed={satellite}
          onClick={() => switchStyle(!satellite)}
        >
          <Layers />
          {satellite ? T('Harita', 'Map') : T('Uydu', 'Satellite', 'Спутник')}
        </button>
        <a
          class="mapbox-wordmark"
          href="https://www.mapbox.com/"
          target="_blank"
          rel="noopener"
          aria-label="Mapbox"
        />
        {loading && (
          <small class="loadingMap" role="status">
            {T('Harita yükleniyor…', 'Loading map…', 'Загрузка карты…')}
          </small>
        )}
        {failed && (
          <button type="button" class="maperr" onClick={() => attempt(retry + 1)}>
            <RotateCw />
            {T('Harita yüklenemedi. İnterneti kontrol et.', 'Map unavailable. Check your connection.')}
          </button>
        )}
        {active && (
          <div class="peek">
            <img src={photo(active.images[0], active.demo)} alt="" />
            <button onClick={() => select(active)}>
              <small>
                {active.demo ? T('Örnek · ', 'Demo · ') : ''}
                {fresh(active.gps) ? T('Canlı konum', 'Live position') : active.port}
              </small>
              <b>
                {title(active)} · {active.company}
              </b>
              <small>
                {when(active.best.departure)} · {money(active.best.price)}
              </small>
            </button>
            {nearby.length > 1 && (
              <button
                type="button"
                class="nextPin"
                aria-label={T('Sıradaki ilan', 'Next listing', 'Далее')}
                onClick={() => set(nearby[(currentIndex + 1) % nearby.length].id)}
              >
                {currentIndex + 1}/{nearby.length}
                <ChevronRight />
              </button>
            )}
            <button type="button" aria-label={T('Kapat', 'Close')} onClick={() => set('')}>
              <X />
            </button>
          </div>
        )}
        {point && (
          <button
            type="button"
            class="round gps"
            aria-label={T('Mevcut konumumu kullan', 'Use my location', 'Моё местоположение')}
            onClick={() =>
              action(async () => {
                let p = await position()
                change([p.lat, p.lng])
              })
            }
          >
            <LocateFixed />
          </button>
        )}
      </div>
      <div class="mapCredit">
        <a href="https://www.mapbox.com/about/maps/" target="_blank" rel="noopener">
          © Mapbox
        </a>
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">
          © OpenStreetMap
        </a>
        {satellite && <span>© Maxar</span>}
        <a href="https://apps.mapbox.com/feedback/" target="_blank" rel="noopener">
          Improve this map
        </a>
      </div>
    </section>
  )
}
