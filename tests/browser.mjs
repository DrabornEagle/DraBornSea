// Run with Playwright installed in the test workspace, after npm run build.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { serve } from '../scripts/serve.mjs'
const server = serve(8092)
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME })
const errors = []
async function check(width, role) {
  const p = await browser.newPage({
    viewport: { width, height: width > 1000 ? 970 : 854 },
    reducedMotion: 'reduce',
  })
  p.setDefaultTimeout(12000)
  p.on('pageerror', (err) => {
    errors.push(String(err))
    console.error(err)
  })
  const uid = '11111111-1111-4111-9111-111111111111'
  const user = { id: uid, email: 'sample@example.invalid', aud: 'authenticated', role: 'authenticated' }
  const partner = {
    uid,
    status: 'active',
    public_id: 'host',
    company: 'Test Marina',
    phone: '0000000000',
    flat_fee: 0,
    fee_mode: 'percent',
    rate: 7.5,
    region: 'Kaş',
    created: new Date().toISOString(),
  }
  const mine = {
    admin: role === 'admin',
    unread: 0,
    partner: role === 'owner' ? partner : { uid: null, status: null },
    partners: role === 'admin' ? [partner] : [],
    sales: [
      {
        operator_id: 'host',
        day: new Date(Date.now() + 10800000).toISOString().slice(0, 10),
        customers: 4,
        orders: 2,
        gross: 3000,
        fees: 225,
      },
    ],
    saved: [],
    trips: [],
    owned: [],
    inbox: [],
    campaigns: [],
  }
  const calls = []
  let messages = []
  await p.route('**/*', async (r) => {
    const url = new URL(r.request().url())
    if (url.hostname === '127.0.0.1') return r.continue()
    if (!url.hostname.endsWith('supabase.co')) return r.abort()
    if (url.pathname.endsWith('/dsea_catalog')) return r.fulfill({ json: [] })
    if (!url.pathname.endsWith('/dsea_action')) return r.fulfill({ json: user })
    const { op, p: data } = r.request().postDataJSON()
    calls.push({ op, data })
    if (op === 'create')
      mine.owned = [
        {
          ...data,
          id: 'fixture',
          published: true,
          slots: data.slots.map((s, i) => ({ ...s, id: i, taken: 0, opened: true })),
        },
      ]
    if (op === 'edit_listing') Object.assign(mine.owned[0], data)
    if (op === 'apply') mine.partner = { ...partner, status: 'pending' }
    if (op === 'approve') Object.assign(partner, data)
    if (op === 'send')
      messages.push({ id: 1, body: data.body, from_admin: mine.admin, created: new Date().toISOString() })
    return r.fulfill({
      json:
        op === 'mine'
          ? mine
          : op === 'chat' || op === 'send'
            ? messages
            : op === 'threads'
              ? [
                  {
                    owner: 'guest',
                    username: 'Test guest',
                    body: 'Merhaba',
                    latest: new Date().toISOString(),
                    unread: 1,
                  },
                ]
              : {},
    })
  })
  await p.addInitScript(
    ({ user, role }) => {
      localStorage['sea-city'] = 'true'
      if (role !== 'guest')
        localStorage['dsea-auth-v1'] = JSON.stringify({
          user,
          access_token: 'dummy-session',
          token_type: 'bearer',
          refresh_token: 'test',
          expires_at: Math.round(Date.now() / 1000) + 3600,
          expires_in: 3600,
        })
    },
    { user, role },
  )
  const click = (sel) => p.locator(sel).first().click()
  const snap = async (name) => {
    await p.waitForTimeout(220)
    const result = await p.evaluate(() => ({
      w: document.body.scrollWidth,
      v: innerWidth,
      over: [...document.querySelectorAll('main > *, .profilePage > *, .periods, .ledger, .bottomnav')]
        .filter((e) => e.getBoundingClientRect().right > innerWidth + 1)
        .map((e) => e.className),
    }))
    assert.ok(result.w <= result.v + 1 && result.over.length === 0, JSON.stringify(result))
    if (name && process.env.CAPTURE) await p.screenshot({ path: 'docs/' + name + '.jpg', quality: 88 })
  }
  try {
    await p.goto('http://127.0.0.1:8092/')
    await p.waitForSelector('.tour')
    await p.waitForTimeout(1650)
    const profile = () => click(width > 990 ? '.nav .user' : '.bottomnav button:last-child')
    if (role === 'guest') {
      await snap(width === 393 ? 'discover' : width === 1440 ? 'desktop' : null)
      assert.equal(await p.locator('.tour').count(), 30)
      await click('.harbours .link')
      await click('.allHarbours .harbour:first-child')
      assert.equal(await p.locator('.tour').count(), 2)
      await click('.activefilters button')
      await p.locator('.voyage select').first().selectOption('Adrasan')
      await p.locator('.voyage input[type=time]').fill('09:00')
      await p.fill('.voyage input[type=search]', 'Suluada')
      await click('.voyageGo')
      assert.equal(await p.locator('.tour').count(), 1)
      await click('.activefilters button')
      await click('.shortcut button')
      await p.waitForSelector('.directory .shop')
      assert.equal(await p.locator('.shop').count(), 9)
      await click('.nav .brand')
      await click('.tour .hostLink')
      await p.waitForSelector('.storehead')
      assert.equal(await p.locator('.tour').count(), 2)
      await click('.tour .cover')
      await p.waitForSelector('dialog .hostLink')
      await click('dialog header button')
      await click(width > 990 ? '.nav nav button:nth-child(2)' : '.bottomnav button:nth-child(2)')
      await p.waitForSelector('.pin b')
      const offsets = await p.locator('.pin b').evaluateAll((badges) =>
        badges.map((b) => {
          const rect = b.getBoundingClientRect()
          const range = document.createRange()
          range.selectNodeContents(b)
          const n = range.getBoundingClientRect()
          return Math.abs(n.left + n.width / 2 - rect.left - rect.width / 2)
        }),
      )
      assert.ok(offsets.length > 0 && offsets.every((x) => x < 1), JSON.stringify(offsets))
      if (width > 990) return
      await profile()
      await snap(width === 393 ? 'profile' : null)
      await click('.deleteAccount')
      assert.equal(await p.locator('dialog a[href^="mailto"]').count(), 1)
      assert.equal(await p.locator('.deleteRequest').count(), 0)
      assert.ok(
        (await p.locator('dialog a[href^="mailto"]').getAttribute('href')).startsWith(
          'mailto:support@draborneagle.com?',
        ),
      )
      await click('dialog header button')
      await click('.palettes .coral')
      assert.equal(await p.locator('html').getAttribute('data-theme'), 'coral')
      await click('.palettes .midnight')
      assert.equal(await p.locator('html').getAttribute('data-theme'), 'midnight')
      await click('.nav .lang')
      await p.locator('.languageChoice').filter({ hasText: 'Русский' }).click()
      await p.waitForSelector('html[lang=ru]')
      await snap(width === 393 ? 'midnight' : null)
      await click('.partnerLink')
      await p.waitForSelector('form button.primary')
      await click('form button.primary')
      await p.waitForSelector('dialog input[name=email]')
      const password = p.locator('dialog input[name=password]')
      for (let i = 0; i < 2; i++) {
        assert.equal(await password.getAttribute('minlength'), '6')
        await password.fill('abcde')
        assert.equal(await password.evaluate((x) => x.checkValidity()), false)
        await password.fill('abcde1')
        assert.equal(await password.evaluate((x) => x.checkValidity()), true)
        if (!i) await click('dialog form button.link')
      }
    } else if (role === 'admin') {
      await profile()
      await click('.adminLink')
      await p.waitForSelector('.ledger')
      await click('.report .periods button:last-child')
      assert.equal(await p.locator('.ledger .net strong').innerText(), '₺2.775')
      await p.waitForSelector('.spark')
      await click('.trends .pills button:nth-child(2)')
      await p.getByText('4 kişi', { exact: true }).waitFor()
      await snap()
      await p.locator('form select').last().selectOption('person')
      await p.fill('input[name=flat_fee]', '125.50')
      await click('form button.primary')
      await p.waitForTimeout(500)
      assert.ok(
        calls.some((x) => x.op === 'approve' && x.data.fee_mode === 'person' && +x.data.flat_fee === 125.5),
      )
      await click('.contactCard')
      await click('.thread')
    } else {
      await profile()
      if (role === 'applicant') {
        await click('.deleteAccount')
        assert.equal(await p.locator('.deleteRequest').isDisabled(), true)
        await click('dialog input[type=checkbox]')
        await click('.deleteRequest')
        await p.waitForSelector('dialog [role=status]')
        assert.ok(calls.some((x) => x.op === 'send' && x.data.body.includes('silinmesini')))
        messages = []
        await click('dialog header button')
      }
      await click('.partnerLink')
      if (role === 'owner') {
        await p.waitForSelector('.ledger')
        await click('.report .periods button:nth-child(2)')
        await click('.trends .between')
        await p.waitForSelector('.periods button:first-child.active')
        assert.equal(await p.locator('.ledger .net strong').innerText(), '₺2.775')
        await snap()
        await click('.workspace .between .primary')
        const next = () => click('.composeActions .primary')
        await p.fill('[name=title]', 'Rota testi')
        await p.fill('[name=info]', 'Test for a new listing')
        await p.fill('[name=minutes]', '180')
        await p.fill('[name=requirements]', 'Günlük')
        await next()
        await p.fill('[name=port]', 'Kaş')
        await p.fill('[name=meeting]', 'Kuzey iskele')
        await p.fill('[name=route]', 'Kalkan, Kaputaş')
        await click('.composer .agree input')
        await next()
        await next()
        await p.waitForSelector('.composer [role=alert]')
        await p.setInputFiles('[name=images]', ['web/img/route1.webp', 'web/img/port3.webp'])
        await click('.galleryEdit>div:nth-child(2) .setCover')
        await click('.composer .pills button')
        await p.fill('[name=included]', 'Çay')
        await p.fill('[name=excluded]', 'Transfer')
        await snap()
        await next()
        await p.fill('[name=price]', '2000')
        await p.fill('[name=capacity]', '10')
        await p.fill('[name=times]', '09:00,13:00')
        await p.fill('[name=days]', '2')
        await next()
        await p.waitForSelector('.listingPreview')
        assert.ok(await p.locator('dialog').evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
        assert.equal(await p.locator('.slotList small').count(), 4)
        await snap()
        await next()
        await p.waitForSelector('.workspace .compact')
        const create = calls.find((x) => x.op === 'create')?.data
        assert.ok(
          create &&
            create.images.length === 2 &&
            create.meeting === 'Kuzey iskele' &&
            create.slots.length === 4 &&
            create.lat === 36.197 &&
            create.perks.includes('family'),
        )
        await click('.workspace .compact + .row button:first-child')
        await p.fill('[name=title]', 'Düzenlenmiş ilan')
        await next()
        await next()
        await next()
        await next()
        await p.waitForSelector('.workspace .compact h3:has-text("Düzenlenmiş ilan")')
        assert.ok(
          calls.some(
            (x) =>
              x.op === 'edit_listing' &&
              x.data.id === 'fixture' &&
              x.data.images.length === 2 &&
              !x.data.slots,
          ),
        )
      } else {
        await p.fill('input[name=company]', 'Sample')
        await p.fill('input[name=phone]', '0000000000')
        await p.fill('input[name=region]', 'Kaş')
        await p.fill('textarea[name=about]', 'Test test test test')
        await click('form .primary')
        await p.getByText(/Başvurun inceleniyor/).waitFor()
      }
      await click('.contactCard')
    }
    if (role !== 'guest') {
      await p.fill('.conversation textarea', 'Merhaba')
      await click('.conversation button.primary')
      await p.waitForSelector('.msg.me')
      assert.ok(calls.some((x) => x.op === 'send' && x.data.id === (role === 'admin' ? 'guest' : undefined)))
    }
    console.log('Passed', width, role)
  } catch (error) {
    console.log(
      'Screen',
      await p
        .locator('body')
        .innerText()
        .then((t) => t.slice(0, 580)),
    )
    throw error
  } finally {
    await p.close()
  }
}
try {
  for (const args of [
    [393, 'guest'],
    [1440, 'guest'],
    [360, 'guest'],
    [393, 'applicant'],
    [393, 'owner'],
    [393, 'admin'],
  ])
    await check(...args)
  const policy = await browser.newPage({ viewport: { width: 360, height: 780 }, javaScriptEnabled: false })
  for (let path of ['privacy', 'account-deletion']) {
    const r = await policy.goto('http://127.0.0.1:8092/DraBornSea/' + path + '/')
    assert.ok(r.ok())
    assert.ok((await policy.locator('body').innerText()).includes('support@draborneagle.com'))
    assert.equal((await policy.locator('a[href="../account-deletion/"]').count()) > 0, true)
    assert.ok(await policy.locator('body').evaluate((el) => el.scrollWidth <= innerWidth + 1))
  }
  await policy.close()
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  server.close()
}
