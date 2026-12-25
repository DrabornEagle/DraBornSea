import { site } from './config.mjs'
import { Report } from './dashboard.jsx'
export { Manage } from './dashboard.jsx'
import { SupportButton, openSupport } from './support.jsx'
import { liked, trips, all, storefront } from './store.mjs'
import { Palette, MessagesSquare, ChevronLeft, ArrowUpRight, Ticket, Sun, Moon, Sunset } from 'lucide-preact'
import { useState } from 'preact/hooks'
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
  explain,
  when,
  perks,
  put,
  draw,
  toast,
  photo,
  live,
  stopLive,
  stateText,
} from './store.mjs'
import { Dialog, languageButton } from './ui.jsx'
import { confirm } from './booking.jsx'
import {
  Store,
  ShieldCheck,
  Trash2,
  ExternalLink,
  Check,
  ChevronRight,
  Plus,
  PencilLine,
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
            minLength={6}
            maxLength="128"
            autoComplete={create ? 'new-password' : 'current-password'}
            placeholder={T('En az 6 karakter', '6 characters minimum')}
            required
          />
        </label>
        <a href={site + 'privacy/'} target="_blank" rel="noopener" class="link">
          <Shield /> {policyLabel()} <ExternalLink />
        </a>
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
  const owner = S.mine.partner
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
        <button class="partnerLink" onClick={() => page('listing')}>
          <span>
            <Store />
          </span>
          <div>
            <b>
              {owner
                ? T('İlan Paneli', 'Listing panel')
                : T('İlan Başvurusu', 'Listing application', 'Заявка организатора')}
            </b>
            <small>
              {owner?.company ||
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
          <b>{T('İlan Sahipleri', 'Hosts')}</b>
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
          <b>{policyLabel()}</b>
          <ChevronRight />
        </button>
        <button class="deleteAccount" onClick={() => sheet('erase')}>
          <Trash2 />
          <b>{deleteLabel()}</b>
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
const policyLabel = () => T('Gizlilik Politikası', 'Privacy Policy', 'Политика конфиденциальности')
const deleteLabel = () => T('Hesabımı sil', 'Delete my account', 'Удалить аккаунт')
const deleteMail =
  'mailto:draborneagle@gmail.com?subject=DraBornSea%20hesap%20silme%20talebi&body=DraBornSea%20hesab%C4%B1m%C4%B1n%20ve%20ili%C5%9Fkili%20ki%C5%9Fisel%20verilerimin%20silinmesini%20istiyorum.%20Bu%20iletiyi%20kay%C4%B1tl%C4%B1%20e-posta%20adresimden%20g%C3%B6nderiyorum.'
export function Privacy() {
  const [ask, setAsk] = useState(false)
  return (
    <Dialog label={policyLabel()}>
      <div class="pad stack privacyBox">
        <h3>DraBornSea · DrabornEagle</h3>
        <p>
          {T(
            'Misafir favorileri ve denemeler cihazında kalır. Hesapla kaydedilen bilgiler Supabase üzerinden eşitlenir. Giriş hizmeti DraBornDubai ile ortaktır.',
            'Guest favourites and demos stay on your device. Supabase syncs account data. Authentication is shared with DraBornDubai.',
            'Избранное гостя и примеры хранятся на устройстве. Данные аккаунта синхронизируются через Supabase. Вход общий с DraBornDubai.',
          )}
        </p>
        <p>
          {T(
            'İlan sahibi adını, telefonunu ve rezervasyon ayrıntılarını alır. İlan görselleri, buluşma noktası, yorumlar ve isteğe bağlı canlı tekne konumu herkese açıktır. Destek mesajlarını yönetici görür.',
            'Your host sees your name, phone and booking details. Photos, meeting points, reviews and optional live boat locations are public. Support messages go to the admin.',
            'Организатор видит имя, телефон и детали брони. Фото, точки встречи, отзывы и включённая геолокация судна общедоступны. Сообщения видит администратор.',
          )}
        </p>
        <p>
          {T(
            'Mapbox, açtığın haritanın bölge ve yakınlaştırma bilgilerini ve IP adresini alabilir. Haritaya bakmak için konum izni gerekmez.',
            'Mapbox may receive the map area, zoom and IP address. No location permission is needed to browse.',
            'Mapbox может получить область карты, масштаб и IP-адрес. Для просмотра разрешение на геолокацию не нужно.',
          )}
        </p>
        <a class="primary" href={site + 'privacy/'} target="_blank" rel="noopener">
          {T('Tam metni aç', 'Read full policy (TR)', 'Полный текст (TR)')} <ExternalLink />
        </a>
        <button class="soft" onClick={() => sheet('erase')}>
          <Trash2 />
          {deleteLabel()}
        </button>
        <SupportButton />
        <a class="link" href="mailto:draborneagle@gmail.com?subject=DraBornSea">
          <Mail />
          draborneagle@gmail.com
        </a>
        <button
          type="button"
          class="subtle"
          onClick={() => {
            if (!ask) return setAsk(true)
            S.trials = []
            S.guest = []
            put('trials', [])
            put('saved', [])
            setAsk(false)
            toast(T('Cihaz kayıtları temizlendi.', 'Device data cleared.', 'Локальные данные удалены.'))
          }}
        >
          {ask
            ? T(
                'Misafir kayıtlarını temizlemeyi onayla',
                'Confirm clearing guest data',
                'Подтвердить удаление локальных данных',
              )
            : T(
                'Cihazdaki denemeleri ve favorileri temizle',
                'Clear local demos and guest favourites',
                'Очистить примеры и избранное гостя',
              )}
        </button>
      </div>
    </Dialog>
  )
}
export function Erase() {
  const [agree, accept] = useState(false),
    [sent, success] = useState(false)
  return (
    <Dialog label={deleteLabel()}>
      <div class="pad stack privacyBox">
        <h3>
          {T(
            'Hesap ve veri silme talebi',
            'Account and data deletion request',
            'Запрос на удаление данных и аккаунта',
          )}
        </h3>
        <p>
          {T(
            'Yönetici hesap sahipliğini doğruladıktan sonra hesabını, favorilerini, mesajlarını, rezervasyonlarını, yorumlarını ve varsa ilan bilgilerini ve fotoğraflarını kalıcı olarak siler. Yasal nedenle saklanması gereken kayıtlar bu süre boyunca korunabilir.',
            'After verification the admin permanently removes your account, favourites, messages, bookings, reviews, listings and photos. Records subject to a legal obligation may be kept as required.',
            'После проверки администратор навсегда удалит аккаунт, избранное, сообщения, бронирования, отзывы, объявления и фото. Обязательные по закону записи могут храниться в установленный срок.',
          )}
        </p>
        <p>
          {T(
            'Talep DraBornSea içindir. DraBornDubai ile ortak kullandığın girişin kapsamını silme öncesi doğrularız. Şifreni paylaşma.',
            'This request covers DraBornSea. We verify the scope of your shared DraBornDubai sign-in before removal. Do not send your password.',
            'Запрос касается DraBornSea. Перед удалением уточним, затрагивает ли оно общий вход с DraBornDubai. Не сообщайте пароль.',
          )}
        </p>
        {S.user &&
          !S.mine.admin &&
          (sent ? (
            <p class="notice" role="status">
              {T(
                'Talebin yöneticiye iletildi. Yanıtı Destek merkezinden takip edebilirsin.',
                'Request sent. Check Support for updates.',
                'Запрос отправлен. Ответ появится в поддержке.',
              )}
            </p>
          ) : (
            <form
              class="stack"
              onSubmit={(e) => {
                e.preventDefault()
                if (!agree || S.busy) return
                action(async () => {
                  await call('send', {
                    body: 'DraBornSea hesabımın ve ilişkili kişisel verilerimin kalıcı olarak silinmesini talep ediyorum.',
                  })
                  success(true)
                  await refresh()
                })
              }}
            >
              <label class="agree">
                <input type="checkbox" required checked={agree} onChange={(e) => accept(e.target.checked)} />
                {T(
                  'DraBornSea hesabımın ve verilerimin kalıcı olarak silinmesini istiyorum.',
                  'I request permanent deletion of my DraBornSea account and data.',
                  'Прошу навсегда удалить мой аккаунт DraBornSea и данные.',
                )}
              </label>
              <button class="primary deleteRequest" disabled={S.busy || !agree}>
                {T('Silme talebini yöneticiye gönder', 'Send deletion request', 'Отправить запрос')}
              </button>
            </form>
          ))}
        <p>
          {T(
            'E-postayla başvurmak için kayıtlı adresinden “DraBornSea hesap silme talebi” konusuyla yaz.',
            'To request by email, send “DraBornSea account deletion” from your registered address.',
            'Для запроса по электронной почте напишите с адреса аккаунта с темой «Удаление аккаунта DraBornSea».',
          )}
        </p>
        <a class="soft" href={deleteMail}>
          <Mail />
          draborneagle@gmail.com
        </a>
        <a class="link" href={site + 'account-deletion/'} target="_blank" rel="noopener">
          {T('Silme adımlarını oku', 'Read deletion steps (TR)', 'Инструкции (TR)')}
          <ExternalLink />
        </a>
      </div>
    </Dialog>
  )
}
export function ListingPanel() {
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
            ? T('İlan Başvurusu', 'Listing application', 'Заявка организатора')
            : T('İlan Paneli', 'Listing panel')}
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
          <h3>{T('İlan sahibi ol', 'Become a host', 'Регистрация компании')}</h3>
          <p>
            {T(
              'Yönetici onayından sonra ilan ve seans ekleyebilirsin. İlan sahibinin adı veya marka, bölge ve tanıtım herkese, telefonun ise rezervasyon yapan müşterilere gösterilir.',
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
                {T('İlan sahibinin adı veya marka', 'Host name or brand', 'Название компании')}
                <input name="company" minLength="2" maxLength="80" required />
              </label>
              <label>
                {T('İletişim telefonu', 'Contact phone', 'Телефон компании')}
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
                {T('İlan sahibi hakkında', 'About the host', 'Описание компании')}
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
                'İlan yetkin pasif. Destekle iletişime geç.',
                'Your posting access is suspended. Contact support.',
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
                set('tours')
                S.modify = null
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
              {T('İlan sayfam', 'Public profile', 'Страница компании')} <ArrowUpRight />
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
                        if (inbox.some((b) => b.tour === t.id && ['pending', 'confirmed'].includes(b.state)))
                          return toast(explain(Error('OPEN_REQUESTS')))
                        S.modify = t
                        S.edit = null
                        sheet('create')
                      }}
                    >
                      <PencilLine />
                      {T('İlanı düzenle', 'Edit listing', 'Редактировать')}
                    </button>
                    <button
                      class="soft"
                      onClick={() => {
                        S.modify = null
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
export { Create } from './composer.jsx'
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
