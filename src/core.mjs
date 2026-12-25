export const HOUR = 3600000,
  DAY = 24 * HOUR
export const localISO = (ms) => new Date(+new Date(ms) + 3 * HOUR).toISOString()
export const day = (ms = Date.now()) => localISO(ms).slice(0, 10)
export const clock = (ms) => localISO(ms).slice(11, 16)
export const at = (d, time) => d + 'T' + time + ':00+03:00'
export const advance = (d, i) => day(Date.parse(at(d, '12:00')) + i * DAY)
export const normalize = (s) =>
  String(s)
    .toLocaleLowerCase('tr-TR')
    .replaceAll('ı', 'i')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
export const fresh = (pos) => pos && Date.now() - Date.parse(pos.seen) < 150000
export const rating = (t) =>
  t.stars ?? (t.reviews.length ? t.reviews.reduce((sum, r) => sum + r.stars, 0) / t.reviews.length : 0)
export const defaults = () => ({
  q: '',
  kind: 'all',
  port: '',
  date: '',
  time: '',
  perks: [],
  qty: 1,
  max: 0,
  sort: 'suggested',
  rare: false,
  onlyLive: false,
})
export function match(tours, f, now = Date.now()) {
  const list = []
  for (const t of tours) {
    if ((f.kind !== 'all' && t.kind !== f.kind) || (f.port && t.port !== f.port) || (f.onlyLive && t.demo))
      continue
    if (!f.perks.every((k) => t.perks.includes(k))) continue
    let search = normalize([t.title, t.en, t.ru, t.route, t.port, t.company, t.kind, t.info].join(' '))
    if (
      !normalize(f.q)
        .split(/\s+/)
        .every((q) => search.includes(q))
    )
      continue
    const options = t.slots.filter(
      (s) =>
        Date.parse(s.departure) > now &&
        (!f.date || day(s.departure) === f.date) &&
        (!f.time || clock(s.departure) === f.time) &&
        s.left >= f.qty &&
        (!f.max || s.price <= f.max) &&
        (!f.rare || s.left <= 3),
    )
    if (!options.length) continue
    let best = f.sort === 'low' ? options.reduce((a, b) => (a.price <= b.price ? a : b)) : options[0]
    list.push({ ...t, best })
  }
  const rank = { premium: 3, featured: 2, ad: 1 }
  return list.sort((a, b) =>
    f.sort === 'low'
      ? a.best.price - b.best.price
      : f.sort === 'high'
        ? rating(b) - rating(a)
        : f.sort === 'early'
          ? Date.parse(a.best.departure) - Date.parse(b.best.departure)
          : Number(!!a.demo) - Number(!!b.demo) || (rank[b.promo] || 0) - (rank[a.promo] || 0),
  )
}
export function schedule(date, times, days, price, capacity, now = Date.now()) {
  const hs = [
    ...new Set(
      times
        .split(/[,; ]+/)
        .map((t) => t.trim())
        .filter(Boolean),
    ),
  ]
  if (
    !hs.length ||
    !hs.every((h) => /^([01]\d|2[0-3]):[0-5]\d$/.test(h)) ||
    !Number.isInteger(days) ||
    days < 1 ||
    hs.length * days > 120
  )
    throw Error('SCHEDULE')
  const slots = Array.from({ length: days }, (_, i) =>
    hs.map((h) => ({ departure: at(advance(date, i), h), price, capacity })),
  )
    .flat()
    .filter((s) => Date.parse(s.departure) > now)
  if (!slots.length) throw Error('SCHEDULE')
  return slots
}
export const ports = {
  Adrasan: [36.301, 30.469],
  Kemer: [36.599, 30.574],
  Kaş: [36.197, 29.641],
  Kaleiçi: [36.884, 30.702],
  Alanya: [36.54, 31.999],
  Üçağız: [36.196, 29.846],
  Side: [36.765, 31.386],
  Belek: [36.864, 31.057],
  Lara: [36.853, 30.819],
  'Antalya Havalimanı': [36.9, 30.8],
  Çıralı: [36.411, 30.478],
  Kalkan: [36.261, 29.415],
  Demre: [36.224, 29.955],
  Konyaaltı: [36.864, 30.642],
  Manavgat: [36.787, 31.44],
}
const seeds = [
  [
    'boat',
    'Suluada & Gizli Koylar',
    'Suluada & hidden bays',
    'Adrasan',
    'Suluada • Amerikan Koyu • Fener Koyu',
    '09:00',
    420,
    1250,
    3,
    4.9,
    'sea0 coast',
    'family meal drinks swim transfer insurance',
    'Beyaz kumsalda yüzme molası, teknede ızgara ve meyve servisi. Şnorkelini yanına al.',
    'Swim off a white beach, then enjoy a grilled lunch and fresh fruit on deck. Bring your snorkel.',
  ],
  [
    'boat',
    'Kekova Batık Şehir',
    'Kekova sunken city',
    'Kaş',
    'İnönü Koyu • Batık Şehir • Kaleköy',
    '09:00',
    480,
    1650,
    9,
    5,
    'sea3 sea1',
    'family meal swim guide',
    'Kekova kıyılarında rehber anlatımı, Kaleköy’de serbest zaman ve İnönü Koyu’nda deniz molası.',
    'Guided cruise along the Kekova coast with free time in Kaleköy and a swim at İnönü Bay.',
  ],
  [
    'boat',
    'Phaselis & Üç Adalar',
    'Phaselis & Three Islands',
    'Kemer',
    'Ayışığı • Phaselis • Üç Adalar',
    '10:00',
    360,
    1100,
    12,
    4.8,
    'coast sail',
    'family meal drinks swim dive transfer',
    'Yelkenliyle çam ormanlarının çevrelediği koylara açıl. Dalış programı isteğe bağlı.',
    'Sail to pine-fringed bays. Optional diving programme.',
  ],
  [
    'boat',
    'Korsan Gemisinde Köpük Partisi',
    'Pirate cruise & foam party',
    'Alanya',
    'Kızılkule • Korsanlar Mağarası • Kleopatra',
    '10:30',
    330,
    950,
    2,
    4.7,
    'sea4 sea5',
    'foam meal drinks swim',
    'Güvertede köpük partisi, mağara manzaraları ve açık denizde iki yüzme molası.',
    'A foam party on deck, a view of the caves and two swim stops.',
  ],
  [
    'boat',
    'Kaleiçi Gün Batımı',
    'Kaleiçi sunset cruise',
    'Kaleiçi',
    'Yat Limanı • Falezler • Düden',
    '17:30',
    120,
    700,
    8,
    4.9,
    'sea5 sea1',
    'family drinks',
    'Tarihi limandan gün batımına uzanan sakin bir akşam gezisi.',
    'An easy evening sail from the old harbour to the cliffs.',
  ],
  [
    'dive',
    'Kaş’ta İlk Dalış',
    'First dive in Kaş',
    'Kaş',
    'Küçük Çakıl • Limanağzı',
    '09:30',
    240,
    2200,
    6,
    4.9,
    'dive water',
    'dive guide gear transfer insurance',
    'Eğitmen eşliğinde su altını keşfet. Ekipman ve tekne yolculuğu dahil.',
    'Explore the underwater world with an instructor. Equipment and boat ride included.',
  ],
  [
    'atv',
    'Toroslar ATV Safari',
    'Taurus ATV safari',
    'Kemer',
    'Kuzdere • Kanyon • Orman parkuru',
    '11:00,15:00',
    120,
    1350,
    4,
    4.7,
    'sea6 camp',
    'guide gear transfer',
    'Toprak yollarda rehberli safari ve manzara molası.',
    'Follow a guide along forest trails with a scenic stop.',
  ],
  [
    'jeep',
    'Köprülü Kanyon Jeep Safari',
    'Köprülü Canyon jeep safari',
    'Side',
    'Beşkonak • Köprülü Kanyon',
    '08:30',
    420,
    1450,
    15,
    4.8,
    'sea7 sea6',
    'family meal guide transfer',
    'Açık araçla Toros eteklerinde köy ve kanyon gezisi.',
    'An open-top ride through villages and the canyon.',
  ],
  [
    'fly',
    'Kleopatra Üzerinde Yamaç Paraşütü',
    'Paragliding over Cleopatra Beach',
    'Alanya',
    'Yassı Tepe • Kleopatra Plajı',
    '10:00,14:00',
    60,
    3100,
    3,
    4.9,
    'sea8 sea3',
    'gear guide insurance',
    'Pilot eşliğinde tandem uçuş. Süreye hazırlık ve kalkış noktasına ulaşım dahil.',
    'Tandem flight with a pilot. Duration includes briefing and transport to launch.',
  ],
  [
    'fish',
    'Gün Doğumu Balık Avı',
    'Sunrise fishing',
    'Üçağız',
    'Kekova açıkları • Akvaryum Koyu',
    '06:00',
    270,
    1600,
    5,
    4.8,
    'sail fish',
    'gear drinks',
    'Güne denizde başla. Olta takımı ve yem teknede hazır.',
    'Start at sea with tackle and bait on board.',
  ],
  [
    'camp',
    'Çıralı’da Bir Gece',
    'A night in Çıralı',
    'Çıralı',
    'Çıralı • Yanartaş • Sahil',
    '14:00',
    1260,
    1750,
    8,
    4.6,
    'camp sea0',
    'gear guide family',
    'Çadır kampı, akşam yürüyüşü ve sabah kahvaltısı.',
    'Tent camping, evening hike and breakfast.',
  ],
  [
    'airport',
    'Havalimanı Otel Transferi',
    'Airport shuttle',
    'Antalya Havalimanı',
    'Terminal 1 • Lara • Kundu',
    '09:00,13:00,21:00',
    60,
    450,
    10,
    4.7,
    'road hotel',
    'family',
    'Paylaşımlı araçla tek yön transfer. Uçuş ve otel bilgilerini not kısmına ekle.',
    'One-way shared shuttle. Add your flight and hotel details to the booking note.',
  ],
  [
    'vip',
    'Şoförlü VIP Araç',
    'Private chauffeured car',
    'Belek',
    'Belek • Lara • Kaleiçi',
    '10:00,16:00',
    240,
    4250,
    2,
    4.9,
    'road sea1',
    'drinks family',
    'Araç başına dört saat kullanım. Alınacak adresi rezervasyon notuna ekle.',
    'Four hours per vehicle. Include your pickup point in the booking note.',
  ],
  [
    'hotel',
    'Lara Sahil Oteli',
    'Lara beach hotel',
    'Lara',
    'Lara • Deniz manzaralı çift kişilik oda',
    '14:00',
    1260,
    5200,
    6,
    4.8,
    'hotel sea5',
    'family drinks',
    'Kahvaltı dahil iki kişilik oda. Bir gecelik fiyat, ertesi gün 11.00 çıkış.',
    'One night in a double room with breakfast. Check out at 11 am the next day.',
  ],
]
const demoGroups = ['Mavi Pruva', 'Kekova Rotaları', 'Günbatımı Yatçılık', 'Toros Macera', 'Lara Tatil']
const ruSamples = [
  [
    'Сулуада и тайные бухты',
    'Искупайтесь у белого пляжа. На борту подадут обед на гриле и фрукты. Возьмите маску и трубку.',
  ],
  [
    'Затонувший город Кекова',
    'Экскурсия с гидом вдоль побережья, прогулка по Калекёю и купание в бухте Инёню.',
  ],
  [
    'Фаселис и Три острова',
    'Парусная прогулка по бухтам в окружении сосен. По желанию можно заняться дайвингом.',
  ],
  [
    'Пиратский круиз с пенной вечеринкой',
    'Пенная вечеринка на палубе, виды на пещеры и две остановки для купания.',
  ],
  ['Закат в Калеичи', 'Спокойная вечерняя прогулка от старого порта к скалам.'],
  [
    'Первое погружение в Каше',
    'Откройте подводный мир с инструктором. Включены снаряжение и поездка на катере.',
  ],
  ['Квадроциклы в горах Тавр', 'Поездка с гидом по лесным тропам с остановкой у смотровой площадки.'],
  ['Джип-сафари в каньоне Кёпрюлю', 'На открытом джипе по деревням и каньону у подножия Тавра.'],
  [
    'Полёт над пляжем Клеопатры',
    'Полёт в тандеме с пилотом. Время включает инструктаж и дорогу к месту старта.',
  ],
  ['Рыбалка на рассвете', 'Встречайте утро в море. Снасти и наживка уже на борту.'],
  ['Ночь в Чиралы', 'Ночёвка в палатке, вечерняя прогулка и завтрак.'],
  ['Трансфер из аэропорта в отель', 'Групповой трансфер в одну сторону. Укажите рейс и отель в примечании.'],
  ['Автомобиль с водителем', 'Четыре часа на машину. Укажите адрес подачи в примечании.'],
  ['Пляжный отель в Ларе', 'Одна ночь в двухместном номере с завтраком. Выезд до 11 утра.'],
]
export function samples(date = day()) {
  return seeds.map(
    ([kind, title, en, port, route, times, minutes, price, left, stars, img, perks, info, english], i) => {
      const id = 'example-' + i,
        group = [0, 1, 0, 2, 2, 1, 3, 3, 3, 1, 3, 4, 4, 4][i],
        [lat, lng] = ports[port]
      return {
        demo: true,
        id,
        title,
        en,
        company: demoGroups[group],
        operator_id: 'demo-' + group,
        ru: ruSamples[i][0],
        russian: ruSamples[i][1],
        port,
        route,
        minutes,
        kind,
        lat,
        lng,
        stars,
        images: img.split(' '),
        perks: perks.split(' '),
        transfer: 250,
        lang: 'TR · EN',
        info,
        english,
        reviews: [
          {
            comment: 'Toplanma noktasını kolayca bulduk. Program saatinde başladı.',
            en: 'Easy to find the meeting point. We started on time.',
            stars: 5,
          },
        ],
        slots: Array.from({ length: 31 }, (_, d) =>
          times.split(',').map((h) => ({
            id: [id, advance(date, d), h].join('/'),
            departure: at(advance(date, d), h),
            price,
            left,
          })),
        ).flat(),
      }
    },
  )
}
export const totalPrice = (slot, n, transfer, rate) => n * (slot.price + (transfer ? rate : 0))
export function conflict(trips, slot, minutes) {
  const begin = Date.parse(slot.departure)
  return trips.some(
    (t) =>
      !['cancelled', 'rejected'].includes(t.state) &&
      Date.parse(t.departure) < begin + minutes * 60000 &&
      Date.parse(t.departure) + t.minutes * 60000 > begin,
  )
}
