# MetaGuard

Prototipe pemeriksaan mandiri penggunaan AI dalam penulisan akademik (Matriks M1-M4).

## Isi
- `index.html`, `uji-draf.js`: aplikasi web (HTML dan JavaScript biasa, tanpa proses build).
- `api/`: fungsi server untuk Uji Draf mode AI (lihat `api/README.md`).

## Menjalankan tanpa mode AI
Buka `index.html` di browser, atau jalankan `python3 -m http.server` lalu buka http://localhost:8000.

## Memasang mode AI di Vercel
1. Impor repo ini sebagai proyek Vercel.
2. Tambahkan database Redis dari menu Storage (mengisi `REDIS_URL`).
3. Tambahkan environment variable `GEMINI_API_KEY` berisi kunci dari Google AI Studio.
4. Deploy. Jika alamatnya berbeda, ubah `API_VERCEL` dan `connect-src` di `index.html`.

Jangan menaruh kunci API di dalam kode atau repo.
