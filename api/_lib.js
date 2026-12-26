// Alat bersama. File berawalan "_" tidak dijadikan endpoint oleh Vercel.
const crypto = require('crypto');

const ASAL = () => (process.env.ALLOWED_ORIGIN || 'https://aurabungacantika11-ship-it.github.io').replace(/\/$/, '');
const redisUrl = () => process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const redisToken = () => process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
// Di proyek ini kunci tersimpan dengan nama MetaGuard; GEMINI_API_KEY juga dikenali.
const kunciGemini = () => process.env.GEMINI_API_KEY || process.env.MetaGuard;
const siap = () => Boolean(kunciGemini() && (process.env.REDIS_URL || redisUrl() && redisToken()));

// Hanya origin GitHub Pages, atau situs ini sendiri bila halaman dibuka dari vercel.app.
function cors(req, res) {
  const asal = req.headers.origin;
  let boleh = false;
  if (asal === ASAL()) boleh = true;
  else if (asal) { try { boleh = new URL(asal).host === req.headers.host; } catch (e) { boleh = false; } }
  // Permintaan GET dari halaman yang sama tidak membawa header Origin.
  else boleh = req.method === 'GET' && req.headers['sec-fetch-site'] === 'same-origin';
  res.setHeader('Vary', 'Origin');
  res.setHeader('Cache-Control', 'no-store');
  if (boleh && asal) {
    res.setHeader('Access-Control-Allow-Origin', asal);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Max-Age', '600');
  }
  return boleh;
}

// Dua cara sambung: REDIS_URL (integrasi "Redis") atau REST (integrasi Upstash).
let klien;
async function sambungan() {
  if (!klien) {
    const { createClient } = require('redis');
    const c = createClient({ url: process.env.REDIS_URL, socket: { connectTimeout: 3000, reconnectStrategy: false } });
    c.on('error', () => {});
    klien = c.connect().then(() => c);
    c.on('end', () => { klien = null; });
    klien.catch(() => { klien = null; });
  }
  return klien;
}

async function redis(...perintah) {
  if (process.env.REDIS_URL) return (await sambungan()).sendCommand(perintah.map(String));
  const r = await fetch(redisUrl(), {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + redisToken(), 'Content-Type': 'application/json' },
    body: JSON.stringify(perintah),
    signal: AbortSignal.timeout(3000),
  });
  if (!r.ok) throw new Error('redis');
  return (await r.json()).result;
}

// Pembatasan laju. Alamat IP disimpan dalam bentuk hash saja.
async function lewatBatas(req, nama, maks, detik) {
  const ip = req.headers['x-real-ip'] || String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'tanpa-ip';
  const sidik = crypto.createHash('sha256').update(ip + '|' + (process.env.REDIS_URL || redisToken())).digest('hex').slice(0, 24);
  return hitung('laju:' + nama + ':' + sidik, maks, detik);
}
async function hitung(dasar, maks, detik) {
  const kunci = dasar + ':' + Math.floor(Date.now() / 1000 / detik);
  const n = await redis('INCR', kunci);
  if (n === 1) await redis('EXPIRE', kunci, detik);
  return n > maks;
}

// Log hanya status, latensi, dan jumlah token. Tidak pernah isi draf atau pilihan.
// "sebab" berisi kode singkat penyebab kegagalan, tidak pernah isi.
const catat = (ep, status, mulai, token, sebab) =>
  console.log(JSON.stringify({ ep, status, ms: Date.now() - mulai, token: token || 0, sebab }));

function badan(req) {
  try { return typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}; }
  catch (e) { return null; }
}

module.exports = { ASAL, kunciGemini, siap, cors, redis, lewatBatas, hitung, catat, badan };
