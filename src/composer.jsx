import { useState, useEffect, useRef } from 'preact/hooks'
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ImagePlus,
  MapPin,
  Eye,
  Star,
  X,
  Clock3,
  Layers,
  CalendarDays,
  MapPinned,
  Camera,
} from 'lucide-preact'
import {
  S,
  T,
  action,
  back,
  refresh,
  call,
  money,
  when,
  perks,
  toast,
  upload,
  photo,
  unit,
  duration,
  explain,
} from './store.mjs'
import { ports, day, advance, schedule } from './core.mjs'
import { Dialog, SeaMap, Pills, categories } from './ui.jsx'

function pick(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 12 * 1024 * 1024)
    throw Error('PHOTO_SIZE')
  return { file, url: URL.createObjectURL(file) }
}
export const specifications = () => ({
  included: T('Fiyata dahil olanlar', 'Included in the price', 'Включено в цену'),
  excluded: T('Ek ücretler ve hariç tutulanlar', 'Extra costs and exclusions', 'Доплаты и исключения'),
  requirements: T('Katılım ve iptal koşulları', 'Requirements and cancellation', 'Условия участия и отмены'),
})
export function Create() {
  const original = S.modify,
    extra = S.edit
  const [v, update] = useState(() => ({
    title: '',
    port: '',
    minutes: '',
    route: '',
    info: '',
    lang: 'TR',
    perks: [],
    transfer: 0,
    meeting: '',
    included: '',
    excluded: '',
    requirements: '',
    from: advance(day(), 1),
    days: 1,
    times: '09:00',
    price: '',
    capacity: '',
    ...(original || {}),
    kind: original?.kind || extra?.kind || 'boat',
  }))
  const [pictures, setPictures] = useState(
    () => original?.images.map((path) => ({ path, url: photo(path) })) || [],
  )
  const [point, move] = useState(() => (original ? [original.lat, original.lng] : ports.Kaleiçi))
  const [checked, verify] = useState(!!original)
  const [index, setIndex] = useState(0),
    [issue, error] = useState(''),
    [loading, progress] = useState('')
  const urls = useRef(new Set()),
    form = useRef()
  useEffect(() => () => urls.current.forEach((url) => URL.revokeObjectURL(url)), [])
  const steps = [
    ...(!extra
      ? [
          ['about', Layers, T('İlan bilgileri', 'Listing details', 'Объявление')],
          ['place', MapPinned, T('Rota ve konum', 'Route and location', 'Маршрут и место')],
          ['media', Camera, T('Fotoğraflar ve hizmetler', 'Gallery and services', 'Фото и услуги')],
        ]
      : []),
    ...(!original
      ? [['times', CalendarDays, T('Fiyat ve seanslar', 'Price and schedule', 'Цена и расписание')]]
      : []),
    ['review', Eye, T('Önizleme', 'Preview', 'Просмотр')],
  ]
  const step = steps[index][0]
  const patch = (p) => {
    update((old) => ({ ...old, ...p }))
    error('')
  }
  const field = (name) => ({ name, value: v[name], onInput: (e) => patch({ [name]: e.target.value }) })
  const setPoint = (p) => {
    verify(false)
    move(p)
  }
  const setPage = (i) => {
    error('')
    setIndex(i)
    form.current?.closest('dialog').scrollTo(0, 0)
  }
  const getSlots = () => schedule(v.from, v.times, +v.days, +v.price, +v.capacity)
  let slots = []
  if (!original)
    try {
      slots = getSlots()
    } catch {}
  const intro = extra
    ? T('Seans ekle', 'Add slots', 'Добавить сеансы')
    : original
      ? T('İlanı düzenle', 'Edit listing', 'Редактирование')
      : T('Yeni ilan', 'New listing', 'Новое предложение')
  const selectImages = (e) => {
    const files = Array.from(e.target.files || [])
    e.target.value = ''
    if (files.length + pictures.length > 5) return error(explain(Error('PHOTOS')))
    try {
      const chosen = files.map((file) => {
        const p = pick(file)
        urls.current.add(p.url)
        return p
      })
      setPictures([...pictures, ...chosen])
      error('')
    } catch (err) {
      error(explain(err))
    }
  }
  function submit(e) {
    e.preventDefault()
    if (S.busy) return
    if (step !== 'review') {
      if (step === 'about' && (v.title.trim().length < 3 || !v.info.trim() || !v.lang.trim()))
        return error(
          T(
            'Başlık, program ve dil bilgilerini kontrol et.',
            'Check title, description and languages.',
            'Проверьте название, описание и языки.',
          ),
        )
      if (
        step === 'place' &&
        (v.port.trim().length < 2 || v.route.trim().length < 2 || !v.meeting.trim() || !checked)
      )
        return error(
          T(
            'Buluşma bilgilerini ve işareti kontrol et.',
            'Check the meeting details and pin.',
            'Проверьте место встречи.',
          ),
        )
      if (step === 'media' && !pictures.length) return error(explain(Error('PHOTOS')))
      if (step === 'times' && !slots.length) return error(explain(Error('SCHEDULE')))
      return setPage(index + 1)
    }
    action(async () => {
      try {
        if (extra) await call('add_slots', { id: extra.id, slots: getSlots() })
        else {
          const paths = []
          for (const p of pictures) {
            progress(T('Fotoğraf', 'Photo', 'Фото') + ' ' + (paths.length + 1) + ' / ' + pictures.length)
            if (!p.path) p.path = await upload(p.file)
            paths.push(p.path)
          }
          progress('')
          const payload = Object.fromEntries(
            [
              'title',
              'kind',
              'port',
              'route',
              'minutes',
              'lang',
              'info',
              'meeting',
              'included',
              'excluded',
              'requirements',
              'perks',
            ].map((k) => [k, typeof v[k] === 'string' ? v[k].trim() : v[k]]),
          )
          await call(original ? 'edit_listing' : 'create', {
            ...payload,
            images: paths,
            lat: point[0],
            lng: point[1],
            transfer: v.perks.includes('transfer') ? +v.transfer : 0,
            ...(original ? { id: original.id } : { slots: getSlots() }),
          })
        }
        await refresh()
        if (form.current?.isConnected) back()
        toast(T('Kaydedildi.', 'Saved.'))
      } finally {
        progress('')
      }
    })
  }
  return (
    <Dialog label={intro}>
      <form class="composer stack pad" ref={form} onSubmit={submit}>
        <div class="stage">
          <div class="between">
            <h3>{steps[index][2]}</h3>
            <b>
              {index + 1} / {steps.length}
            </b>
          </div>
          <div class="stageTrack">
            {steps.map(([id, Icon, name], i) => (
              <button
                key={id}
                aria-label={name}
                title={name}
                type="button"
                disabled={i >= index || S.busy}
                class={i <= index ? 'stageComplete' : ''}
                onClick={() => setPage(i)}
              >
                {i < index ? <Check /> : <Icon />}
              </button>
            ))}
          </div>
        </div>
        {extra && <h3>{extra.title}</h3>}
        {step === 'about' && (
          <div class="stack chapter" key={step}>
            <label>
              {T('Kategori', 'Category', 'Категория')}
              <select {...field('kind')} disabled={!!original}>
                {Object.entries(categories())
                  .slice(1)
                  .map(([id, [, text]]) => (
                    <option key={id} value={id}>
                      {text}
                    </option>
                  ))}
              </select>
            </label>
            <label>
              {T('İlan başlığı', 'Listing title', 'Заголовок')}
              <input
                {...field('title')}
                required
                minLength="3"
                maxLength="90"
                placeholder={T(
                  'Örn. Adrasan’dan Suluada’ya',
                  'E.g. Adrasan to Suluada',
                  'Например, из Адрасана на Сулуаду',
                )}
              />
            </label>
            <label>
              {T('Program ve açıklama', 'Programme and description', 'Программа и описание')}
              <textarea
                {...field('info')}
                required
                rows="4"
                maxLength="2400"
                placeholder={T(
                  'Misafirlerini neler bekliyor? Molalar, saatler ve deneyimin öne çıkan yanları…',
                  'Describe the itinerary, stops and highlights…',
                  'Опишите расписание, остановки и особенности…',
                )}
              />
            </label>
            <div class="two">
              <label>
                {T('Süre (dakika)', 'Duration (minutes)', 'Время (минуты)')}
                <input type="number" {...field('minutes')} min="10" max="10080" placeholder="360" required />
              </label>
              <label>
                {T('Diller', 'Languages', 'Языки')}
                <input {...field('lang')} maxLength="55" required placeholder="TR, EN, RU" />
              </label>
            </div>
            <label>
              {specifications().requirements}
              <textarea
                {...field('requirements')}
                maxLength="800"
                rows="3"
                placeholder={T(
                  'Yaş sınırı, gerekli belgeler, iptal süresi…',
                  'Age limits, documents, cancellation window…',
                  'Возраст, документы, срок отмены…',
                )}
              />
            </label>
          </div>
        )}
        {step === 'place' && (
          <div class="stack chapter" key={step}>
            <label>
              {T('Kalkış noktası', 'Departure point', 'Место отправления')}
              <input
                list="ports"
                required
                minLength="2"
                maxLength="80"
                name="port"
                value={v.port}
                placeholder="Adrasan"
                onInput={(e) => {
                  const p = e.target.value
                  patch({ port: p })
                  verify(false)
                  if (Object.hasOwn(ports, p)) setPoint(ports[p])
                }}
              />
              <datalist id="ports">
                {Object.keys(ports).map((x) => (
                  <option value={x} />
                ))}
              </datalist>
            </label>
            <label>
              {T('Rota ve duraklar', 'Route and stops', 'Маршрут и остановки')}
              <input
                {...field('route')}
                required
                minLength="2"
                maxLength="300"
                placeholder="Suluada, Fener Koyu, Adrasan"
              />
            </label>
            <label>
              {T('Buluşma tarifi', 'Meeting instructions', 'Как найти место встречи')}
              <textarea
                {...field('meeting')}
                required
                maxLength="360"
                placeholder={T(
                  'İskele numarası, buluşma saati, ayırt edici işaret…',
                  'Pier number, arrival time, landmark…',
                  'Причал, время встречи, ориентир…',
                )}
              />
            </label>
            <small>
              {T(
                'Haritada buluşma noktasına dokun. Kaydettiğin nokta herkese görünür.',
                'Tap the meeting point. The saved pin is public.',
                'Укажите место встречи. Метка будет видна всем.',
              )}
            </small>
            <SeaMap point={point} change={setPoint} />
            <div class="two">
              {[T('Enlem', 'Latitude', 'Широта'), T('Boylam', 'Longitude', 'Долгота')].map((name, i) => (
                <label>
                  {name}
                  <input
                    type="number"
                    step="any"
                    min={i ? 29 : 35.9}
                    max={i ? 32.8 : 37.7}
                    value={point[i]}
                    required
                    onChange={(e) => {
                      if (e.target.checkValidity())
                        setPoint(point.map((p, j) => (i === j ? +e.target.value : p)))
                      else e.target.reportValidity()
                    }}
                  />
                </label>
              ))}
            </div>
            <label class="agree">
              <input type="checkbox" checked={checked} onChange={(e) => verify(e.target.checked)} required />
              {T(
                'Buluşma konumunu doğruladım.',
                'I verified the meeting point.',
                'Место встречи подтверждено.',
              )}
            </label>
          </div>
        )}
        {step === 'media' && (
          <div class="stack chapter" key={step}>
            <label class="addMedia">
              <ImagePlus />
              {T('Fotoğraf ekle', 'Add photos', 'Добавить фото')} · {pictures.length}/5
              <small>JPG · PNG · WebP · 12 MB</small>
              <input
                type="file"
                multiple
                name="images"
                accept="image/jpeg,image/png,image/webp"
                onChange={selectImages}
              />
            </label>
            {pictures.length > 0 && (
              <div class="galleryEdit">
                {pictures.map((p, i) => (
                  <div key={p.url}>
                    <img src={p.url} alt="" />
                    <button
                      class="removePhoto"
                      type="button"
                      aria-label={T('Kaldır', 'Remove', 'Убрать')}
                      onClick={() => {
                        if (p.file) {
                          URL.revokeObjectURL(p.url)
                          urls.current.delete(p.url)
                        }
                        setPictures(pictures.filter((x) => x !== p))
                      }}
                    >
                      <X />
                    </button>
                    <button
                      class="setCover"
                      type="button"
                      aria-pressed={i === 0}
                      onClick={() => setPictures([p, ...pictures.filter((x) => p !== x)])}
                    >
                      <Star />
                      {i === 0 ? T('Kapak', 'Cover', 'Обложка') : T('Kapak yap', 'Use cover', 'На обложку')}
                    </button>
                  </div>
                ))}
              </div>
            )}
            <small>
              {T(
                'İlanda kullanma hakkın olan fotoğrafları seç. Yüklediğin görseller herkese açık olur.',
                'Use images you have rights to publish. Uploaded photos are public.',
                'Загружайте только разрешённые для публикации фото. Они будут видны всем.',
              )}
            </small>
            <h4>{T('Özellikler', 'Features')}</h4>
            <Pills items={perks()} selected={v.perks} onChange={(perks) => patch({ perks })} />
            {v.perks.includes('transfer') && (
              <label>
                {T('Birim başına otel transferi (₺)', 'Hotel pickup per unit (₺)', 'Трансфер за единицу (₺)')}
                <input type="number" {...field('transfer')} min="0" max="200000" required />
              </label>
            )}
            {['included', 'excluded'].map((key) => (
              <label>
                {specifications()[key]}
                <textarea {...field(key)} maxLength="600" rows="2" />
              </label>
            ))}
          </div>
        )}
        {step === 'times' && (
          <div class="stack chapter" key={step}>
            <div class="two">
              <label>
                {T('İlk tarih', 'Start date', 'Первая дата')}
                <input type="date" {...field('from')} min={day()} max={advance(day(), 730)} required />
              </label>
              <label>
                {T('Gün sayısı', 'Number of days', 'Число дней')}
                <input type="number" {...field('days')} min="1" max="120" required />
              </label>
            </div>
            <label>
              {T('Başlama saatleri · Türkiye saati', 'Start times in Türkiye', 'Начало по времени Турции')}
              <input {...field('times')} required placeholder="09:00, 14:00" />
            </label>
            <small>
              {T(
                'Saatleri virgülle ayır. En fazla 120 seans. Geçmiş saatler atlanır.',
                'Separate times with commas. Up to 120 slots. Past times are skipped.',
                'Укажите время через запятую. До 120 сеансов. Прошедшие сеансы пропускаются.',
              )}
            </small>
            <div class="two">
              <label>
                {T('Fiyat', 'Price', 'Цена')} (₺ / {unit(v.kind)})
                <input type="number" {...field('price')} required min="1" max="2000000" />
              </label>
              <label>
                {T('Kapasite / seans', 'Capacity per slot', 'Мест за сеанс')}
                <input type="number" {...field('capacity')} required min="1" max="1000" />
              </label>
            </div>
            {slots.length > 0 && (
              <div class="slotSummary">
                <CalendarDays />
                <b>
                  {slots.length} {T('seans', 'slots', 'сеансов')}
                </b>
                <small>
                  {when(slots[0].departure)} → {when(slots.at(-1).departure)}
                </small>
              </div>
            )}
          </div>
        )}
        {step === 'review' && (
          <div class="stack chapter" key={step}>
            {!extra && (
              <section class="listingPreview">
                <img src={pictures[0].url} alt="" />
                <div class="pad stack">
                  <small>
                    <MapPin />
                    {v.port} · {categories()[v.kind][1]} · {S.mine.partner?.company}
                  </small>
                  <h2>{v.title}</h2>
                  <b>
                    <Clock3 /> {duration(v.minutes)} · {v.lang}
                  </b>
                  <p>{v.info}</p>
                  <strong>{v.route}</strong>
                  <p>{v.meeting}</p>
                  <div class="features">
                    {v.perks.map((k) => (
                      <span>
                        {perks()[k]} {k === 'transfer' && money(+v.transfer)}
                      </span>
                    ))}
                  </div>
                  {Object.entries(specifications()).map(
                    ([k, label]) =>
                      v[k] && (
                        <div>
                          <b>{label}</b>
                          <p>{v[k]}</p>
                        </div>
                      ),
                  )}
                </div>
              </section>
            )}
            {!original && (
              <section class="panel stack">
                <h3>
                  {money(+v.price)} / {unit(v.kind)} · {v.capacity} {T('yer', 'left')}
                </h3>
                <b>
                  {slots.length} {T('seans', 'slots', 'сеансов')}
                </b>
                <div class="slotList">
                  {slots.map((s) => (
                    <small>{when(s.departure)}</small>
                  ))}
                </div>
              </section>
            )}
            <small>
              {original
                ? T(
                    'Fiyat ve seanslar değişmez.',
                    'Prices and slots will stay unchanged.',
                    'Цены и расписание не изменятся.',
                  )
                : T(
                    'Kaydettiğinde açık seansların listelenir.',
                    'Open slots are listed when you save.',
                    'После сохранения открытые сеансы станут видны.',
                  )}
            </small>
          </div>
        )}
        {issue && (
          <p role="alert" class="notice">
            {issue}
          </p>
        )}
        <div class="composeActions">
          {index > 0 && (
            <button class="soft" type="button" disabled={S.busy} onClick={() => setPage(index - 1)}>
              <ChevronLeft />
              {T('Geri', 'Back', 'Назад')}
            </button>
          )}
          <button class="primary" disabled={S.busy}>
            {S.busy
              ? loading || T('Kaydediliyor…', 'Saving…', 'Сохранение…')
              : step !== 'review'
                ? T('Devam et', 'Continue', 'Далее')
                : original
                  ? T('Değişiklikleri kaydet', 'Save changes', 'Сохранить')
                  : extra
                    ? T('Seansları ekle', 'Add slots', 'Добавить сеансы')
                    : T('Yayımla', 'Publish', 'Опубликовать')}
            {step === 'review' ? <Check /> : <ArrowRight />}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
