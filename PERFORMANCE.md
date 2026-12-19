# Web Performance Audit — Nexxa

**Weekly Project Day 40 — Full Stack Web Development Batch 13**

## 1. Ruang Lingkup

Nexxa merupakan aplikasi marketplace berbasis React dan Vite yang dikembangkan pada Weekly Project Day 35. Audit performa pada Day 40 berfokus pada halaman katalog utama (`/`), yang menampilkan hero, kategori, dan daftar produk. Halaman ini dipilih karena menjadi titik awal interaksi pengguna dengan katalog.

Hasil audit awal menunjukkan bahwa Nexxa telah memiliki performa yang baik, dengan median skor Lighthouse Performance sebesar 99 pada Mobile dan 100 pada Desktop. Meskipun demikian, masih terdapat beberapa aspek yang dapat dioptimalkan, terutama pada prioritas pemuatan gambar utama, ukuran JavaScript yang dimuat saat halaman pertama kali diakses, serta konfigurasi `robots.txt`. Hasil optimasi dievaluasi melalui perbandingan metrik sebelum dan sesudah implementasi, disertai pengujian fungsionalitas, aksesibilitas, dan SEO.

## 2. Kondisi dan Metode Pengujian

| Aspek                     | Kondisi                                                                                                                                               |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Baseline                  | [911cecafab48953a733b159bb85429ce5244fcef](https://github.com/arifhabibiee/weekly-project-fwd-day-35/commit/911cecafab48953a733b159bb85429ce5244fcef) |
| Commit implementasi akhir |                                                                                                                                                       |
| URL audit                 | `http://127.0.0.1:4173/` (production preview lokal)                                                                                                   |
| Route dan aksi            | `/`, membuka halaman katalog dari awal tanpa interaksi selama audit                                                                                   |
| Identitas sesi            | Guest (belum login), Chrome Incognito                                                                                                                 |
| Data                      | Katalog Nexxa dengan sumber data Fake Store API; pengujian menggunakan halaman katalog sebagai guest                                                  |
| Sistem                    | Windows 11, Chrome 159.0.0.0                                                                                                                          |
| Tool                      | Chrome DevTools Lighthouse 13.6.0, mode Navigation                                                                                                    |
| Build                     | Production build Vite 7.3.8, Node.js 24.21.0, npm 11.19.0                                                                                             |
| Kategori                  | Performance, Accessibility, Best Practices, SEO                                                                                                       |
| Storage                   | Reset storage diaktifkan selama audit                                                                                                                 |
| Throttling                | Simulated throttling                                                                                                                                  |
| Waktu baseline            | 18 Desember 2026                                                                                                                                      |
| Waktu pengukuran ulang    | 19 Desember 2026                                                                                                                                      |

Mobile digunakan sebagai profil utama, sedangkan Desktop merupakan pengukuran tambahan. Median dihitung secara terpisah untuk setiap profil agar perbedaan konfigurasi perangkat tidak mencampurkan hasil pengujian.

| Pengaturan Lighthouse |       Mobile |     Desktop |
| --------------------- | -----------: | ----------: |
| RTT simulasi          |       150 ms |       40 ms |
| Throughput simulasi   | 1.638,4 Kbps | 10.240 Kbps |
| CPU slowdown          |           4× |          1× |
| Form factor           |       Mobile |     Desktop |

Setiap profil memiliki tiga pengukuran before dan tiga pengukuran after. Audit menggunakan production preview Vite agar JavaScript dan aset yang diukur berasal dari hasil build, bukan development server. Seluruh pengujian dilakukan secara lokal; hasilnya tidak merepresentasikan performa jaringan atau infrastruktur hosting publik.

Laporan JSON mencatat bahwa screen emulation Lighthouse dinonaktifkan. Lebar elemen hero pada Mobile konsisten 380 px, sedangkan pada Desktop terukur 1.009 px sebelum optimasi dan 950 px setelah optimasi. Perbedaan viewport tersebut menjadi keterbatasan perbandingan Desktop.

### Langkah reproduksi

1. Jalankan pengujian pada masing-masing revisi kode (baseline dan versi optimasi) menggunakan konfigurasi build dan pengaturan Lighthouse yang sama.
2. Instal dependensi dari lockfile, buat production build, lalu jalankan server preview:

   ```powershell
   npm ci
   npm run build
   npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
   ```

3. Buka `http://127.0.0.1:4173/` di Chrome Incognito sebagai guest. Pastikan tidak ada aplikasi lain yang membebani perangkat secara berlebihan.
4. Buka DevTools → Lighthouse. Pilih Navigation, Mobile, keempat kategori audit, dan Clear storage. Pertahankan konfigurasi yang sama pada baseline dan versi optimasi.
5. Jalankan audit tiga kali pada setiap versi, lalu simpan laporan HTML dan JSON. Ulangi untuk Desktop sebagai pengukuran tambahan. Gunakan ukuran viewport yang sama ketika mereproduksi audit.
6. Catat LCP, CLS, dan TBT setiap pengukuran. Hitung median dari tiga nilai mentah setiap kondisi dan selisih median akhir terhadap median awal.

## 3. Temuan Audit dan Perbaikan

### 3.1 Gambar utama terlambat ditemukan

Pada [laporan Mobile before-1](docs/lighthouse/mobile/before-1.html), temuan _LCP request discovery_ menunjukkan bahwa gambar `/images/nexxa-hero.webp` belum dapat ditemukan pada dokumen awal dan belum memiliki petunjuk prioritas tinggi. Gambar ini merupakan elemen LCP (Largest Contentful Paint), yaitu elemen konten terbesar yang terlihat ketika halaman dimuat. Gambar tidak menggunakan lazy loading, tetapi browser baru dapat menemukan elemen tersebut setelah React merender halaman.

Saya menerapkan preload gambar utama khusus pada route katalog di `index.html`, serta menambahkan atribut `fetchPriority="high"` pada elemen gambar di `src/components/CatalogHero.jsx`.

```html
<script>
  if (window.location.pathname === "/") {
    const heroPreload = document.createElement("link");
    heroPreload.rel = "preload";
    heroPreload.as = "image";
    heroPreload.href = "/images/nexxa-hero.webp";
    heroPreload.fetchPriority = "high";
    document.head.appendChild(heroPreload);
  }
</script>
```

Preload mempercepat penemuan gambar sebelum render React selesai. Kondisi route digunakan agar gambar katalog tidak ikut dimuat saat membuka halaman Login atau halaman lain secara langsung. Ukuran dan tampilan gambar tidak diubah.

Pemeriksaan LCP request discovery lulus pada seluruh enam laporan after. Median waktu mulai request gambar pada Mobile turun dari 127,33 ms menjadi 46,23 ms (sekitar 63,7% lebih awal), dan pada Desktop dari 141,57 ms menjadi 58,41 ms. Ukuran transfer gambar tetap 33.200 byte. Angka tersebut berasal dari Network requests dalam laporan Lighthouse JSON; angka ini bukan durasi pengunduhan gambar.

### 3.2 JavaScript awal memuat halaman yang belum diperlukan

Pada baseline, semua komponen halaman diimpor secara langsung melalui `src/App.jsx`. Akibatnya, kode Login, Register, detail produk, dan halaman seller ikut berada dalam bundle awal walaupun pengguna hanya membuka katalog. Hal ini menambah ukuran JavaScript yang perlu dimuat pada kunjungan pertama.

Route-based code splitting diterapkan pada `src/App.jsx` menggunakan `React.lazy()` dan `Suspense`. Halaman Home tetap diimpor langsung karena menjadi route utama, sedangkan ProductDetail, Login, Register, ManageProducts, Users, dan UserDetail dimuat ketika diperlukan. Suspense menampilkan status `Loading page...` selama komponen route dimuat; Header, Footer, dan mekanisme pemeriksaan akses seller tetap dipertahankan.

| Ukuran bundle awal       |    Before |     After |   Selisih |
| ------------------------ | --------: | --------: | --------: |
| JavaScript (hasil build) | 316,41 kB | 294,83 kB | −21,58 kB |
| JavaScript (gzip)        |  97,15 kB |  93,13 kB |  −4,02 kB |
| CSS (hasil build)        |  32,17 kB |  32,17 kB |      0 kB |

Bundle JavaScript awal berkurang sekitar 6,82%. Kode halaman lain tidak dihapus, melainkan dipisahkan ke chunk yang dimuat sesuai route. Konsekuensinya, kunjungan pertama ke halaman lain dapat membutuhkan request tambahan.

### 3.3 Validitas robots.txt

Audit SEO pada baseline menunjukkan 19 kesalahan sintaks robots.txt. Laporan memperlihatkan bahwa permintaan tersebut menerima HTML aplikasi, bukan aturan crawler, karena belum tersedia file robots.txt yang sebenarnya pada production preview.

File `public/robots.txt` ditambahkan ke direktori `public` agar Vite menyalinnya ke root production build dengan aturan berikut:

```text
User-agent: *
Disallow: /manage-products
Disallow: /users
```

Aturan ini tidak membatasi akses crawler ke katalog publik, tetapi meminta crawler untuk tidak merayapi halaman pengelolaan produk dan pengguna. File `robots.txt` bukan mekanisme autentikasi atau keamanan. Akses halaman seller tetap ditangani oleh mekanisme protected route aplikasi.

Hasilnya, audit robots.txt lulus dan skor SEO meningkat dari 92 menjadi 100 pada seluruh pengukuran after.

### 3.4 Identitas input pencarian pengguna

Pemeriksaan regresi menemukan peringatan DevTools pada input pencarian pengguna yang tidak memiliki atribut `id` atau `name`. Atribut `id="user-search"` dan `name="userSearch"` ditambahkan pada `src/pages/Users.jsx` untuk melengkapi identitas field. Perubahan ini tidak mengubah logika pencarian.

### Ringkasan file yang diubah

| File                             | Perubahan                                     |
| -------------------------------- | --------------------------------------------- |
| `index.html`                     | Preload gambar utama khusus route katalog     |
| `src/components/CatalogHero.jsx` | Prioritas tinggi untuk gambar LCP             |
| `src/App.jsx`                    | Lazy loading halaman selain Home dan Suspense |
| `src/pages/Users.jsx`            | Penambahan identitas input pencarian          |
| `public/robots.txt`              | Aturan crawler yang valid                     |

## 4. Hasil Pengukuran

LCP menyatakan waktu tampilnya konten terbesar. CLS (Cumulative Layout Shift) menunjukkan pergeseran tata letak dan tidak memiliki satuan. TBT (Total Blocking Time) menunjukkan total waktu main thread terblokir oleh tugas panjang selama pemuatan halaman. Nilai yang lebih rendah umumnya lebih baik untuk ketiga metrik ini.

### 4.1 Mobile — profil utama

| Audit                                                                                           | LCP (ms) |      CLS | TBT (ms) | Performance | Accessibility | Best Practices | SEO |
| ----------------------------------------------------------------------------------------------- | -------: | -------: | -------: | ----------: | ------------: | -------------: | --: |
| [before-1](docs/lighthouse/mobile/before-1.html) · [JSON](docs/lighthouse/mobile/before-1.json) |  2211.14 | 0.036917 |    52.00 |          99 |           100 |            100 |  92 |
| [before-2](docs/lighthouse/mobile/before-2.html) · [JSON](docs/lighthouse/mobile/before-2.json) |  2198.57 | 0.031620 |    42.00 |          99 |           100 |            100 |  92 |
| [before-3](docs/lighthouse/mobile/before-3.html) · [JSON](docs/lighthouse/mobile/before-3.json) |  2192.52 | 0.047439 |    60.50 |          99 |           100 |            100 |  92 |
| [after-1](docs/lighthouse/mobile/after-1.html) · [JSON](docs/lighthouse/mobile/after-1.json)    |  1980.96 | 0.036917 |    47.00 |          99 |           100 |            100 | 100 |
| [after-2](docs/lighthouse/mobile/after-2.html) · [JSON](docs/lighthouse/mobile/after-2.json)    |  2130.40 | 0.005297 |    22.00 |          99 |           100 |            100 | 100 |
| [after-3](docs/lighthouse/mobile/after-3.html) · [JSON](docs/lighthouse/mobile/after-3.json)    |  2126.30 | 0.035599 |    18.50 |          99 |           100 |            100 | 100 |

| Metrik   | Median before | Median after | Selisih (after − before) | Perubahan |
| -------- | ------------: | -----------: | -----------------------: | --------: |
| LCP (ms) |       2198.57 |      2126.30 |                   -72.27 |    -3.29% |
| CLS      |      0.036917 |     0.035599 |                -0.001318 |    -3.57% |
| TBT (ms) |         52.00 |        22.00 |                   -30.00 |   -57.69% |

### 4.2 Desktop — profil tambahan

| Audit                                                                                                                     | LCP (ms) |      CLS | TBT (ms) | Performance | Accessibility | Best Practices | SEO |
| ------------------------------------------------------------------------------------------------------------------------- | -------: | -------: | -------: | ----------: | ------------: | -------------: | --: |
| [desktop-before-1](docs/lighthouse/desktop/desktop-before-1.html) · [JSON](docs/lighthouse/desktop/desktop-before-1.json) |   522.45 | 0.004262 |     0.00 |         100 |           100 |            100 |  92 |
| [desktop-before-2](docs/lighthouse/desktop/desktop-before-2.html) · [JSON](docs/lighthouse/desktop/desktop-before-2.json) |   522.82 | 0.004235 |     0.00 |         100 |           100 |            100 |  92 |
| [desktop-before-3](docs/lighthouse/desktop/desktop-before-3.html) · [JSON](docs/lighthouse/desktop/desktop-before-3.json) |   530.55 | 0.004235 |     0.00 |         100 |           100 |            100 |  92 |
| [desktop-after-1](docs/lighthouse/desktop/desktop-after-1.html) · [JSON](docs/lighthouse/desktop/desktop-after-1.json)    |   491.07 | 0.004422 |     0.00 |         100 |           100 |            100 | 100 |
| [desktop-after-2](docs/lighthouse/desktop/desktop-after-2.html) · [JSON](docs/lighthouse/desktop/desktop-after-2.json)    |   498.88 | 0.004392 |     0.00 |         100 |           100 |            100 | 100 |
| [desktop-after-3](docs/lighthouse/desktop/desktop-after-3.html) · [JSON](docs/lighthouse/desktop/desktop-after-3.json)    |   500.73 | 0.004392 |     0.00 |         100 |           100 |            100 | 100 |

| Metrik   | Median before | Median after | Selisih (after − before) |      Perubahan |
| -------- | ------------: | -----------: | -----------------------: | -------------: |
| LCP (ms) |        522.82 |       498.88 |                   -23.95 |         -4.58% |
| CLS      |      0.004235 |     0.004392 |                +0.000157 |         +3.71% |
| TBT (ms) |          0.00 |         0.00 |                    +0.00 | — (baseline 0) |

Median dihitung secara terpisah untuk setiap metrik. Persentase dihitung dari nilai yang belum dibulatkan. Selisih negatif menunjukkan penurunan nilai; selisih positif menunjukkan kenaikan.

### 4.3 Interpretasi

Pada Mobile, median LCP turun sekitar 72,27 ms (3,29%) dan median TBT turun 30 ms (57,69%). Median CLS juga sedikit membaik. Skor Performance tetap 99, sehingga manfaat optimasi lebih terlihat pada metrik individual dan waktu penemuan gambar daripada skor gabungan.

Pada Desktop, median LCP turun sekitar 23,95 ms, TBT tetap 0 ms, dan CLS naik sedikit dari sekitar 0,004235 menjadi 0,004392. Kenaikan CLS tersebut kecil dan masih jauh di bawah 0,1. Skor Performance tetap 100. Dengan kondisi awal Desktop yang sangat baik, perubahan skor keseluruhan memang terbatas.

Skor Accessibility dan Best Practices tetap 100 di kedua profil. SEO meningkat 8 poin, dari 92 menjadi 100.

Hasil Lighthouse menunjukkan variasi antar-pengukuran. Sebagai contoh, LCP Mobile setelah optimasi berada pada rentang 1.980,96–2.130,40 ms. Beban perangkat dan respons jaringan dapat memengaruhi hasil, termasuk respons API eksternal yang tidak dikendalikan oleh aplikasi. Pengukuran dilakukan pada hari yang berbeda, dengan median indeks benchmark CPU Mobile berubah dari 2.077 menjadi 1.952,5.

Konfigurasi profil Desktop tetap sama, tetapi lebar render hero berbeda antara kedua kondisi. Oleh karena itu, hasil Desktop digunakan sebagai indikasi tambahan dan tidak memiliki tingkat keterbandingan viewport yang sama dengan Mobile. Pengukuran akhir juga mencakup seluruh perubahan sekaligus, sehingga kontribusi setiap optimasi terhadap perubahan LCP tidak dapat dipisahkan dari data ini.

## 5. Pemeriksaan Fungsi, Aksesibilitas, dan SEO

Pengujian manual dilakukan pada production preview sesudah perubahan.

| Pemeriksaan            | Cara uji                                 | Hasil                                                                                                                                          |
| ---------------------- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Pencarian katalog      | Ketik Backpack pada input pencarian      | Berhasil; satu produk yang sesuai ditampilkan. [Bukti](docs/testing/product-search.webp)                                                       |
| Detail produk          | Buka produk Backpack dari katalog        | Berhasil; nama, gambar, harga, rating dan deskripsi produk ditampilkan. [Bukti](docs/testing/product-detail.webp)                              |
| Aksesibilitas keyboard | Periksa indikator fokus pada tautan logo | Indikator fokus terlihat. [Bukti](docs/testing/keyboard-focus.webp)                                                                            |
| SEO                    | Periksa audit robots.txt dan skor SEO    | Lulus; seluruh laporan after menunjukkan SEO 100 dan tidak mencatat kesalahan sintaks robots.txt. [Bukti](docs/lighthouse/mobile/after-1.html) |

Pengujian ini memeriksa satu alur pengguna utama dan indikator fokus, bukan audit aksesibilitas manual menyeluruh terhadap seluruh halaman. Skor Accessibility Lighthouse 100 juga bukan jaminan seluruh aspek aksesibilitas telah terpenuhi.

## 6. Bukti Audit

Laporan lengkap tersedia dalam folder [Mobile](docs/lighthouse/mobile/) dan [Desktop](docs/lighthouse/desktop/). Setiap folder memuat enam laporan HTML dan enam file JSON beserta tiga screenshot pengukuran akhir. Unduh laporan HTML dari repository dan buka melalui browser untuk melihat hasil audit secara interaktif.

| Profil  | Screenshot pengukuran akhir                                                                                                                                                 |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mobile  | [After 1](docs/lighthouse/mobile/after-1.webp) · [After 2](docs/lighthouse/mobile/after-2.webp) · [After 3](docs/lighthouse/mobile/after-3.webp)                            |
| Desktop | [After 1](docs/lighthouse/desktop/desktop-after-1.webp) · [After 2](docs/lighthouse/desktop/desktop-after-2.webp) · [After 3](docs/lighthouse/desktop/desktop-after-3.webp) |

Bukti pemeriksaan fungsi dan fokus keyboard tersedia dalam folder [testing](docs/testing/) dan dapat dibuka melalui tautan pada bagian 5.

## 7. Kesimpulan

Audit Nexxa menunjukkan bahwa aplikasi dengan skor Lighthouse yang tinggi masih dapat memiliki peluang optimasi pada metrik dan proses pemuatan tertentu. Perubahan mempercepat penemuan gambar utama, mengurangi ukuran JavaScript awal sebesar 6,82%, dan memperbaiki validitas `robots.txt`. Pemeriksaan LCP request discovery juga lulus pada seluruh pengukuran akhir.

Pada profil utama Mobile, median LCP turun 3,29% dan median TBT turun 57,69%, dengan skor Performance tetap 99. Skor SEO meningkat menjadi 100, sementara skor Accessibility dan Best Practices tetap 100 pada kedua profil. Pemeriksaan pencarian produk, detail produk, dan indikator fokus keyboard menunjukkan bahwa alur yang diuji tetap berfungsi sesudah optimasi. Hasil pengukuran ini menggambarkan performa aplikasi dalam lingkungan pengujian lokal. Performa pada lingkungan produksi dapat bervariasi tergantung pada kondisi jaringan, perangkat pengguna, dan layanan hosting.
