// BUNON — "new order" email (Supabase Edge Function, Deno).
// Called by a Database Webhook on INSERT into public.orders, or by the dashboard's
// "টেস্ট মেইল" button ({ test: true }). Sends through Resend (https://resend.com).
//
// Secrets (Supabase → Edge Functions → Secrets):
//   RESEND_API_KEY   your Resend API key (re_…)
//   MAIL_FROM        optional, e.g. "BUNON Orders <orders@yourdomain.com>" (needs a verified domain in Resend)
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided automatically.
import { createClient } from 'npm:@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
const tk = (n: number) => '৳' + Math.round(Number(n) || 0).toLocaleString('en-IN')
const esc = (v: unknown) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!))

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const body = await req.json().catch(() => ({}))

  const { data: n } = await db.from('site_content').select('data').eq('key', 'notify').maybeSingle()
  const notify = (n?.data ?? {}) as Record<string, any>
  if (!notify.email) return json({ skipped: 'no notify email set in dashboard' })

  let order: Record<string, any> | null = null
  if (body.test) {
    // Only a signed-in admin may send a test mail.
    const jwt = (req.headers.get('Authorization') || '').replace('Bearer ', '')
    const { data: u } = await db.auth.getUser(jwt)
    const { data: me } = u?.user ? await db.from('admins').select('role').eq('user_id', u.user.id).maybeSingle() : { data: null }
    if (!me) return json({ error: 'not an admin' }, 403)
    order = {
      id: 'BN-TEST', created_at: new Date().toISOString(), name: 'Test Customer', phone: '01700000000', email: '', district: 'Dhaka', area: 'Gulshan',
      address: 'House 1, Road 1', notes: 'This is a test email from the BUNON dashboard.', items: [{ name: 'Ivory Jacquard Panjabi', size: 'L', color: 'Ivory', qty: 1, price: 5890 }],
      subtotal: 5890, promo_code: null, promo_discount: 0, bundle_discount: 0, delivery_fee: 0, total: 5890, delivery_method: 'standard',
    }
  } else {
    if (notify.connected === false || notify.onNew === false) return json({ skipped: 'new-order email is switched off in the dashboard' })
    const id = body?.record?.id
    if (body?.type !== 'INSERT' || body?.table !== 'orders' || !id) return json({ error: 'expected an orders INSERT webhook' }, 400)
    // Re-read the order so a forged request cannot inject content.
    const { data } = await db.from('orders').select('*').eq('id', id).maybeSingle()
    if (!data) return json({ error: 'order not found' }, 404)
    order = data
  }

  const o = order!
  const subject = String(notify.subject || 'নতুন অর্ডার {id} — {total}').replace('{id}', o.id).replace('{total}', tk(o.total)).replace('{name}', o.name)
  const rows = (o.items || []).map((i: any) => `<tr><td style="padding:6px 0">${esc(i.qty)} × ${esc(i.name)} <span style="color:#777">(${esc(i.size)}${i.color ? ', ' + esc(i.color) : ''})</span></td><td style="text-align:right">${tk(i.price * i.qty)}</td></tr>`).join('')
  const line = (l: string, v: string) => `<tr><td style="padding:3px 0;color:#555">${l}</td><td style="text-align:right">${v}</td></tr>`
  const html = `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#171a18">
  <h2 style="margin:0 0 4px;color:#183b32">🛍 নতুন অর্ডার ${esc(o.id)}</h2>
  <p style="margin:0 0 16px;color:#666">${new Date(o.created_at).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka' })}</p>
  <table style="width:100%;border-collapse:collapse">${rows}</table><hr style="border:0;border-top:1px solid #eee">
  <table style="width:100%">${line('সাবটোটাল', tk(o.subtotal))}${Number(o.bundle_discount) ? line('বান্ডেল ছাড়', '−' + tk(o.bundle_discount)) : ''}${Number(o.promo_discount) ? line('প্রোমো ' + esc(o.promo_code), '−' + tk(o.promo_discount)) : ''}${line('ডেলিভারি (' + esc(o.delivery_method) + ')', Number(o.delivery_fee) ? tk(o.delivery_fee) : 'ফ্রি')}
  <tr><td style="padding-top:6px"><b>মোট (ক্যাশ অন ডেলিভারি)</b></td><td style="text-align:right;padding-top:6px"><b>${tk(o.total)}</b></td></tr></table>
  <h3 style="margin:20px 0 6px">কাস্টমার</h3>
  <p style="margin:0;line-height:1.6">${esc(o.name)}<br><a href="tel:${esc(o.phone)}">${esc(o.phone)}</a>${o.email ? '<br>' + esc(o.email) : ''}<br>${esc(o.address)}, ${esc(o.area)}, ${esc(o.district)}${o.notes ? '<br><i>নোট: ' + esc(o.notes) + '</i>' : ''}</p>
  <p style="margin-top:22px;color:#888;font-size:12px">ড্যাশবোর্ড থেকে অর্ডারটি কনফার্ম করুন: /admin/#orders</p></div>`

  const key = Deno.env.get('RESEND_API_KEY')
  if (!key) return json({ error: 'RESEND_API_KEY secret is not set' }, 500)
  const to = [notify.email, ...String(notify.cc || '').split(',').map((x) => x.trim()).filter(Boolean)]
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: Deno.env.get('MAIL_FROM') || 'BUNON Orders <onboarding@resend.dev>', to, subject, html }),
  })
  const out = await r.json().catch(() => ({}))
  return json(r.ok ? { sent: true, id: out.id } : { error: out }, r.ok ? 200 : 502)
})
