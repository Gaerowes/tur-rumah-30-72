# New Puri Kencana Regency

Website pemasaran dan tur 3D rumah tipe 30/72. HTML, CSS, dan JavaScript biasa, tanpa proses build.

## Menjalankan

```bash
python3 -m http.server 8000
```

Buka http://localhost:8000. Membuka `index.html` langsung dengan klik dua kali juga bisa.

## Struktur

| Berkas | Isi |
| --- | --- |
| `index.html` | Website utama |
| `tur.html` | Tur 3D; bisa dibuka sendiri, dan ditampilkan sebagai lapisan layar penuh di website |
| `assets/js/data.js` | Harga, angsuran, spesifikasi, dan kontak dari katalog v2 |
| `assets/js/main.js` | Navigasi, rincian tipe, simulasi, siteplan, form survei, pembuka tur |
| `assets/js/viewer.js` | Zoom dan geser gambar, lightbox |
| `assets/js/tour.js` | Mesin tur (Three.js r128) |
| `assets/tour/model-30-72.js` | Geometri dan material rumah dari prototipe asli |
| `assets/vendor/` | Three.js r128, disimpan lokal supaya tidak bergantung pada CDN |

## Mengubah harga

Spesifikasi di tabel perbandingan ditulis langsung di `index.html`; samakan dengan `data.js` bila berubah.

Ubah di `assets/js/data.js`; kartu, tabel, simulasi, dan rincian ikut berubah. Samakan juga teks cadangan di `index.html` dan panel info di `tur.html`.

## Tautan langsung ke tur

`tur.html#3d` (tanpa atap), `#360` (mulai dari carport), `#denah`, `#terpandu`, `#ruang-tengah`, `#ruang-kdepan`, `#ruang-kbelakang`, `#ruang-mandi`, `#ruang-dapur`, `#ruang-taman`.
