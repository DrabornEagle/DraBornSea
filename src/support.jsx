import { useState, useEffect, useRef } from 'preact/hooks'
import {
  LifeBuoy,
  Send,
  ChevronRight,
  MessagesSquare,
  RotateCw,
  Store,
  UserRound,
  CheckCheck,
} from 'lucide-preact'
import { S, T, page, sheet, call, refresh, when, explain, toast } from './store.mjs'
import { Dialog } from './ui.jsx'
import { normalize } from './core.mjs'

export function openSupport() {
  if (!S.user) {
    S.intent = 'support'
    return sheet('auth')
  }
  if (S.mine.admin) return page('support')
  S.thread = null
  sheet('chat')
}
export function SupportButton() {
  return (
    <button type="button" class="contactCard" onClick={openSupport}>
      <span>
        <LifeBuoy />
      </span>
      <div>
        <b>{T('Destek merkezi', 'Support centre', 'Поддержка')}</b>
        <small>
          {S.mine.admin
            ? T('Mesaj kutusu', 'Inbox', 'Входящие')
            : T('Yöneticiye mesaj yaz', 'Message the admin', 'Написать администратору')}
        </small>
      </div>
      {S.mine.unread > 0 && <i>{S.mine.unread}</i>}
      <ChevronRight />
    </button>
  )
}
const failure = () =>
  T(
    'Mesajlar yüklenemedi. Tekrar dene.',
    'Could not load messages. Retry.',
    'Не удалось загрузить сообщения. Повторить.',
  )
