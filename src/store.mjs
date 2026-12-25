import { russian } from './ru.mjs'
import { createClient } from '@supabase/supabase-js'
import { base, key, site } from './config.mjs'
import { day, clock, samples, defaults, match, at } from './core.mjs'
export const api = createClient(base, key, {
  auth: { storageKey: 'dsea-auth-v1', detectSessionInUrl: false },
})
export const get = (key, fallback) => {
  try {
    return JSON.parse(localStorage['sea-' + key]) ?? fallback
  } catch {
    return fallback
  }
}
export const put = (key, value) => {
  try {
    localStorage['sea-' + key] = JSON.stringify(value)
  } catch {}
}
const blank = () => ({
  trips: [],
  saved: [],
  owned: [],
  inbox: [],
  campaigns: [],
  partners: [],
  partner: null,
  sales: [],
  unread: 0,
  admin: false,
})
export const S = {
  lang: get('lang', 'tr'),
  theme: get('theme', 'azure'),
  page: get('city', false) ? 'home' : 'city',
  layers: [],
  f: defaults(),
  user: null,
  mine: blank(),
  online: null,
  busy: false,
  toast: '',
  list: [],
  seed: samples(),
  today: day(),
  selected: '',
  slot: '',
  mapId: '',
  trials: get('trials', []),
  guest: get('saved', []),
  sync: 0,
  shareId: '',
}
export const T = (tr, en, ru) => (S.lang === 'ru' ? (ru ?? russian[en] ?? en) : S.lang === 'en' ? en : tr)
export const title = (t) => T(t.title, t.en || t.title, t.ru || t.title)
export const dateText = (d) =>
  new Date(at(d, '12:00')).toLocaleDateString(T('tr-TR', 'en-GB'), {
    day: 'numeric',
    month: 'short',
    weekday: 'short',
    timeZone: 'Europe/Istanbul',
  })
export const shortDate = (d) => (d === day() ? T('Bugün', 'Today') : dateText(d))
export const when = (stamp) => shortDate(day(stamp)) + ' · ' + clock(stamp)
export const money = (n) => '₺' + Number(n).toLocaleString(T('tr-TR', 'en-US'), { maximumFractionDigits: 2 })
export const duration = (n) =>
  (n >= 60 ? Math.floor(n / 60) + T(' sa', ' hr') : '') + (n % 60 ? ' ' + (n % 60) + T(' dk', ' min') : '')
export const unit = (k) =>
  k === 'hotel' ? T('oda', 'room') : k === 'vip' ? T('araç', 'car') : T('kişi', 'guest')
export const photo = (path, demo) =>
  demo ? 'img/' + path + '.webp' : base + '/storage/v1/object/public/dsea-photos/' + path
export const all = () => [...S.list, ...S.seed]
export const found = () => match(all(), S.f)
export const liked = () => (S.user ? S.mine.saved : S.guest)
export const current = () => all().find((t) => t.id === S.selected)
export const trips = () => [...S.mine.trips, ...S.trials]
export const top = () => S.layers.at(-1) || ''
export let draw = () => {}
let timer,
  refreshTimer,
  request = 0
export function toast(message) {
  S.toast = message
  draw()
  clearTimeout(timer)
  timer = setTimeout(() => {
    S.toast = ''
    draw()
  }, 3500)
}
export const stateText = (s) =>
  ({
    pending: T('Onay bekliyor', 'Awaiting approval'),
    confirmed: T('Onaylandı', 'Confirmed'),
    completed: T('Tamamlandı', 'Completed'),
    cancelled: T('İptal edildi', 'Cancelled'),
    rejected: T('İlan sahibi iptal etti', 'Cancelled by host'),
    trial: T('Deneme', 'Demo'),
  })[s]
