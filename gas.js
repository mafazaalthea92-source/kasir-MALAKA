function isValidGasExecUrl(url) {
  return /^https:\/\/script\.google\.com\/macros\/s\/.+\/exec(\?.*)?$/i.test(String(url || '').trim());
}
module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (req.method === 'OPTIONS') { res.status(204).end(); return; }
  const gasUrl = String(process.env.GAS_API_URL || '').trim().replace(/\/macros\/u\/\d+\/s\//i, '/macros/s/');
  if (req.method === 'GET' && req.query && req.query.action === 'ping' && req.query.fast === '1') {
    res.status(200).send(JSON.stringify({ ok: true, mode: 'vercel-proxy', configured: isValidGasExecUrl(gasUrl) }));
    return;
  }
  if (!isValidGasExecUrl(gasUrl)) {
    res.status(503).send(JSON.stringify({ ok: false, code: 'NO_BACKEND', error: 'Environment Variable GAS_API_URL belum diatur atau tidak valid di Vercel.' }));
    return;
  }
  try {
    let upstreamRes;
    if (req.method === 'GET') {
      const params = new URLSearchParams();
      if (req.query) {
        Object.keys(req.query).forEach((key) => {
          if (key !== 'fast' && req.query[key] !== undefined) params.append(key, String(req.query[key]));
        });
      }
      const sep = gasUrl.includes('?') ? '&' : '?';
      upstreamRes = await fetch(gasUrl + sep + params.toString(), { method: 'GET', redirect: 'follow' });
    } else if (req.method === 'POST') {
      const bodyStr = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
      upstreamRes = await fetch(gasUrl, { method: 'POST', redirect: 'follow', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: bodyStr });
    } else {
      res.status(405).send(JSON.stringify({ ok: false, error: 'Method tidak didukung.' }));
      return;
    }
    const rawText = await upstreamRes.text();
    try {
      res.status(200).send(JSON.stringify(JSON.parse(rawText)));
    } catch (parseErr) {
      res.status(502).send(JSON.stringify({ ok: false, error: 'Google Apps Script tidak mengembalikan JSON valid. Pastikan deploy diatur Anyone.' }));
    }
  } catch (err) {
    res.status(502).send(JSON.stringify({ ok: false, error: 'Proxy gagal menghubungi Google Apps Script: ' + (err && err.message ? err.message : String(err)) }));
  }
};