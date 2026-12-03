# Pantau Sendangmulyo — Transparansi Anggaran Kelurahan

Prototipe web statis **5 layar utama** untuk Proyek Akhir Mata Kuliah **Komputer dan Masyarakat** (S1 Teknik Informatika, FMIPA, Universitas Negeri Semarang, Semester Gasal 2026/2027) dengan studi kasus **Kelurahan Sendangmulyo, Kecamatan Tembalang, Kota Semarang**.

## Cara Membuka Prototipe
1. Clone repositori ini atau unduh foldernya:
   ```powershell
   git clone https://github.com/Junggerhut/Komas-project.git
   cd Komas-project
   ```
2. Klik dua kali file `index.html` untuk langsung membukanya di browser (tidak memerlukan XAMPP, database, atau server tambahan).
3. Untuk menayangkan secara online secara gratis, aktifkan **GitHub Pages** pada tab **Settings → Pages** (Branch: `main`, folder: `/ (root)`).

## 5 Layar Utama
1. **Ringkasan Anggaran (`#ringkasan`)**: Total pagu anggaran, realisasi terserap (`%`), sisa anggaran, grafik perbandingan pagu vs realisasi per bidang, serta rekap status pelaksanaan.
2. **Daftar Kegiatan & Musrenbang (`#kegiatan`)**: Tabel program pembangunan & pemberdayaan Kelurahan Sendangmulyo dengan filter Bidang, Status (*Selesai*, *Sedang berjalan*, *Direncanakan*), dan pencarian kata kunci/RW.
3. **Detail Realisasi Kegiatan (`#detail/<id>`)**: Halaman penuh (bukan modal) yang menampilkan sumber anggaran, wilayah RW umum, progres fisik, catatan pelaksanaan, dan rincian pos biaya contoh.
4. **Tanya & Aspirasi Warga (`#aspirasi`)**: Form pertanyaan/usulan warga tanpa kolom NIK, nama pribadi, nomor telepon, maupun alamat rumah, dilengkapi validasi otomatis yang menolak angka 16 digit (NIK) + daftar tanya jawab publik dengan tombol lihat/sembunyikan tanggapan kelurahan.
5. **Simulasi Admin Kelurahan (`#admin`)**: Halaman simulasi bagi pengelola kelurahan untuk memperbarui status, progres, dan realisasi kegiatan serta menjawab pertanyaan warga secara langsung (tersimpan di `localStorage`) disertai tombol reset data contoh.

## Arsitektur Kode & Pengujian
- `index.html` & `css/style.css`: Antarmuka responsif 5 layar berbasis hash routing.
- `js/budget-store.js`: Modul domain terpusat dengan *adapter* penyimpanan terinjeksi agar perhitungan anggaran, filter, dan validasi pelindungan data (anti-NIK) dapat diuji terpisah.
- `js/app.js`: Lapisan pengendali UI.
- `tests/store.test.js`: Uji otomatis Node.js (`node tests/store.test.js`).

## Catatan Data Contoh & Pelindungan Data
Seluruh nominal dan rincian kegiatan pada prototipe ini adalah **data contoh simulasi TA 2026** (bukan dokumen DPA resmi) dan tidak menampilkan data pribadi warga (NIK, alamat rumah, maupun foto wajah).
