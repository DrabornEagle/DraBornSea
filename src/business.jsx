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
      const next = S.layers.at(-2)
      back()
      if (next === 'detail' && S.booking) sheet('checkout')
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
  const links = [
    [MapPin, T('Şehir değiştir', 'Switch city'), () => page('city'), 'Antalya'],
    [Heart, T('Favoriler', 'Saved'), () => page('saved')],
    [CalendarDays, T('Seyahatlerim', 'My trips'), () => page('trips')],
    [Store, T('İşletme paneli', 'Operator centre'), () => (S.user ? page('business') : sheet('auth'))],
    ...(S.mine.admin ? [[ShieldCheck, 'Yönetim paneli', () => page('manage')]] : []),
    [Shield, T('Gizlilik ve yardım', 'Privacy & support'), () => sheet('privacy')],
  ]
  return (
    <div class="narrow stack">
      <div class="between">
        <h1>{T('Profilim', 'My profile')}</h1>
        {languageButton()}
      </div>
      <div class="profilehead">
        <div class="round">
          <UserRound />
        </div>
        <div>
          <h3>{S.user?.email || T('Misafir', 'Guest')}</h3>
          <p>
            {S.user
              ? T('DraBornSea hesabı', 'DraBornSea account')
              : T('Planlarını cihazlar arasında eşitle.', 'Sync trips across devices.')}
          </p>
        </div>
        {!S.user && (
          <button class="primary" onClick={() => sheet('auth')}>
            {T('Giriş yap', 'Sign in')}
          </button>
        )}
      </div>
      <div class="menu">
        {links.map(([Icon, label, cb, extra]) => (
          <button key={label} onClick={cb}>
            <Icon />
            <b>{label}</b>
            <small>{extra}</small>
            <ChevronRight />
          </button>
        ))}
      </div>
      {S.user && (
        <button
          class="soft"
          onClick={() =>
            action(async () => {
              stopLive()
              await api.auth.signOut({ scope: 'local' })
              page('home')
            })
          }
        >
          <LogOut />
          {T('Çıkış yap', 'Sign out')}
        </button>
      )}
      <small>DraBornSea · v0.1 · Android & Web</small>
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
  const sum = (records, field) => records.reduce((n, x) => n + Number(x[field]), 0)
  const earned = inbox.filter((x) => x.state === 'completed')
  if (!S.user) return <Profile />
  return (
    <div class="stack workspace">
      <h1>{T('İşletme paneli', 'Operator centre')}</h1>
      {!o ? (
        <form
          class="panel stack narrow"
          onSubmit={(e) => {
            let v = data(e)
            action(() => change('apply', v))
          }}
        >
          <h3>İşletmeni kaydet</h3>
          <p>
            Başvurun yönetici tarafından değerlendirilir. Onaydan sonra ilan ve seans oluşturabilirsin.
            İşletme telefonun rezervasyon yapan müşterilere gösterilir.
          </p>
          <label>
            İşletme adı
            <input name="company" minLength="2" maxLength="80" required />
          </label>
          <label>
            İşletme telefonu
            <input
              pattern="[+0-9 \(\)\-]{8,24}"
              type="tel"
              name="phone"
              minLength="8"
              maxLength="24"
              required
            />
          </label>
          <button class="primary" disabled={S.busy}>
            Başvuruyu gönder <ArrowRight />
          </button>
        </form>
      ) : o.status !== 'active' ? (
        <p class="notice">
          {o.company} ·{' '}
          {o.status === 'pending' ? 'Başvurun inceleniyor.' : 'Hesabın pasif. Destekle iletişime geç.'}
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
              İlan ekle
            </button>
          </div>
          <div class="metrics">
            {[
              ['Onay bekleyen', inbox.filter((x) => x.state === 'pending').length],
              ['Tamamlanan satış', money(sum(earned, 'total'))],
              ['Komisyon · %' + o.rate, money(sum(earned, 'commission'))],
              ['İşletme payı', money(sum(earned, 'total') - sum(earned, 'commission'))],
            ].map(([l, v]) => (
              <div>
                <small>{l}</small>
                <h2>{v}</h2>
              </div>
            ))}
          </div>
          <div class="pills">
            <button class={tab === 'sales' ? 'on' : ''} onClick={() => set('sales')}>
              Rezervasyonlar ({inbox.length})
            </button>
            <button class={tab === 'tours' ? 'on' : ''} onClick={() => set('tours')}>
              İlanlarım ({owned.length})
            </button>
          </div>
          {tab === 'sales' ? (
            <div class="ticketgrid">
              {!inbox.length && <p>Henüz rezervasyon yok.</p>}
              {inbox.map((b) => (
                <div key={b.id} class="ticket stack">
                  <div class="between">
                    <strong>#{b.id.slice(0, 8).toUpperCase()}</strong>
                    <span class={'status ' + b.state}>{stateText(b.state)}</span>
                  </div>
                  <h3>
                    {b.title} · {b.quantity} adet
                  </h3>
                  <b>{when(b.departure)}</b>
                  <a href={'tel:' + b.phone} class="link">
                    <Phone />
                    {b.name} · {b.phone}
                  </a>
                  {b.pickup && <p>Transfer · {b.pickup}</p>}
                  {b.insurance && <p>Sigorta teklifi istiyor</p>}
                  <p>{b.note}</p>
                  <div class="between">
                    <b>{money(b.total)}</b>
                    <small>Komisyon {money(b.commission)}</small>
                  </div>
                  <div class="row wrap">
                    {b.state === 'pending' && Date.parse(b.departure) > Date.now() && (
                      <button class="primary" onClick={() => confirm(b, 'confirmed')}>
                        Onayla
                      </button>
                    )}
                    {b.state === 'confirmed' &&
                      Date.parse(b.departure) + (owned.find((t) => t.id === b.tour)?.minutes || 0) * 60000 <=
                        Date.now() && (
                        <button class="primary" onClick={() => confirm(b, 'completed')}>
                          Tamamla
                        </button>
                      )}
                    {['confirmed', 'pending'].includes(b.state) && (
                      <button class="soft" onClick={() => confirm(b, 'rejected')}>
                        İptal et
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              {!owned.length && <p>İlk ilanını ekleyerek başla.</p>}
              {owned.map((t) => (
                <section class="panel stack" key={t.id}>
                  <div class="compact">
                    <img src={photo(t.images[0])} />
                    <div>
                      <h3>{t.title}</h3>
                      <p>
                        {t.port} · {t.published ? 'Yayında' : 'Gizli'}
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
                      Seans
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
                      {t.published ? 'Gizle' : 'Yayımla'}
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
                        {S.shareId === t.id || t.gps ? 'Konumu durdur' : 'Canlı konum'}
                      </button>
                    )}
                  </div>
                  <details>
                    <summary>Seanslar · {t.slots.length}</summary>
                    {t.slots.map((s) => (
                      <div class="between slotline" key={s.id}>
                        <div>
                          <b>{when(s.departure)}</b>
                          <p>
                            {money(s.price)} · {s.taken}/{s.capacity} dolu · {s.opened ? 'Açık' : 'Kapalı'}
                          </p>
                        </div>
                        <button
                          class="link"
                          onClick={() => {
                            S.editSlot = s
                            sheet('slot')
                          }}
                        >
                          Düzenle <ChevronRight />
                        </button>
                      </div>
                    ))}
                  </details>
                </section>
              ))}
            </>
          )}
          <a class="link" href="mailto:support@draborneagle.com?subject=DraBornSea%20Premium">
            Premium listeleme, reklam ve öne çıkarma talebi <ArrowRight />
          </a>
        </>
      )}
    </div>
  )
}
export function GPS() {
  return (
    <Dialog label="Canlı konum">
      <div class="pad stack">
        <p>
          Bu telefonun konumu herkesin haritasında tekne konumu olarak görünecek. Yalnızca teknedeyken başlat.
          Uygulama açıkken 45 saniyede bir güncellenir. Güncelleme kesilirse en geç 150 saniye sonra konum
          gizlenir.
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
          Konumumu paylaş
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
    <Dialog label={editing ? 'Seans ekle' : 'Yeni ilan'}>
      <form onSubmit={submit} class="pad stack">
        {editing ? (
          <h3>{editing.title}</h3>
        ) : (
          <>
            <label>
              Kategori
              <select value={kind} onChange={(e) => choose(e.target.value)}>
                {Object.entries(categories())
                  .slice(1)
                  .map(([k, v]) => (
                    <option value={k}>{v[1]}</option>
                  ))}
              </select>
            </label>
            <label>
              İlan başlığı
              <input
                name="title"
                required
                minLength="3"
                maxLength="90"
                placeholder="Örn. Suluada tekne turu"
              />
            </label>
            <label>
              Kalkış / buluşma bölgesi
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
            <p>Buluşma noktasını haritaya dokunarak işaretle.</p>
            <SeaMap point={point} change={setPoint} />
            <div class="two">
              {['Enlem', 'Boylam'].map((l, i) => (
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
              Buluşma konumunu doğruladım.
            </label>
            <label>
              Rota / hizmet içeriği
              <input
                name="route"
                required
                minLength="2"
                maxLength="300"
                placeholder="Suluada, Fener Koyu, Adrasan"
              />
            </label>
            <label>
              Ayrıntılar
              <textarea
                name="info"
                maxLength="2400"
                required
                placeholder="Program, koşullar ve yanınızda getirmeniz gerekenler"
              />
            </label>
            <div class="two">
              <label>
                Süre (dakika)
                <input type="number" name="minutes" min="10" max="10080" required />
              </label>
              <label>
                Diller
                <input name="lang" defaultValue="TR" maxLength="55" required />
              </label>
            </div>
            <h4>Özellikler</h4>
            <Pills items={perks()} selected={features} onChange={set} />
            {features.includes('transfer') && (
              <label>
                Birim başına otel transferi (₺)
                <input type="number" name="transfer" min="0" max="200000" defaultValue="0" required />
              </label>
            )}
            <label>
              <ImagePlus />
              Fotoğraflar · 1–5 adet
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                name="images"
                required
                onChange={(e) => setImages(Array.from(e.target.files).map((f) => f.name))}
              />
            </label>
            <small>{images.join(', ') || 'JPG, PNG veya WebP · en fazla 12 MB / dosya'}</small>
          </>
        )}
        <div class="two">
          <label>
            İlk tarih
            <input type="date" name="from" min={day()} defaultValue={advance(day(), 1)} required />
          </label>
          <label>
            Gün sayısı
            <input name="days" type="number" min="1" max="120" defaultValue="1" required />
          </label>
        </div>
        <label>
          Başlama saatleri · Türkiye saati
          <input name="times" defaultValue="09:00" placeholder="09:00, 14:00" required />
        </label>
        <small>Virgülle birden çok saat girebilirsin. En fazla 120 seans. Geçmiş saatler atlanır.</small>
        <div class="two">
          <label>
            {(editing?.kind || kind) === 'hotel'
              ? 'Oda / gece'
              : (editing?.kind || kind) === 'vip'
                ? 'Araç'
                : 'Kişi'}{' '}
            fiyatı (₺)
            <input name="price" type="number" required min="1" max="2000000" />
          </label>
          <label>
            Kapasite / seans
            <input name="capacity" type="number" required min="1" max="1000" />
          </label>
        </div>
        <button class="primary" disabled={S.busy}>
          {S.busy ? 'Kaydediliyor…' : editing ? 'Seansları ekle' : 'Yayımla'}
        </button>
      </form>
    </Dialog>
  )
}
export function Slot() {
  let s = S.editSlot
  return (
    <Dialog label="Seansı düzenle">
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
        <p>{s.taken} yer ayrılmış. Değişiklikler mevcut taleplerin tutarını etkilemez.</p>
        <label>
          Fiyat (₺)
          <input name="price" type="number" required min="1" max="2000000" defaultValue={s.price} />
        </label>
        <label>
          Kapasite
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
          Yeni taleplere açık
        </label>
        <button class="primary" disabled={S.busy}>
          Güncelle
        </button>
      </form>
    </Dialog>
  )
}
export function Manage() {
  if (!S.mine.admin) return <Profile />
  return (
    <div class="workspace stack">
      <h1>Yönetim paneli</h1>
      <h2>İşletmeler</h2>
      {!S.mine.partners.length && <p>Henüz başvuru yok.</p>}
      {S.mine.partners.map((o) => (
        <form
          key={o.uid + o.status + o.rate}
          class="panel stack"
          onSubmit={(e) => {
            const v = data(e)
            action(() => change('approve', { id: o.uid, ...v }))
          }}
        >
          <h3>{o.company}</h3>
          <a class="link" href={'tel:' + o.phone}>
            <Phone />
            {o.phone}
          </a>
          <div class="two">
            <label>
              Durum
              <select name="status">
                {Object.entries({ pending: 'İncelemede', active: 'Onaylı', blocked: 'Pasif' }).map(
                  ([key, label]) => (
                    <option key={key} selected={o.status === key} value={key}>
                      {label}
                    </option>
                  ),
                )}
              </select>
            </label>
            <label>
              Komisyon (%)
              <input name="rate" type="number" step=".01" min="5" max="10" defaultValue={o.rate} required />
            </label>
          </div>
          <button class="soft" disabled={S.busy}>
            Güncelle
          </button>
        </form>
      ))}
      <h2>Tanıtım alanları</h2>
      <p>Yalnızca anlaşması yapılan işletmeler için etkinleştir. Ücret otomatik tahsil edilmez.</p>
      {S.mine.campaigns.map((t) => (
        <form
          class="panel stack"
          key={t.id + t.promo + t.until}
          onSubmit={(e) => {
            const v = data(e)
            action(() => change('promote', { ...v, id: t.id }))
          }}
        >
          <b>
            {t.company} · {t.title}
          </b>
          {t.promo && <small>Bitiş {when(t.until)}</small>}
          <div class="two">
            <label>
              Tür
              <select name="promo">
                {Object.entries({ '': 'Yok', premium: 'Premium', featured: 'Öne çıkar', ad: 'Reklam' }).map(
                  ([key, label]) => (
                    <option key={key} selected={t.promo === key} value={key}>
                      {label}
                    </option>
                  ),
                )}
              </select>
            </label>
            <label>
              Gün
              <input type="number" name="days" min="1" max="365" defaultValue="7" required />
            </label>
          </div>
          <button class="soft" disabled={S.busy}>
            Uygula
          </button>
        </form>
      ))}
    </div>
  )
}
