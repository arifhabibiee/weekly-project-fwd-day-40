# Web Performance Audit — Nexxa

**Weekly Project Day 40 — Full Stack Web Development Batch 13**

## 1. Ruang Lingkup

Nexxa merupakan aplikasi marketplace berbasis React dan Vite yang dikembangkan pada Weekly Project Day 35. Audit performa pada Day 40 berfokus pada halaman katalog utama (`/`), yang menampilkan hero, kategori, dan daftar produk. Halaman ini dipilih karena menjadi titik awal interaksi pengguna dengan katalog.

Hasil audit awal menunjukkan bahwa Nexxa telah memiliki performa yang baik, dengan median skor Lighthouse Performance sebesar 99 pada Mobile dan 100 pada Desktop. Meskipun demikian, masih terdapat beberapa aspek yang dapat dioptimalkan, terutama pada prioritas pemuatan gambar utama, ukuran JavaScript yang dimuat saat halaman pertama kali diakses, serta konfigurasi `robots.txt`. Hasil optimasi dievaluasi melalui perbandingan metrik sebelum dan sesudah implementasi, disertai pengujian fungsionalitas, aksesibilitas, dan SEO.

## 2. Kondisi dan Metode Pengujian

| Aspek                     | Kondisi                                                                                                                                               |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Baseline                  | [911cecafab48953a733b159bb85429ce5244fcef](https://github.com/arifhabibiee/weekly-project-fwd-day-35/commit/911cecafab48953a733b159bb85429ce5244fcef) |
| Commit implementasi akhir | [4fadb34d8c42242a2971b8967d774e07d869b353](https://github.com/arifhabibiee/weekly-project-fwd-day-40/commit/4fadb34d8c42242a2971b8967d774e07d869b353) |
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

Setiap profil memiliki tiga pengukuran before dan tiga pengukuran after. Audit menggunakan production preview Vite agar JavaScript dan aset yang diukur berasal dari hasil build, bukan development server. Seluruh pengukuran before–after dilakukan secara lokal; hasilnya tidak merepresentasikan performa jaringan atau infrastruktur hosting publik. Pemeriksaan deployment dan PageSpeed Insights dibahas secara terpisah pada bagian 6.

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

### 3.5 Pengecualian dokumentasi dari pemindaian Tailwind CSS

Direktori `docs/` berisi laporan Lighthouse dan bukti pengujian, bukan template antarmuka aplikasi. Aturan `@source not "../docs";` ditambahkan pada `src/index.css` agar Tailwind tidak memindai dokumentasi sebagai sumber utility class. Setelah perubahan ini, ukuran CSS hasil build tetap 32,17 kB, sesuai dengan ukuran CSS yang digunakan dalam pengukuran akhir.

### Ringkasan file yang diubah

| File                             | Perubahan                                         |
| -------------------------------- | ------------------------------------------------- |
| `index.html`                     | Preload gambar utama khusus route katalog         |
| `src/components/CatalogHero.jsx` | Prioritas tinggi untuk gambar LCP                 |
| `src/App.jsx`                    | Lazy loading halaman selain Home dan Suspense     |
| `src/pages/Users.jsx`            | Penambahan identitas input pencarian              |
| `public/robots.txt`              | Aturan crawler yang valid                         |
| `src/index.css`                  | Pengecualian dokumentasi dari pemindaian Tailwind |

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

## 6. Pemeriksaan Deployment

Aplikasi dipublikasikan melalui [Netlify](https://nexxa-fwd13-day40.netlify.app/) dari commit implementasi yang tercantum pada bagian 2. Production build berhasil dengan 68 modul yang ditransformasi, ukuran JavaScript awal 294,83 kB, dan CSS 32,17 kB. Pemeriksaan melalui browser mencakup katalog, pencarian, detail produk, navigasi kembali ke katalog, halaman login, indikator fokus keyboard, akses route yang dilindungi sebagai guest, dan akses `robots.txt`. Pemeriksaan tersebut menunjukkan bahwa alur yang diuji dapat berfungsi pada deployment publik.

### 6.1 PageSpeed Insights

Pengujian tambahan dilakukan pada URL publik Nexxa tanggal 20 Desember 2026 menggunakan PageSpeed Insights (PSI). Seluruh pengukuran ini menggunakan versi aplikasi setelah optimasi. Hasil yang tercatat adalah sebagai berikut.

| Pengukuran               | Profil  | Performance | Accessibility | Best Practices | SEO |
| ------------------------ | ------- | ----------: | ------------: | -------------: | --: |
| Awal                     | Mobile  |          76 |           100 |             96 | 100 |
| Awal                     | Desktop |          83 |           100 |             96 | 100 |
| Pengukuran ulang pertama | Mobile  |         100 |           100 |             96 | 100 |
| Pengukuran ulang pertama | Desktop |          83 |           100 |             96 | 100 |
| Pengukuran terakhir      | Mobile  |         100 |           100 |             96 | 100 |
| Pengukuran terakhir      | Desktop |          83 |           100 |             96 | 100 |

Pengukuran terakhir tercatat pada pukul 19.30 WIB menggunakan Lighthouse 13.8.0. Profil Mobile menggunakan emulasi Moto G Power dengan Slow 4G throttling, sedangkan profil Desktop menggunakan emulasi Desktop dengan custom throttling. Laporan menampilkan data laboratorium; data pengalaman pengguna nyata belum tersedia.

| Metrik pengukuran terakhir     | Mobile | Desktop |
| ------------------------------ | -----: | ------: |
| First Contentful Paint (FCP)   |  0,9 s |   0,2 s |
| Largest Contentful Paint (LCP) |  1,3 s |   0,3 s |
| Total Blocking Time (TBT)      |  10 ms |    0 ms |
| Cumulative Layout Shift (CLS)  |  0,003 |   0,342 |
| Speed Index                    |  1,0 s |   0,7 s |

| Profil  | Ringkasan skor                                         | Detail metrik                                         |
| ------- | ------------------------------------------------------ | ----------------------------------------------------- |
| Mobile  | [Screenshot](docs/pagespeed/psi-mobile-overview.webp)  | [Screenshot](docs/pagespeed/psi-mobile-metrics.webp)  |
| Desktop | [Screenshot](docs/pagespeed/psi-desktop-overview.webp) | [Screenshot](docs/pagespeed/psi-desktop-metrics.webp) |

Tautan laporan PSI: [Mobile](https://pagespeed.web.dev/analysis/https-nexxa-fwd13-day40-netlify-app/ye522tklj6hwwdy5vviest?form_factor=mobile) · [Desktop](https://pagespeed.web.dev/analysis/https-nexxa-fwd13-day40-netlify-app/ye522tklj6hwwdy5vviest?form_factor=desktop). Screenshot disimpan dalam repository agar bukti hasil pengukuran tetap tersedia apabila tautan laporan tidak lagi dapat diakses.

### 6.2 Interpretasi dan keterbatasan pengujian publik

[Laporan PSI awal (Mobile)](https://pagespeed.web.dev/analysis/https-nexxa-fwd13-day40-netlify-app/vpba17onmmqus2nz6poin8?form_factor=mobile) mencatat LCP 1,3 s, FCP 0,9 s, TBT 0 ms, Speed Index 1,2 s, dan CLS 0,885. Permintaan data produk dan kategori tidak berhasil dalam sesi audit tersebut, dengan pesan CORS (Cross-Origin Resource Sharing) pada console browser. Panel error katalog merupakan elemen dengan kontribusi layout shift terbesar yang dilaporkan (0,876).

Pada pemeriksaan manual berikutnya melalui browser, endpoint produk merespons HTTP 200 dengan data JSON dan header `Access-Control-Allow-Origin: *`. Kegagalan akses API tidak terjadi pada setiap sesi pengujian, tetapi penyebab spesifik perbedaan respons tersebut belum dapat dipastikan. Pada pengukuran terakhir, cuplikan halaman audit masih memperlihatkan indikasi kegagalan pemuatan data katalog. Oleh karena itu, skor Mobile 100 tidak dapat diartikan sebagai bukti bahwa semua data produk berhasil dimuat.

Pada Desktop, skor Performance tetap 83 dalam ketiga pengukuran. Metrik terakhir menunjukkan LCP 0,3 s dan TBT 0 ms, tetapi CLS mencapai 0,342. Temuan ini menunjukkan bahwa kestabilan tata letak masih perlu diperbaiki, terutama ketika status pemuatan data berubah. Penyebab pasti CLS pada pengukuran Desktop terakhir belum diverifikasi secara terpisah. Skor Best Practices sebesar 96 pada kedua profil juga dicatat sebagai temuan pengujian publik.

Hasil PSI merupakan observasi tambahan pada lingkungan hosting publik, bukan hasil pengukuran before–after yang setara dengan Lighthouse lokal. Tidak tersedia baseline PSI production yang sebanding, sehingga perubahan skor antar-sesi PSI tidak digunakan untuk menghitung dampak optimasi kode. Stabilitas layout pada kondisi loading dan error API dapat menjadi fokus pengembangan berikutnya.

## 7. Bukti Audit

Laporan lengkap tersedia dalam folder [Mobile](docs/lighthouse/mobile/) dan [Desktop](docs/lighthouse/desktop/). Setiap folder memuat enam laporan HTML dan enam file JSON beserta tiga screenshot pengukuran akhir. Unduh laporan HTML dari repository dan buka melalui browser untuk melihat hasil audit secara interaktif.

| Profil  | Screenshot pengukuran akhir                                                                                                                                                 |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mobile  | [After 1](docs/lighthouse/mobile/after-1.webp) · [After 2](docs/lighthouse/mobile/after-2.webp) · [After 3](docs/lighthouse/mobile/after-3.webp)                            |
| Desktop | [After 1](docs/lighthouse/desktop/desktop-after-1.webp) · [After 2](docs/lighthouse/desktop/desktop-after-2.webp) · [After 3](docs/lighthouse/desktop/desktop-after-3.webp) |

Bukti pemeriksaan fungsi dan fokus keyboard tersedia dalam folder [testing](docs/testing/) dan dapat dibuka melalui tautan pada bagian 5. Screenshot pengukuran PageSpeed Insights tersedia dalam folder [pagespeed](docs/pagespeed/) dan dirujuk pada bagian 6.

## 8. Kesimpulan

Audit Nexxa menunjukkan bahwa aplikasi dengan skor Lighthouse yang tinggi masih dapat memiliki peluang optimasi pada metrik dan proses pemuatan tertentu. Perubahan mempercepat penemuan gambar utama, mengurangi ukuran JavaScript awal sebesar 6,82%, dan memperbaiki validitas `robots.txt`. Pemeriksaan LCP request discovery juga lulus pada seluruh pengukuran akhir.

Pada profil utama Mobile, median LCP turun 3,29% dan median TBT turun 57,69%, dengan skor Performance tetap 99. Skor SEO meningkat menjadi 100, sementara skor Accessibility dan Best Practices tetap 100 pada kedua profil. Pemeriksaan pencarian produk, detail produk, dan indikator fokus keyboard menunjukkan bahwa alur yang diuji tetap berfungsi sesudah optimasi. Hasil pengukuran ini menggambarkan performa aplikasi dalam lingkungan pengujian lokal. Performa pada lingkungan produksi dapat bervariasi tergantung pada kondisi jaringan, perangkat pengguna, layanan hosting, dan respons API eksternal.

Pengujian pada URL publik menghasilkan skor PSI terakhir sebesar 100 pada Mobile dan 83 pada Desktop. Nilai CLS Desktop sebesar 0,342 serta indikasi kegagalan pemuatan data menunjukkan bahwa stabilitas layout dan keandalan pemuatan katalog tetap menjadi perhatian. Hasil PSI dicatat terpisah dari perbandingan before–after lokal karena kondisi pengujiannya berbeda.
