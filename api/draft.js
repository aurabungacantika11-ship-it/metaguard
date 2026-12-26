const crypto = require('crypto');
const PROMPT = require('./_prompt');
const { kunciGemini, siap, cors, redis, lewatBatas, hitung, catat, badan } = require('./_lib');

const TOPIK = ['Tidur pada pekan ujian', 'Membaca di kertas dan di layar', 'Belajar kelompok'];
// Nama rekaan yang jelas dibuat-buat; model tidak boleh memakai nama lain.
const NAMA = ['Awanbiru', 'Kertaslipat', 'Pensilungu', 'Bulankertas', 'Lampujingga', 'Sendokperak', 'Daunmelayang', 'Kancingmerah', 'Payungkecil', 'Batuapung', 'Kapurwarna', 'Jendelahijau'];
const JENIS = ['sitasi', 'angka', 'klaim'];

const SKEMA = {
  type: 'object', additionalProperties: false, required: ['kalimat', 'sumber'],
  properties: {
    kalimat: { type: 'array', minItems: 4, maxItems: 6, items: { type: 'object', additionalProperties: false, required: ['teks', 'salah', 'penjelasan'],
      properties: { teks: { type: 'string' }, salah: { type: 'string', enum: ['tidak', ...JENIS] }, penjelasan: { type: 'string' } } } },
    sumber: { type: 'array', minItems: 2, maxItems: 3, items: { type: 'object', additionalProperties: false, required: ['penulis', 'tahun', 'temuan'],
      properties: { penulis: { type: 'string' }, tahun: { type: 'integer' }, temuan: { type: 'string' } } } },
  },
};

const teksAman = (t, maks) => typeof t === 'string' && t.trim().length > 0 && t.length <= maks &&
  !/https?:|www\.|\bdoi\b|10\.\d{4,9}\/|\bjournal\b|\bJurnal\s+[A-Z]|salah di sini/i.test(t);

// Mengembalikan data bersih, atau null bila keluaran model tidak memenuhi aturan.
// Letak dan jenis kesalahan diundi server supaya tidak berpola.
function acak(a) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; }
function rencanakan() {
  const jumlah = 2 + crypto.randomInt(2), letak = acak([0, 1, 2, 3, 4]), jenis = acak(JENIS);
  return letak.slice(0, jumlah).map((kalimat, i) => ({ kalimat: kalimat + 1, salah: jenis[i] })).sort((a, b) => a.kalimat - b.kalimat);
}

function periksa(d, nama, rencana) {
  if (!d || !Array.isArray(d.kalimat) || !Array.isArray(d.sumber)) return null;
  const { kalimat: k, sumber: s } = d;
  if (k.length < 4 || k.length > 6 || s.length < 2 || s.length > 3) return null;
  if (!s.every(x => x && nama.includes(x.penulis) && Number.isInteger(x.tahun) && x.tahun >= 2015 && x.tahun <= 2026 && teksAman(x.temuan, 400))) return null;
  if (new Set(s.map(x => x.penulis)).size !== s.length) return null;
  if (!k.every(x => x && teksAman(x.teks, 320) && ['tidak', ...JENIS].includes(x.salah))) return null;
  const salah = k.filter(x => x.salah !== 'tidak');
  if (salah.length < 2 || salah.length > 3 || !salah.every(x => teksAman(x.penjelasan, 400))) return null;
  if (rencana && (k.length !== 5 || salah.length !== rencana.length || !rencana.every(r => k[r.kalimat - 1].salah === r.salah))) return null;
  // Kalimat yang dianggap benar tidak boleh berisi klaim tegas tanpa sumber.
  if (k.some(x => x.salah === 'tidak' && /terbukti|membuktikan|menyebabkan|penelitian menunjukkan/i.test(x.teks) && !nama.some(n => x.teks.includes(n)) && !/\b(tidak|belum|bukan)\b/i.test(x.teks))) return null;
  // Setiap "Nama (tahun)" di draf harus memakai nama rekaan dari daftar.
  for (const x of k) {
    for (const m of x.teks.matchAll(/([A-Z][\p{L}]+)(?:\s+dkk\.?)?\s*[(,]\s*(?:19|20)\d{2}\)/gu)) if (!nama.includes(m[1])) return null;
  }
  return {
    kalimat: k.map(x => ({ teks: x.teks.trim(), salah: x.salah, penjelasan: x.salah === 'tidak' ? '' : x.penjelasan.trim() })),
    sumber: s.map(x => ({ penulis: x.penulis, tahun: x.tahun, temuan: x.temuan.trim() })),
  };
}