export function Support() {
  const [threads, put] = useState(null),
    [q, search] = useState(''),
    [err, fail] = useState(false)
  const isAdmin = S.mine.admin,
    uid = S.user?.id,
    counter = useRef(0)
  const load = async () => {
    if (!isAdmin || document.hidden || S.layers.length) return
    const key = ++counter.current
    try {
      const data = await call('threads')
      if (key === counter.current && uid === S.user?.id) {
        put(data)
        fail(false)
      }
    } catch {
      fail(true)
    }
  }
  useEffect(() => {
    load()
    const timer = setInterval(load, 5000)
    return () => {
      counter.current++
      clearInterval(timer)
    }
  }, [uid, isAdmin, S.layers.length])
  if (!isAdmin) return null
  const visible = threads?.filter((x) =>
    normalize([x.username, x.company, x.body].join(' ')).includes(normalize(q)),
  )
  return (
    <div class="stack narrow">
      <button class="link" onClick={() => page('manage')}>
        {T('Yönetim paneli', 'Admin panel', 'Управление')}
      </button>
      <div class="between">
        <h1>{T('Destek kutusu', 'Support inbox', 'Входящие')}</h1>
        <button class="soft" onClick={load} aria-label={T('Yenile', 'Refresh', 'Обновить')}>
          <RotateCw />
        </button>
      </div>
      <input
        type="search"
        value={q}
        onInput={(e) => search(e.target.value)}
        placeholder={T(
          'Kullanıcı, ilan sahibi veya mesaj ara',
          'Search user, host or message',
          'Поиск по имени, компании или тексту',
        )}
      />
      {err && (
        <button class="notice" onClick={load}>
          {failure()}
        </button>
      )}
      {visible?.map((x) => (
        <button
          class="thread"
          key={x.owner}
          onClick={() => {
            S.thread = x
            sheet('chat')
          }}
        >
          <span>{x.company ? <Store /> : <UserRound />}</span>
          <div>
            <b>{x.company || x.username}</b>
            <small>
              {x.company ? T('İlan sahibi', 'Host', 'Организатор') : T('Kullanıcı', 'User', 'Пользователь')} ·{' '}
              {when(x.latest)}
            </small>
            <p>{x.body}</p>
          </div>
          {x.unread > 0 && <i>{x.unread}</i>}
          <ChevronRight />
        </button>
      ))}
      {visible?.length === 0 && (
        <div class="empty">
          <MessagesSquare />
          <h3>
            {q
              ? T('Sonuç yok', 'No matches', 'Ничего не найдено')
              : T('Henüz mesaj yok', 'No messages yet', 'Сообщений пока нет')}
          </h3>
        </div>
      )}
    </div>
  )
}
export function Chat() {
  const admin = S.mine.admin,
    uid = S.user?.id,
    id = admin ? S.thread?.owner : undefined
  const [items, set] = useState([]),
    [body, type] = useState(''),
    [busy, lock] = useState(false),
    [err, fail] = useState(false),
    [more, show] = useState(false)
  const scroll = useRef(),
    state = useRef({ old: false })
  async function load(op = 'chat', older = false) {
    const el = scroll.current,
      r = state.current
    if (!el || r.working || document.hidden || !uid || (admin && !id)) return
    r.working = true
    if (op === 'send') lock(true)
    try {
      const data = await call(op, {
        id,
        body: op === 'send' ? body.trim() : undefined,
        before: older ? r.first : undefined,
      })
      if (uid !== S.user?.id || !scroll.current) return
      const bottom = el.scrollHeight - el.scrollTop - el.clientHeight < 72
      const height = el.scrollHeight
      if (older) r.old = true
      if (older || !r.old) {
        r.first = data[0]?.id
        show(data.length === 60)
      }
      set((prev) =>
        [...new Map([...prev, ...data].map((x) => [x.id, x])).values()].sort((a, b) => a.id - b.id),
      )
      if (op === 'send') type('')
      fail(false)
      requestAnimationFrame(() => {
        if (older) el.scrollTop += el.scrollHeight - height
        else if (bottom || op === 'send') el.scrollTop = el.scrollHeight
      })
      const unread = data.filter((x) => x.from_admin !== admin && !x.read_at)
      if (unread.length && !document.hidden) {
        await call('read', { id, through: unread.at(-1).id })
        refresh()
      }
    } catch (e) {
      if (op === 'send') toast(explain(e))
      else fail(true)
    } finally {
      r.working = false
      lock(false)
      if (r.queued) {
        const f = r.queued
        r.queued = null
        f()
      }
    }
  }
  useEffect(() => {
    load()
    const timer = setInterval(() => load(), 4500)
    const resume = () => load()
    document.addEventListener('visibilitychange', resume)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', resume)
    }
  }, [uid, id])
  return (
    <Dialog
      label={
        admin
          ? S.thread?.company || S.thread?.username
          : T('DraBornSea Destek', 'DraBornSea Support', 'Поддержка DraBornSea')
      }
    >
      <div class="conversation">
        <small>
          <LifeBuoy />
          {admin
            ? T('Özel görüşme', 'Private chat', 'Личный чат') + ' · ' + S.thread?.username
            : T(
                'Yalnızca sen ve yönetici görebilir.',
                'Only you and the admin can see this chat.',
                'Переписка видна только вам и администратору.',
              )}
        </small>
        <div class="messages" ref={scroll} role="log">
          {more && (
            <button class="link" onClick={() => load('chat', true)}>
              {T('Önceki mesajlar', 'Earlier messages', 'Ранее')}
            </button>
          )}
          {!items.length && !err && (
            <div class="empty">
              <MessagesSquare />
              <h3>{T('Nasıl yardımcı olabiliriz?', 'How can we help?', 'Чем мы можем помочь?')}</h3>
              <p>
                {T(
                  'Şifre veya kart bilgisi paylaşma.',
                  'Do not share passwords or card details.',
                  'Не отправляйте пароли или данные карт.',
                )}
              </p>
            </div>
          )}
          {items.map((m) => (
            <div class={'msg ' + (m.from_admin === admin ? 'me' : '')} key={m.id}>
              {m.body}
              <small>
                {when(m.created)}{' '}
                {m.from_admin === admin && m.read_at && (
                  <CheckCheck aria-label={T('Okundu', 'Read', 'Прочитано')} />
                )}
              </small>
            </div>
          ))}
        </div>
        {err && (
          <button class="notice" onClick={() => load()}>
            {failure()}
          </button>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (busy || !body.trim()) return
            if (state.current.working) {
              state.current.queued = () => load('send')
              lock(true)
            } else load('send')
          }}
        >
          <textarea
            rows="2"
            value={body}
            disabled={busy}
            onInput={(e) => type(e.target.value)}
            maxLength="2000"
            placeholder={T('Mesaj yaz…', 'Write a message…', 'Сообщение…')}
            required
          />
          <button
            class="primary"
            aria-label={T('Gönder', 'Send', 'Отправить')}
            disabled={busy || !body.trim()}
          >
            <Send />
          </button>
        </form>
      </div>
    </Dialog>
  )
}
