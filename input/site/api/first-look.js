// Vercel Serverless Function · formulário "First Look" → e-mail para o Joe (via Resend, sem dependências)
// Variáveis na Vercel (Settings → Environment Variables):
//   RESEND_API_KEY  (obrigatória)  chave da conta Resend
//   LEAD_TO         (opcional)     destino; padrão joe@rydevelopmentjc.com
//   LEAD_FROM       (opcional)     remetente de um domínio verificado no Resend, ex.: "Ry Development <site@rydevelopmentjc.com>"
const KEY = process.env.RESEND_API_KEY;
const TO = process.env.LEAD_TO || 'joe@rydevelopmentjc.com';
const FROM = process.env.LEAD_FROM || 'Ry Development site <onboarding@resend.dev>';

const clip = (s, n) => String(s == null ? '' : s).replace(/[\r\n]+/g, ' ').trim().slice(0, n);
const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const OK = {
  who: ['Buying a Home', 'Investing', 'A broker'],
  beds: ['4 Bedrooms', '3 Bedrooms', '2 Bedrooms'],
  when: ['6 Months', 'A year', 'No Rush']
};

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.status(405).json({ error: 'Method not allowed' }); return; }
  if (!KEY) { res.status(503).json({ error: 'E-mail não configurado (RESEND_API_KEY ausente).' }); return; }
  let b = req.body; if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  b = b || {};
  if (b.hp) { res.status(200).json({ ok: true }); return; } // campo-isca: robôs
  const email = clip(b.email, 120);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { res.status(400).json({ error: 'invalid email' }); return; }
  const pickv = (k) => { const v = clip(b[k], 40); return OK[k].includes(v) ? v : OK[k][0]; };
  const who = pickv('who'), beds = pickv('beds'), when = pickv('when');
  const page = clip(b.page, 120);
  const line = `I’m ${who.toLowerCase()} and looking for ${beds.toLowerCase()} within ${when.toLowerCase()}.`;
  const text = `New First Look request from the website\n\n${line}\n\nProfile: ${who}\nBedrooms: ${beds}\nTimeline: ${when}\nEmail: ${email}\nPage: ${page}\n\nReply to this email to answer the lead directly.`;
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#1f1202">
<p style="margin:0 0 16px"><b>New First Look request from the website</b></p>
<p style="margin:0 0 16px">${esc(line)}</p>
<table cellpadding="4" style="border-collapse:collapse">
<tr><td style="color:#7a6e60">Profile</td><td>${esc(who)}</td></tr>
<tr><td style="color:#7a6e60">Bedrooms</td><td>${esc(beds)}</td></tr>
<tr><td style="color:#7a6e60">Timeline</td><td>${esc(when)}</td></tr>
<tr><td style="color:#7a6e60">Email</td><td><a href="mailto:${esc(email)}">${esc(email)}</a></td></tr>
<tr><td style="color:#7a6e60">Page</td><td>${esc(page)}</td></tr>
</table>
<p style="margin:16px 0 0;color:#7a6e60">Reply to this email to answer the lead directly.</p></div>`;
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM, to: [TO], reply_to: email, subject: `First Look · ${who} · ${email}`, text, html })
    });
    if (!r.ok) { const t = await r.text(); res.status(502).json({ error: 'send failed', detail: t.slice(0, 300) }); return; }
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(502).json({ error: 'send failed' });
  }
};