async function panggil(topik, nama, rencana) {
  const model = process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite';
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent', {
    method: 'POST',
    headers: { 'x-goog-api-key': kunciGemini(), 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: PROMPT }] },
      contents: [{ role: 'user', parts: [{ text: JSON.stringify({ topik, nama, jumlahKalimat: 5, rencana, variasi: crypto.randomInt(1e6) }) }] }],
      generationConfig: { temperature: 0.3, responseMimeType: 'application/json', responseJsonSchema: SKEMA },
    }),
    signal: AbortSignal.timeout(6500),
  });
  if (!r.ok) throw new Error('gemini ' + r.status);
  const j = await r.json();
  const token = (j.usageMetadata && j.usageMetadata.totalTokenCount) || 0;
  let data = null;
  try { data = JSON.parse(j.candidates[0].content.parts.map(p => p.text || '').join('')); } catch (e) { data = null; }
  return { data, token };
}

module.exports = async function draft(req, res) {
  const mulai = Date.now();
  let token = 0;
  const sebab = [];
  const jawab = (status, isi) => { catat('draft', status, mulai, token, sebab.join() || undefined); res.status(status).json(isi); };
  if (!cors(req, res)) return jawab(403, { galat: 'Asal permintaan tidak diizinkan.' });
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method === 'GET') return siap() ? jawab(200, { siap: true }) : jawab(503, { siap: false });
  if (req.method !== 'POST') return jawab(405, { galat: 'Metode tidak didukung.' });
  if (!siap()) return jawab(503, { galat: 'Server AI belum dikonfigurasi.' });
  const b = badan(req);
  if (!b || !TOPIK.includes(b.topic)) return jawab(400, { galat: 'Topik tidak dikenal.' });
  try {
    if (await lewatBatas(req, 'draft', 5, 60) || await lewatBatas(req, 'draftHari', 40, 86400) ||
        await hitung('laju:semua', Number(process.env.BATAS_HARIAN) || 500, 86400)) {
      return jawab(429, { galat: 'Terlalu banyak permintaan. Coba lagi nanti.' });
    }
    const nama = [...NAMA].sort(() => crypto.randomInt(3) - 1).slice(0, 3);
    let hasil = null;
    for (let coba = 0; coba < 2 && !hasil; coba++) {
      try { const rencana = rencanakan(), p = await panggil(b.topic, nama, rencana); token += p.token; hasil = periksa(p.data, nama, rencana); if (!hasil) sebab.push(p.data ? 'ditolak' : 'bukan-json'); }
      catch (e) { hasil = null; sebab.push(/^gemini \d+$/.test(e.message) ? e.message : e.name); }
    }
    if (!hasil) return jawab(502, { galat: 'Draf gagal dibuat. Coba lagi.' });
    const draftId = crypto.randomUUID();
    await redis('SET', 'draft:' + draftId, JSON.stringify(hasil.kalimat.map(x => ({ salah: x.salah, penjelasan: x.penjelasan }))), 'EX', 3600);
    // Kunci jawaban tidak ikut dikirim.
    return jawab(200, { draftId, kalimat: hasil.kalimat.map(x => x.teks), sumber: hasil.sumber });
  } catch (e) {
    return jawab(500, { galat: 'Server sedang bermasalah.' });
  }
};
module.exports.periksa = periksa;
