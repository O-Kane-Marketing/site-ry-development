// Vercel Serverless Function · comentários compartilhados (Upstash Redis via REST, sem dependências)
const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

async function redis(cmd) {
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd)
  });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(j.error || 'redis ' + r.status);
  return j.result;
}

const clip = (s, n) => String(s == null ? '' : s).slice(0, n);
function clean(c) {
  if (!c || typeof c !== 'object' || !c.id || !c.sel || !c.text) return null;
  return {
    id: clip(c.id, 40), page: clip(c.page, 60), sel: clip(c.sel, 600),
    fx: Math.max(0, Math.min(1, +c.fx || 0)), fy: Math.max(0, Math.min(1, +c.fy || 0)),
    name: clip(c.name, 60), text: clip(c.text, 2000), ts: +c.ts || Date.now(), done: !!c.done,
    replies: (Array.isArray(c.replies) ? c.replies : []).slice(0, 100).map(r => ({ name: clip(r.name, 60), text: clip(r.text, 2000), ts: +r.ts || Date.now() }))
  };
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_ || !TOKEN) { res.status(503).json({ error: 'Banco não configurado (variáveis do Upstash/KV ausentes).' }); return; }
  try {
    const q = req.query || {};
    let body = req.body; if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
    body = body || {};
    const site = clip(q.site || body.site || 'default', 80);
    const key = 'ryc:' + site;

    if (req.method === 'GET') {
      const flat = (await redis(['HGETALL', key])) || [];
      const out = [];
      for (let i = 1; i < flat.length; i += 2) { try { out.push(JSON.parse(flat[i])); } catch (e) {} }
      out.sort((a, b) => a.ts - b.ts);
      res.status(200).json(out); return;
    }
    if (req.method === 'POST') {
      const c = clean(body.comment); if (!c) { res.status(400).json({ error: 'comentário inválido' }); return; }
      if ((await redis(['HLEN', key])) > 3000) { res.status(429).json({ error: 'limite atingido' }); return; }
      await redis(['HSET', key, c.id, JSON.stringify(c)]);
      res.status(200).json({ ok: true }); return;
    }
    if (req.method === 'DELETE') {
      const id = clip(q.id || body.id, 40); if (!id) { res.status(400).json({ error: 'id ausente' }); return; }
      await redis(['HDEL', key, id]); res.status(200).json({ ok: true }); return;
    }
    res.status(405).json({ error: 'método não permitido' });
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) });
  }
};
