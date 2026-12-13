/* BUNON Admin — Supabase backend.
   Loaded as a Vite module, so it can read .env and bundle @supabase/supabase-js.
   - No keys in .env  → the dashboard runs as a local demo (localStorage), exactly as before.
   - Keys present     → admin login, data from the database, Save writes to the database,
                        uploads go to Storage ("media" bucket), new orders arrive live. */
import { createClient } from '@supabase/supabase-js'
import { products as siteProducts } from '../src/data/products'
import { collections as siteCollections } from '../src/data/collections'
import { images as siteImages } from '../src/data/images'
import { policies as sitePolicies, faqs as siteFaqs } from '../src/data/content'
import { messages } from '../src/i18n/messages'
import { localizeProduct, bnPolicies, bnFaqs } from '../src/i18n/catalog'

const URL_ = String(import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '').replace(/\/rest\/v1$/, '')
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY
const configured = Boolean(URL_ && KEY && !String(URL_).includes('YOUR-PROJECT'))

const $ = (s) => document.querySelector(s)
const clone = (o) => JSON.parse(JSON.stringify(o))
const pad = (n) => String(n).padStart(2, '0')
const isUuid = (v) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(v || ''))
const numOrNull = (v) => (v === '' || v == null || !Number.isFinite(+v) ? null : +v)
const toLocalInput = (iso) => { if (!iso) return ''; const d = new Date(iso); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}` }
const fromLocalInput = (v) => (v ? new Date(v).toISOString() : null)
const slugify = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-')
const ROLE_LABEL = { owner: 'মালিক (Owner)', manager: 'অর্ডার ম্যানেজার', editor: 'কন্টেন্ট এডিটর' }
const CONTENT_KEYS = ['palette', 'hero', 'campaign', 'priv', 'sections', 'filters', 'settings', 'story', 'footer', 'notify', 'popup']

if (!configured) {
  window.BUNON_START()
  const tag = document.createElement('div')
  tag.textContent = 'ডেমো মোড — .env-এ Supabase কী দিলে আসল ডেটা'
  tag.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:90;background:#8a6a1f;color:#fff;font:600 12px Manrope,sans-serif;padding:6px 10px;border-radius:999px;opacity:.9'
  document.body.append(tag)
} else {
  start()
}

/* ======================================================================== login */

async function start() {
  const sb = createClient(URL_, KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'bunon-admin-auth' } })
  const box = $('#login')
  box.hidden = false
  const form = $('#loginForm')
  const err = $('#lgErr')
  const btn = $('#lgBtn')

  const { data } = await sb.auth.getSession()
  if (data.session) return enter(sb, data.session.user)

  $('#lgEmail').focus()
  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    err.textContent = ''
    btn.disabled = true
    btn.textContent = 'যাচাই হচ্ছে…'
    const { data: d, error } = await sb.auth.signInWithPassword({ email: $('#lgEmail').value.trim(), password: $('#lgPass').value })
    btn.disabled = false
    btn.textContent = 'লগইন করুন'
    if (error) { err.textContent = /invalid/i.test(error.message) ? 'ইমেইল বা পাসওয়ার্ড ভুল।' : errText(error); return }
    enter(sb, d.user)
  })
}

function busy(text) {
  $('#lcard').innerHTML = `<div class="spin" style="border-color:rgb(0 0 0/.12);border-top-color:var(--accbg)"></div><p class="sub" style="margin-top:16px">${text}</p>`
}

async function enter(sb, user) {
  busy('ড্যাশবোর্ড লোড হচ্ছে…')
  const { data: me, error } = await sb.from('admins').select('*').eq('user_id', user.id).maybeSingle()
  if (error || !me) {
    await sb.auth.signOut()
    $('#lcard').innerHTML = `<h1>অনুমতি নেই</h1><p class="sub">${esc(user.email)} অ্যাকাউন্টটি এখনো অ্যাডমিন হিসেবে যুক্ত হয়নি।<br>গাইডের “প্রথম অ্যাডমিন তৈরি” ধাপটি (SQL) চালান, তারপর আবার লগইন করুন।</p><button class="btn p" onclick="location.reload()">আবার চেষ্টা করুন</button>${error ? `<p class="foot">${esc(errText(error))}</p>` : ''}`
    return
  }
  const api = makeApi(sb, user, me)
  let state
  try {
    state = await api.load()
  } catch (e) {
    console.error(e)
    $('#lcard').innerHTML = `<h1>লোড হয়নি</h1><p class="sub">${esc(errText(e))}</p><p class="foot">supabase.sql পুরোটা SQL Editor-এ চালানো হয়েছে কি না দেখুন।</p><button class="btn p" onclick="location.reload()">আবার চেষ্টা করুন</button>`
    return
  }
  if (state === null) {
    // Empty database → offer to fill it with the website's current content.
    $('#lcard').innerHTML = `<div class="setup"><h1>প্রথমবার সেটআপ</h1><p class="sub" style="margin:0">ডেটাবেস এখনো খালি। ওয়েবসাইটে এখন যে প্রোডাক্ট, কালেকশন, হিরো, অফার, পপআপ ও ফুটার আছে — সেগুলো দিয়ে শুরু করুন। পরে সবকিছু ড্যাশবোর্ড থেকে বদলাতে পারবেন।</p>
      <ul><li>১২টি পাঞ্জাবি (ছবি, দাম, স্টক)</li><li>ক্যাটাগরি, কালেকশন, ফিল্টার</li><li>হিরো, ক্যাম্পেইন, অফার, পপআপ, ফুটার পেজ</li></ul>
      <div class="err" id="seedErr"></div><button class="btn p" id="seedBtn">বর্তমান সাইটের ডেটা দিয়ে শুরু করুন</button></div>`
    $('#seedBtn').onclick = async () => {
      $('#seedBtn').disabled = true
      $('#seedBtn').textContent = 'ডেটা তৈরি হচ্ছে…'
      try {
        const s = seedState(me)
        await api.save(s, emptySnap())
        launch(api, s)
      } catch (e) {
        console.error(e)
        $('#seedErr').textContent = errText(e)
        $('#seedBtn').disabled = false
        $('#seedBtn').textContent = 'আবার চেষ্টা করুন'
      }
    }
    return
  }
  launch(api, state)
}

function launch(api, state) {
  $('#login').hidden = true
  window.BUNON_START(api, state)
}

/* ======================================================================== API */

function makeApi(sb, user, me) {
  const onInsert = []
  const onUpdate = []
  sb.channel('orders-live')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, (p) => onInsert.forEach((f) => f(orderFromRow(p.new))))
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders' }, (p) => onUpdate.forEach((f) => f(orderFromRow(p.new))))
    .subscribe()

  const must = (res) => { if (res.error) throw res.error; return res.data }

  return {
    errText,
    onOrder: (f) => onInsert.push(f),
    onOrderUpdate: (f) => onUpdate.push(f),

    async load() {
      const q = (t) => sb.from(t).select('*').order('position', { ascending: true })
      const [P, C, Co, Pr, Po, Sc, O, Ad] = await Promise.all([
        q('products'), q('categories'), q('collections'), q('promos'), q('popup_items'),
        sb.from('site_content').select('key,data'),
        sb.from('orders').select('*').order('created_at', { ascending: false }).limit(5000),
        sb.from('admins').select('*'),
      ])
      for (const r of [P, C, Co, Pr, Po, Sc, O, Ad]) if (r.error) throw r.error
      if (!P.data.length && !Sc.data.length && !C.data.length) return null

      const s = window.seed() // structure + defaults for anything not stored yet
      const content = Object.fromEntries(Sc.data.map((r) => [r.key, r.data]))
      for (const k of CONTENT_KEYS) {
        if (content[k] === undefined) continue
        s[k] = Array.isArray(s[k]) || Array.isArray(content[k]) ? content[k] : { ...s[k], ...content[k] }
      }
      const sizes = s.filters?.size?.items || ['S', 'M', 'L', 'XL', 'XXL']
      s.products = P.data.map((r) => productFromRow(r, sizes))
      s.categories = C.data.map((r) => ({ id: r.id, en: r.name_en, bn: r.name_bn, status: r.status }))
      s.collections = Co.data.map((r) => ({ slug: r.slug, name_en: r.name_en, name_bn: r.name_bn, kicker_en: r.kicker_en || '', kicker_bn: r.kicker_bn || '', desc_en: r.desc_en || '', desc_bn: r.desc_bn || '', image: r.image || { tone: '#d8cfc2', label: 'ছবি' }, home: r.show_home, auto: r.auto }))
      s.promos = Pr.data.map(promoFromRow)
      s.popup = { ...s.popup, items: Po.data.map(popFromRow) }
      s.orders = O.data.map(orderFromRow)
      s.profile = profileOf(me)
      s.team = Ad.data.filter((a) => a.user_id !== me.user_id).map((a) => ({ name: a.name || a.email.split('@')[0], email: a.email, role: a.role }))
      return s
    },

    /** Writes everything that differs between S and the last saved snapshot. */
    async save(S, snap) {
      // stable ids / slugs before diffing
      for (const p of S.promos) if (!isUuid(p.id)) p.id = crypto.randomUUID()
      for (const it of S.popup.items) if (!isUuid(it.id)) it.id = crypto.randomUUID()
      const used = new Set()
      for (const p of S.products) {
        let sl = p.slug || slugify(p.name_en) || p.id
        if (used.has(sl)) sl = `${sl}-${p.id}`
        used.add(sl)
        p.slug = sl
      }

      const tables = [
        ['categories', 'id', S.categories.map(catRow), (snap.categories || []).map(catRow)],
        ['collections', 'slug', S.collections.map(colRow), (snap.collections || []).map(colRow)],
        ['products', 'id', S.products.map(productRow), (snap.products || []).map(productRow)],
        ['promos', 'id', S.promos.map(promoRow), (snap.promos || []).filter((p) => isUuid(p.id)).map(promoRow)],
        ['popup_items', 'id', S.popup.items.map(popRow), (snap.popup?.items || []).filter((p) => isUuid(p.id)).map(popRow)],
      ]
      const deletes = []
      for (const [t, pk, now, old] of tables) {
        const before = new Map(old.map((r) => [r[pk], JSON.stringify(r)]))
        const up = now.filter((r) => before.get(r[pk]) !== JSON.stringify(r))
        if (up.length) must(await sb.from(t).upsert(up, { onConflict: pk }))
        const keep = new Set(now.map((r) => r[pk]))
        const gone = old.filter((r) => !keep.has(r[pk])).map((r) => r[pk])
        if (gone.length) deletes.unshift([t, pk, gone]) // children (products) before parents (categories)
      }
      const content = []
      for (const k of CONTENT_KEYS) {
        const v = k === 'popup' ? { ...S.popup, items: undefined } : S[k]
        const o = k === 'popup' ? (snap.popup ? { ...snap.popup, items: undefined } : undefined) : snap[k]
        if (JSON.stringify(v) !== JSON.stringify(o)) content.push({ key: k, data: v, updated_at: new Date().toISOString(), updated_by: user.id })
      }
      if (content.length) must(await sb.from('site_content').upsert(content, { onConflict: 'key' }))
      for (const [t, pk, ids] of deletes) must(await sb.from(t).delete().in(pk, ids))

      const p = S.profile, o = snap.profile || {}
      if (p && (p.name !== o.name || p.phone !== o.phone || p.avatar?.src !== o.avatar?.src)) {
        must(await sb.from('admins').update({ name: p.name, phone: p.phone || null, avatar_url: p.avatar?.src || null }).eq('user_id', user.id))
      }
    },

    async updateOrder(o) {
      must(await sb.from('orders').update({ status: o.status, history: o.history }).eq('id', o.id))
    },

    async upload(file) {
      const isVideo = file.type.startsWith('video')
      if (isVideo && file.size > 50 * 1024 * 1024) throw new Error('ভিডিও ৫০MB-এর কম হতে হবে (HandBrake দিয়ে ছোট করে নিন)')
      let blob = file
      let ext = (file.name.split('.').pop() || 'bin').toLowerCase()
      if (file.type.startsWith('image/') && !/svg|gif/.test(file.type)) {
        const small = await compressImage(file).catch(() => null)
        if (small && small.size < file.size) { blob = small; ext = 'webp' }
      }
      const folder = isVideo ? 'videos' : 'images'
      const path = `${folder}/${new Date().toISOString().slice(0, 10)}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`
      must(await sb.storage.from('media').upload(path, blob, { cacheControl: '31536000', contentType: blob.type || file.type, upsert: false }))
      return sb.storage.from('media').getPublicUrl(path).data.publicUrl
    },

    async signOut() {
      await sb.auth.signOut()
      location.reload()
    },

    async changePassword(current, next) {
      const r = await sb.auth.signInWithPassword({ email: user.email, password: current })
      if (r.error) throw new Error('বর্তমান পাসওয়ার্ড ভুল')
      must(await sb.auth.updateUser({ password: next }))
    },

    async addAdmin(email, role) {
      must(await sb.rpc('add_admin', { p_email: email, p_role: role }))
    },

    async removeAdmin(email) {
      if (email.toLowerCase() === String(user.email).toLowerCase()) throw new Error('নিজেকে সরানো যাবে না')
      must(await sb.from('admins').delete().eq('email', email))
    },

    async testMail() {
      const { error } = await sb.functions.invoke('new-order-email', { body: { test: true } })
      if (error) throw error
    },
  }
}

/* ======================================================================== row mapping */

const cleanImg = (im) => {
  if (!im) return null
  const o = { ...im }
  if (typeof o.src === 'string' && (o.src.startsWith('data:') || o.src.startsWith('blob:'))) delete o.src
  return o
}

function productRow(p, i) {
  const stock = {}
  for (const [k, v] of Object.entries(p.stock || {})) if (v !== '' && v != null) stock[k] = Math.max(0, +v || 0)
  return {
    id: p.id, slug: p.slug || null, sku: p.sku || null,
    name_en: p.name_en || '', name_bn: p.name_bn || '', short_en: p.short_en || '', short_bn: p.short_bn || '',
    desc_en: p.desc_en || '', desc_bn: p.desc_bn || '',
    price: +p.price || 0, compare_at: numOrNull(p.compare), category_id: p.cat || null, collections: p.colls || [],
    fabric: p.fabric || null, fit: p.fit || null, badge: p.badge || null, colors: p.colors || [],
    stock, images: (p.images || []).map(cleanImg), faq: p.faq || [], published: !!p.published, position: i, added: p.added || null,
  }
}
function productFromRow(r, sizes) {
  const stock = Object.fromEntries(sizes.map((z) => [z, r.stock?.[z] ?? '']))
  for (const [k, v] of Object.entries(r.stock || {})) stock[k] = v
  const images = [...(r.images || [])]
  while (images.length < 3) images.push({ tone: '#d8cfc2', label: images.length ? 'ছবি ' + (images.length + 1) : 'মেইন ছবি আপলোড করুন' })
  return {
    id: r.id, slug: r.slug || '', sku: r.sku || '', name_en: r.name_en, name_bn: r.name_bn, short_en: r.short_en || '', short_bn: r.short_bn || '',
    price: +r.price, compare: r.compare_at == null ? '' : +r.compare_at, colors: r.colors || [], fabric: r.fabric || 'Cotton', fit: r.fit || 'Regular fit',
    badge: r.badge || '', cat: r.category_id || 'panjabi', colls: r.collections || [], stock, published: r.published, images,
    desc_en: r.desc_en || '', desc_bn: r.desc_bn || '', faq: r.faq || [], added: r.added || String(r.created_at || '').slice(0, 10),
  }
}
const catRow = (c, i) => ({ id: c.id, name_en: c.en || c.id, name_bn: c.bn || c.en || c.id, status: c.status || 'soon', position: i })
const colRow = (c, i) => ({
  slug: c.slug, name_en: c.name_en || c.slug, name_bn: c.name_bn || c.name_en || c.slug, kicker_en: c.kicker_en || '', kicker_bn: c.kicker_bn || '',
  desc_en: c.desc_en || '', desc_bn: c.desc_bn || '', image: cleanImg(c.image), show_home: !!c.home, auto: !!c.auto, position: i,
})
const promoRow = (p, i) => ({
  id: p.id, type: p.type || 'coupon', code: p.code ? String(p.code).toUpperCase() : null,
  title_en: p.title_en || '', title_bn: p.title_bn || '', sub_en: p.sub_en || '', sub_bn: p.sub_bn || '',
  dtype: p.dtype === 'flat' ? 'flat' : 'percent', value: +p.value || 0, min_order: numOrNull(p.min),
  scope: p.scope || 'all', scope_categories: p.scopeCats || [], scope_collections: p.scopeColls || [], scope_products: p.scopeProducts || [],
  starts_at: fromLocalInput(p.start) || new Date().toISOString(), ends_at: fromLocalInput(p.end), usage_limit: numOrNull(p.limit),
  once_per_customer: !!p.once, active: !!p.active, show_on_offers: p.showOffers !== false,
  image: cleanImg(p.image), cta_en: p.cta_en || null, cta_bn: p.cta_bn || null, href: p.href || null, position: i,
})
const promoFromRow = (r) => ({
  id: r.id, type: r.type, code: r.code || '', title_en: r.title_en || '', title_bn: r.title_bn || '', sub_en: r.sub_en || '', sub_bn: r.sub_bn || '',
  dtype: r.dtype, value: +r.value, min: r.min_order == null ? '' : +r.min_order, start: toLocalInput(r.starts_at), end: toLocalInput(r.ends_at),
  active: r.active, scope: r.scope, scopeColls: r.scope_collections || [], scopeCats: r.scope_categories || [], scopeProducts: r.scope_products || [],
  limit: r.usage_limit ?? '', once: r.once_per_customer, showOffers: r.show_on_offers, popup: false,
  ...(r.image ? { image: r.image } : {}), cta_en: r.cta_en || '', cta_bn: r.cta_bn || '', href: r.href || '',
})
const popRow = (it, i) => ({
  id: it.id, active: !!it.on, image: cleanImg(it.image), kicker_en: it.kicker_en || '', kicker_bn: it.kicker_bn || '',
  title_en: it.title_en || '', title_bn: it.title_bn || '', body_en: it.body_en || '', body_bn: it.body_bn || '', code: it.code || null,
  cta_en: it.cta_en || '', cta_bn: it.cta_bn || '', href: it.href || '/shop', starts_at: fromLocalInput(it.start), ends_at: fromLocalInput(it.end), position: i,
})
const popFromRow = (r) => ({
  id: r.id, on: r.active, image: r.image || { tone: '#183b32', label: 'ছবি' }, kicker_en: r.kicker_en || '', kicker_bn: r.kicker_bn || '',
  title_en: r.title_en || '', title_bn: r.title_bn || '', body_en: r.body_en || '', body_bn: r.body_bn || '', code: r.code || '',
  cta_en: r.cta_en || '', cta_bn: r.cta_bn || '', href: r.href || '', start: toLocalInput(r.starts_at), end: toLocalInput(r.ends_at),
})
function orderFromRow(r) {
  return {
    id: r.id, date: r.created_at, name: r.name, phone: r.phone, email: r.email || '', district: r.district, area: r.area || '', address: r.address,
    notes: r.notes || '', items: r.items || [], promo: r.promo_code || '', sub: +r.subtotal, promoD: +r.promo_discount, bundleD: +r.bundle_discount,
    method: r.delivery_method, zone: r.zone, fee: +r.delivery_fee, total: +r.total, payment: r.payment, status: r.status, history: r.history || [],
  }
}
const profileOf = (me) => ({ name: me.name || me.email.split('@')[0], email: me.email, phone: me.phone || '', role: ROLE_LABEL[me.role] || me.role, avatar: me.avatar_url ? { src: me.avatar_url } : null, lang: 'bn' })

function emptySnap() {
  return { categories: [], collections: [], products: [], promos: [], popup: undefined, profile: undefined }
}

/* ======================================================================== first-run content
   Starts from the dashboard sample (data.js) and copies in the storefront's real copy,
   images and translations, so the live site looks exactly as it does today. */
function seedState(me) {
  const s = window.seed()
  const en = messages.en, bn = messages.bn
  const img = (asset, label) => ({ tone: '#2d3a33', label, name: label, src: asset.src })
  const byId = Object.fromEntries(siteProducts.map((p) => [p.id, p]))

  s.orders = []
  s.team = []
  s.profile = profileOf(me)

  for (const p of s.products) {
    const sp = byId[p.id]
    if (!sp) continue
    const b = localizeProduct(sp, 'bn')
    Object.assign(p, {
      slug: sp.slug, sku: sp.sku, name_en: sp.name, name_bn: b.name, short_en: sp.shortDescription, short_bn: b.shortDescription,
      desc_en: sp.description, desc_bn: b.description, price: sp.price, compare: sp.compareAtPrice || '', added: sp.addedAt,
      fabric: sp.fabric, fit: sp.fit, badge: sp.badge || '', colls: [...sp.collectionSlugs], colors: sp.colors.map((c) => c.id),
    })
    if (!sp.inStock) for (const z of Object.keys(p.stock)) p.stock[z] = p.stock[z] === '' ? '' : 0
    for (const z of sp.unavailableSizes || []) p.stock[z] = 0
    for (const z of Object.keys(p.stock)) if (!sp.sizes.includes(z)) p.stock[z] = ''
    p.images = p.images.map((im, i) => (sp.images[i] ? { ...im, src: sp.images[i].src, name: sp.images[i].alt } : im))
  }
  for (const c of s.collections) {
    const sc = siteCollections.find((x) => x.slug === c.slug)
    if (sc) Object.assign(c, { name_en: sc.name, kicker_en: sc.kicker, desc_en: sc.description, image: img(sc.image, sc.slug + '.jpg') })
    if (c.slug === 'new-arrivals') c.image = img(siteImages.heroMain, 'new-arrivals.jpg')
  }

  // hero: slide 1 = today's video and words, slide 2 = a second look
  const h0 = s.hero.slides[0]
  Object.assign(h0, {
    media: { src: '/media/hero-bunon.mp4', video: true, name: 'hero-bunon.mp4', tone: '#2d3a33' },
    kicker_en: en.hero.kicker, kicker_bn: bn.hero.kicker, lines_en: en.hero.titleLines.join('\n'), lines_bn: bn.hero.titleLines.join('\n'),
    body_en: en.hero.body, body_bn: bn.hero.body, cta1_en: en.hero.primaryCta, cta1_bn: bn.hero.primaryCta, cta2_en: en.hero.secondaryCta, cta2_bn: bn.hero.secondaryCta,
  })
  if (s.hero.slides[1]) s.hero.slides[1].media = img(siteImages.signatureSilk, 'signature-silk.jpg')

  Object.assign(s.campaign, {
    kicker_en: en.home.campaignKicker, kicker_bn: bn.home.campaignKicker, title_en: en.home.campaignTitle, title_bn: bn.home.campaignTitle,
    body_en: en.home.campaignBody, body_bn: bn.home.campaignBody, cta_en: en.home.campaignCta, cta_bn: bn.home.campaignCta, image: img(siteImages.campaign, 'campaign.jpg'),
  })
  s.priv.cards = en.offers.curatedTiles.map((t, i) => ({
    kicker_en: t.kicker, kicker_bn: bn.offers.curatedTiles[i]?.kicker || t.kicker, title_en: t.title, title_bn: bn.offers.curatedTiles[i]?.title || t.title,
    desc_en: t.desc, desc_bn: bn.offers.curatedTiles[i]?.desc || t.desc, cta_en: t.cta, cta_bn: bn.offers.curatedTiles[i]?.cta || t.cta, href: t.href,
  }))
  Object.assign(s.priv, { kicker_en: en.offers.curatedKicker, kicker_bn: bn.offers.curatedKicker, title_en: en.offers.curatedTitlePrefix + en.offers.curatedTitleEm, title_bn: bn.offers.curatedTitlePrefix + bn.offers.curatedTitleEm })
  Object.assign(s.priv.bundle, { kicker_en: en.offers.bundleKicker, kicker_bn: bn.offers.bundleKicker, body_en: en.offers.bundleBody, body_bn: bn.offers.bundleBody, cta_en: en.offers.bundleCta, cta_bn: bn.offers.bundleCta })

  Object.assign(s.story, {
    heroImage: img(siteImages.heroPortrait, 'our-story-hero.jpg'), home_image: img(siteImages.storyA, 'story-weave.jpg'),
    kicker_en: en.ourStory.heroKicker, kicker_bn: bn.ourStory.heroKicker, titleA_en: en.ourStory.heroTitlePrefix, titleA_bn: bn.ourStory.heroTitlePrefix,
    titleB_en: en.ourStory.heroTitleEm, titleB_bn: bn.ourStory.heroTitleEm,
    home_kicker_en: en.home.storyKicker, home_kicker_bn: bn.home.storyKicker, home_statement_en: en.home.storyStatement, home_statement_bn: bn.home.storyStatement,
    home_body_en: en.home.storyBody, home_body_bn: bn.home.storyBody,
    chapters: en.ourStory.chapters.map((c, i) => ({
      id: 'ch' + i, kicker_en: c.kicker, kicker_bn: bn.ourStory.chapters[i]?.kicker || c.kicker, title_en: c.title, title_bn: bn.ourStory.chapters[i]?.title || c.title,
      body_en: c.body, body_bn: bn.ourStory.chapters[i]?.body || c.body, image: img([siteImages.storyA, siteImages.everydayCotton, siteImages.craftDetail][i % 3], 'chapter-' + (i + 1) + '.jpg'),
    })),
  })

  s.settings.services = en.home.services.map((x, i) => ({ t_en: x.title, t_bn: bn.home.services[i]?.title || x.title, b_en: x.body, b_bn: bn.home.services[i]?.body || x.body }))

  // footer: keep the site's real pages & FAQ (minus demo-only paragraphs); no fake chat numbers
  // Remove "(demo)" notes and whole sentences that only make sense on the old demo site.
  const noDemo = (t) => String(t).replace(/\s*\((?:demo[^)]*|ডেমো[^)]*)\)/gi, '').split(/(?<=[.।!?])\s+/).filter((x) => !/demo|ডেমো/i.test(x)).join(' ').trim()
  const st = s.settings
  const feeLines = {
    en: [`Inside Dhaka: ৳${st.inside}.`, `Outside Dhaka: ৳${st.outside}.`, `Express: ৳${st.express}.`, `Standard delivery is free on orders over ৳${st.free.toLocaleString('en-US')}.`],
    bn: [`ঢাকার ভেতরে: ৳${st.inside}।`, `ঢাকার বাইরে: ৳${st.outside}।`, `এক্সপ্রেস: ৳${st.express}।`, `৳${st.free.toLocaleString('en-US')}+ অর্ডারে স্ট্যান্ডার্ড ডেলিভারি ফ্রি।`],
  }
  const page = (k) => {
    const e = sitePolicies[k], b = bnPolicies[k]
    if (!e) return s.footer.pages[k]
    const keep = (sec) => !/^(this demo|demo notice|এই ডেমো|ডেমো বিজ্ঞপ্তি)/i.test(sec.heading.trim())
    const se = e.sections.filter(keep), sbn = (b?.sections || []).filter(keep)
    return {
      label: s.footer.pages[k]?.label || b?.title || e.title, title_en: e.title, title_bn: b?.title || e.title, intro_en: noDemo(e.intro), intro_bn: noDemo(b?.intro || e.intro),
      sections: se.map((x, i) => {
        const fees = /charge/i.test(x.heading)
        return {
          h_en: noDemo(x.heading), h_bn: noDemo(sbn[i]?.heading || x.heading),
          b_en: fees ? feeLines.en.join('\n') : x.body.map(noDemo).filter(Boolean).join('\n'),
          b_bn: fees ? feeLines.bn.join('\n') : (sbn[i]?.body || x.body).map(noDemo).filter(Boolean).join('\n'),
        }
      }),
    }
  }
  for (const k of Object.keys(s.footer.pages)) s.footer.pages[k] = page(k)
  s.footer.faqs = siteFaqs.map((g, gi) => ({
    g_en: g.group, g_bn: bnFaqs[gi]?.group || g.group,
    items: g.items.map((q, qi) => ({ q_en: q.q, q_bn: bnFaqs[gi]?.items[qi]?.q || q.q, a_en: noDemo(q.a), a_bn: noDemo(bnFaqs[gi]?.items[qi]?.a || q.a) })),
  }))
  s.footer.social = [
    { net: 'Facebook', url: 'https://facebook.com', on: true },
    { net: 'Instagram', url: 'https://instagram.com', on: true },
    { net: 'YouTube', url: 'https://youtube.com', on: true },
    { net: 'LinkedIn', url: '', on: false },
    { net: 'WhatsApp', url: '', on: false },
  ]
  s.footer.chat = { ...s.footer.chat, wa: '', ms: '' }
  s.notify.email = me.email
  s.notify.connected = false

  // offers: images from the site, promo ids become real UUIDs on first save
  for (const p of s.promos) if (p.image) p.image = img(siteImages.featured, 'banner.jpg')
  const popImgs = [siteImages.featured, siteImages.signatureSilk, siteImages.festiveJacquard]
  s.popup.items.forEach((it, i) => { it.image = img(popImgs[i % 3], 'popup-' + (i + 1) + '.jpg') })
  return s
}

/* ======================================================================== utils */

async function compressImage(file, max = 2000, quality = 0.86) {
  const bmp = await createImageBitmap(file)
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * scale)
  c.height = Math.round(bmp.height * scale)
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height)
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('compress'))), 'image/webp', quality))
}

function errText(e) {
  const m = String(e?.message || e || '')
  if (/row-level security|permission denied|violates row/i.test(m)) return 'অনুমতি নেই — আপনার ভূমিকা (role) এই কাজের অনুমতি দেয় না'
  if (/Failed to fetch|NetworkError|network/i.test(m)) return 'ইন্টারনেট বা Supabase সংযোগ পাওয়া যাচ্ছে না'
  if (/duplicate key.*code/i.test(m)) return 'একই প্রোমো কোড দুবার ব্যবহার করা যাবে না'
  if (/duplicate key.*sku/i.test(m)) return 'একই SKU দুটি প্রোডাক্টে আছে — একটি বদলান'
  if (/foreign key/i.test(m)) return 'প্রোডাক্টের ক্যাটাগরি পাওয়া যায়নি — আগে ক্যাটাগরি যোগ করুন'
  if (/relation .* does not exist|schema cache/i.test(m)) return 'টেবিল নেই — supabase.sql চালানো হয়নি'
  if (/Bucket not found/i.test(m)) return '“media” স্টোরেজ বাকেট নেই — supabase.sql আবার চালান'
  return m || 'অজানা সমস্যা'
}
function esc(v) {
  return String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
}