export const perks = () => ({
  family: T('Aile dostu', 'Family friendly'),
  meal: T('Öğle yemeği', 'Lunch'),
  drinks: T('İçecek', 'Drinks'),
  foam: T('Köpük partisi', 'Foam party'),
  dive: T('Dalış', 'Diving'),
  swim: T('Yüzme molası', 'Swim stop'),
  gear: T('Ekipman', 'Equipment'),
  guide: T('Rehber', 'Guide'),
  transfer: T('Otel transferi', 'Hotel pickup'),
  insurance: T('Sigorta teklifi', 'Insurance quote'),
})
export const sorts = () => ({
  suggested: T('Önerilen', 'Recommended'),
  low: T('En ucuz', 'Lowest price'),
  high: T('En yüksek puan', 'Top rated'),
  early: T('İlk kalkış', 'Earliest'),
})
export function language(lang) {
  S.lang = lang
  put('lang', S.lang)
  draw()
}
function historyEntry() {
  history.pushState({ sea: true }, '', location.href)
}
export function storefront(id) {
  S.host = id
  page('host')
}
export function page(name, record = true) {
  if (record && name !== S.page) historyEntry()
  S.page = name
  S.intent = ''
  S.layers = []
  S.booking = null
  draw()
  window.scrollTo(0, 0)
}
export function sheet(name) {
  S.layers.push(name)
  historyEntry()
  draw()
}
export function back() {
  if (S.layers.length) S.layers.pop()
  else if (S.page !== 'home' && get('city', false)) {
    S.page = 'home'
    window.scrollTo(0, 0)
  } else return false
  if (top() !== 'auth') S.intent = ''
  draw()
  return true
}
export function select(t, s) {
  S.selected = t.id
  S.booking = null
  S.slot =
    s?.id || t.best?.id || t.slots.find((x) => Date.parse(x.departure) > Date.now() && x.left)?.id || ''
  sheet('detail')
}
export function toggleSample() {
  S.f.onlyLive = !S.f.onlyLive
  draw()
}
export function update(f) {
  Object.assign(S.f, f)
  draw()
}
export function reset() {
  S.f = defaults()
  draw()
}
export function fav(id) {
  const on = !liked().includes(id)
  if (S.user)
    return action(async () => {
      await call('save', { item: id, on })
      S.mine.saved = on ? [...S.mine.saved, id] : S.mine.saved.filter((x) => x !== id)
      refresh()
    })
  S.guest = on ? [...S.guest, id] : S.guest.filter((x) => x !== id)
  put('saved', S.guest)
  draw()
}
export async function call(op, p = {}) {
  let { data, error } = await api.rpc('dsea_action', { op, p })
  if (error) throw error
  return data
}
export function explain(error) {
  if (error.code === 'weak_password')
    return T(
      'Şifre kabul edilmedi. Daha uzun bir şifre ve farklı karakterler dene.',
      'Password rejected. Try a longer password with varied characters.',
      'Пароль отклонён. Попробуйте более длинный пароль с разными символами.',
    )
  const dict = {
    OPEN_REQUESTS: T(
      'Bekleyen veya onaylanmış rezervasyon varken ilan ayrıntıları değiştirilemez.',
      'You cannot edit offers with pending or confirmed bookings.',
      'Нельзя изменить объявление с ожидающими или подтверждёнными бронями.',
    ),
    MESSAGE: T('1–2000 karakter yaz.', 'Enter 1–2000 characters.', 'Введите от 1 до 2000 символов.'),
    'Invalid login credentials': T('E-posta veya şifre hatalı.', 'Incorrect email or password.'),
    'User already registered': T(
      'Bu e-posta kayıtlı. Giriş yapmayı dene.',
      'Email already registered. Try signing in.',
    ),
    'Email not confirmed': T('E-postanı doğrula.', 'Confirm your email.'),
    SCHEDULE: T(
      'Gelecek bir tarih ve geçerli saatler seç. En fazla 120 seans.',
      'Select a future date and valid times. Up to 120 slots.',
    ),
    PRICE: T('Fiyat değişti. Yeni toplamı kontrol et.', 'Price changed. Check the new total.'),
    FULL: T('Yeterli yer kalmadı. Başka saat seç.', 'Not enough seats. Choose another time.'),
    CLOSED: T('Bu seans kapandı.', 'This time slot closed.'),
    DUPLICATE: T('Bu saatte zaten bir rezervasyonun var.', 'Already reserved for this time.'),
    LIMIT: T('Bekleyen talep sınırına ulaştın.', 'Pending request limit reached.'),
    UNAVAILABLE: T('Bu ilan için talep oluşturulamıyor.', 'Booking unavailable.'),
    INVALID: T('İşlem artık geçerli değil.', 'This action is no longer valid.'),
    FORBIDDEN: T('Bu işlem için yetkin yok.', 'Permission denied.'),
    CAPACITY: T(
      'Kapasite dolu koltuk sayısından düşük olamaz.',
      'Capacity cannot be below seats taken.',
      'Вместимость меньше числа занятых мест.',
    ),
    PHOTOS: T('1–5 geçerli fotoğraf yükle.', 'Upload 1–5 photos.', 'Загрузите 1–5 фотографий.'),
    GEO: T('Konum alınamadı. İzinleri kontrol et.', 'Location unavailable. Check permissions.'),
    PHOTO_SIZE: T(
      'Fotoğraf okunamadı. 12 MB altı JPG, PNG veya WebP seç.',
      'Choose a JPG, PNG or WebP up to 12 MB.',
      'Выберите JPG, PNG или WebP до 12 МБ.',
    ),
  }
  return (
    dict[error.message] ||
    {
      23505: T('Bu bilgi veya saat zaten kayıtlı.', 'Already registered.'),
      23514: T('Girilen değerleri kontrol et.', 'Check the submitted values.'),
    }[error.code] ||
    T(
      'İşlem tamamlanamadı. Bağlantını ve bilgilerini kontrol et.',
      'Could not complete request. Check connection and inputs.',
    )
  )
}
export async function action(fn) {
  if (S.busy) return
  S.busy = true
  draw()
  try {
    await fn()
  } catch (e) {
    toast(explain(e))
    refresh()
  } finally {
    S.busy = false
    draw()
  }
}
export async function refresh() {
  const seq = ++request,
    uid = S.user?.id
  if (day() !== S.today) {
    S.today = day()
    S.seed = samples()
    if (S.f.date && S.f.date < S.today) S.f.date = ''
  }
  try {
    const [r, m] = await Promise.all([api.rpc('dsea_catalog'), uid ? call('mine') : null])
    if (seq !== request || uid !== S.user?.id) return
    if (r.error) throw r.error
    S.list = r.data || []
    if (m) S.mine = { ...blank(), ...m, partner: m.partner?.uid ? m.partner : null }
    S.online = true
    S.sync = Date.now()
  } catch {
    if (seq === request) {
      S.online = false
      S.list = S.list.map((t) => ({ ...t, gps: null }))
    }
  }
  draw()
}
export function init(redraw) {
  draw = redraw
  let ref = new URL(location.href).searchParams.get('tur')
  const company =
    new URL(location.href).searchParams.get('ilan-sahibi') ||
    new URL(location.href).searchParams.get('isletme')
  if (ref || company) {
    S.page = 'home'
    put('city', true)
  }
  window.seaBack = back
  window.addEventListener('popstate', () => {
    back()
  })
  const queue = () => {
    if (!refreshTimer)
      refreshTimer = setTimeout(() => {
        refreshTimer = null
        refresh()
      }, 350)
  }
  api.auth.onAuthStateChange((event, session) => {
    const next = session?.user ?? null
    if (next?.id !== S.user?.id) {
      S.mine = blank()
      S.thread = null
      stopLive()
      S.layers = S.user?.id ? [] : S.layers
      if (!next && ['manage', 'support', 'listing'].includes(S.page)) S.page = 'profile'
    }
    S.user = next
    draw()
    queue()
  })
  api.channel('dsea:catalog').on('broadcast', { event: 'refresh' }, queue).subscribe()
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refresh()
  })
  window.addEventListener('online', refresh)
  setInterval(() => {
    if (!document.hidden) refresh()
  }, 20000)
  draw()
  refresh().then(async () => {
    if (company) {
      if (!S.list.length && !company.startsWith('demo-')) await refresh()
      history.replaceState({}, '', location.pathname)
      storefront(company)
    } else if (ref) {
      if (!current() && !S.list.length && !ref.startsWith('example-')) await refresh()
      const t = all().find((t) => t.id === ref)
      history.replaceState({}, '', location.pathname)
      if (t) select(t)
      else toast(T('Bu ilan artık yayında değil.', 'Listing unavailable.'))
    }
  })
}
export function share(t) {
  const url = site + (t.storefront ? '?ilan-sahibi=' : '?tur=') + encodeURIComponent(t.id)
  if (navigator.share) navigator.share({ title: title(t), url }).catch(() => {})
  else
    navigator.clipboard
      ?.writeText(url)
      .then(() => toast(T('Bağlantı kopyalandı.', 'Link copied.')))
      .catch(() => window.prompt(T('Bağlantı', 'Link'), url)) || window.prompt('URL', url)
}
export function position() {
  return new Promise((resolve, reject) => {
    if (window.ReactNativeWebView) {
      window.seaPosition = (pos) => {
        if (pos) resolve(pos)
        else reject(Error('GEO'))
      }
      window.ReactNativeWebView.postMessage('location')
      setTimeout(() => reject(Error('GEO')), 20000)
    } else if (navigator.geolocation)
      navigator.geolocation.getCurrentPosition(
        (x) => resolve({ lat: x.coords.latitude, lng: x.coords.longitude }),
        () => reject(Error('GEO')),
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 },
      )
    else reject(Error('GEO'))
  })
}
let liveTimer = 0
export function stopLive() {
  clearInterval(liveTimer)
  const id = S.shareId
  S.shareId = ''
  if (id && S.user) call('position', { id, on: false }).catch(() => {})
}
export async function live(id) {
  if (id === S.shareId) {
    stopLive()
    draw()
    return
  }
  stopLive()
  S.shareId = id
  const pulse = async () => {
    if (document.hidden || S.shareId !== id) return
    const pos = await position()
    if (S.shareId === id && !document.hidden) await call('position', { id, on: true, ...pos })
  }
  try {
    await pulse()
    liveTimer = setInterval(
      () =>
        pulse().catch(() => {
          stopLive()
          toast(explain(Error('GEO')))
        }),
      45000,
    )
  } catch (e) {
    stopLive()
    throw e
  }
}
export async function upload(file) {
  if (!file || file.size > 12 * 1024 * 1024 || !['image/jpeg', 'image/webp', 'image/png'].includes(file.type))
    throw Error('PHOTO_SIZE')
  let img = await createImageBitmap(file)
  let c = document.createElement('canvas'),
    k = Math.min(1, 1500 / Math.max(img.width, img.height))
  c.width = img.width * k
  c.height = img.height * k
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
  img.close()
  const blob = await new Promise((res) => c.toBlob(res, 'image/jpeg', 0.84))
  const path = S.user.id + '/' + crypto.randomUUID() + '.jpg'
  const { error } = await api.storage.from('dsea-photos').upload(path, blob, { contentType: 'image/jpeg' })
  if (error) throw error
  return path
}
