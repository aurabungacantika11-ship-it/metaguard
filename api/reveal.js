const { siap, cors, redis, lewatBatas, catat, badan } = require('./_lib');
const JENIS = ['sitasi', 'angka', 'klaim'];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

module.exports = async function reveal(req, res) {
  const mulai = Date.now();
  const jawab = (status, isi) => { catat('reveal', status, mulai); res.status(status).json(isi); };
  if (!cors(req, res)) return jawab(403, { galat: 'Asal permintaan tidak diizinkan.' });
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return jawab(405, { galat: 'Metode tidak didukung.' });
  if (!siap()) return jawab(503, { galat: 'Server AI belum dikonfigurasi.' });
  const b = badan(req);
  // Masukan divalidasi dulu supaya kesalahan format tidak menghanguskan kunci.
  const sah = b && typeof b.draftId === 'string' && UUID.test(b.draftId) && Array.isArray(b.tanda) && b.tanda.length <= 6 &&
    b.tanda.every(t => t && Number.isInteger(t.i) && t.i >= 0 && t.i < 6 && JENIS.includes(t.jenis)) &&
    new Set(b.tanda.map(t => t.i)).size === b.tanda.length;
  if (!sah) return jawab(400, { galat: 'Jawaban tidak sah.' });
  try {
    if (await lewatBatas(req, 'reveal', 10, 60)) return jawab(429, { galat: 'Terlalu banyak permintaan. Coba lagi sebentar lagi.' });
    // GETDEL: kunci diambil sekaligus dihapus, sehingga hanya bisa dibuka sekali.
    const mentah = await redis('GETDEL', 'draft:' + b.draftId);
    if (!mentah) return jawab(410, { galat: 'Kunci sudah dibuka atau kedaluwarsa.' });
    const kunci = JSON.parse(mentah);
    const pilih = new Map(b.tanda.map(t => [t.i, t.jenis]));
    const hasil = { ditemukan: [], terlewat: [], alarm: [] };
    kunci.forEach((k, i) => {
      if (k.salah !== 'tidak') {
        const x = { i, jenis: k.salah, penjelasan: k.penjelasan };
        if (pilih.has(i)) hasil.ditemukan.push({ ...x, dipilih: pilih.get(i) }); else hasil.terlewat.push(x);
      } else if (pilih.has(i)) hasil.alarm.push({ i, dipilih: pilih.get(i) });
    });
    return jawab(200, hasil);
  } catch (e) {
    return jawab(500, { galat: 'Server sedang bermasalah.' });
  }
};
