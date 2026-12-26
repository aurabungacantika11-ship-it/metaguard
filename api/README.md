# Server AI untuk Uji Draf

Variabel lingkungan di Vercel (Settings → Environment Variables):

| Nama | Wajib | Isi |
|---|---|---|
| `GEMINI_API_KEY` (atau `MetaGuard`) | ya | kunci dari Google AI Studio |
| `REDIS_URL` | salah satu | dari integrasi Redis |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | salah satu | dari integrasi Upstash Redis (`KV_REST_API_URL`/`KV_REST_API_TOKEN` juga dikenali) |
| `ALLOWED_ORIGIN` | tidak | bawaan `https://aurabungacantika11-ship-it.github.io` |
| `GEMINI_MODEL` | tidak | bawaan `gemini-3.1-flash-lite` |
| `BATAS_HARIAN` | tidak | batas draf per hari untuk semua pengguna, bawaan 500 |

Setelah dipasang, isi alamat proyek Vercel pada `API_VERCEL` dan `connect-src` di `index.html`
(tidak perlu bila halaman dibuka dari alamat Vercel itu sendiri).
