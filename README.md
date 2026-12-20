<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/images/nexxa-logo-light.svg">
  <img src="public/images/nexxa-logo-dark.svg" alt="Nexxa" width="180">
</picture>

# Nexxa — Product Catalog

**Weekly Project Day 40 — Web Performance in Front End**

[Live Demo](https://nexxa-fwd13-day40.netlify.app/) · [Laporan audit performa](PERFORMANCE.md) · [Cara menjalankan](#cara-menjalankan-project) · [Akun demo](#akun-demo)

## Tentang Project

Nexxa adalah aplikasi frontend katalog produk berbasis React yang mengintegrasikan Fake Store API dengan antarmuka bertema Olive Street. Pengguna dapat menjelajahi katalog, mencari produk, melihat detail, serta mencoba simulasi autentikasi dan pengelolaan produk sesuai hak akses.

Aplikasi ini dikembangkan secara bertahap dalam Full Stack Web Development Bootcamp Batch 13 di Dibimbing, mulai dari Mini Project Day 30, deployment pada Weekly Project Day 35, hingga audit dan optimasi performa pada Weekly Project Day 40. Fokus pengembangan Day 40 adalah meningkatkan efisiensi pemuatan halaman katalog tanpa mengubah fitur utama aplikasi.

- Baseline: [Weekly Project Day 35](https://github.com/arifhabibiee/weekly-project-fwd-day-35/commit/911cecafab48953a733b159bb85429ce5244fcef)
- Project awal: [Mini Project Day 30](https://github.com/arifhabibiee/mini-project-fwd-day-30)

## Fitur

### Fitur utama

- Menampilkan daftar produk, kategori, dan detail produk dari Fake Store API.
- Category filtering melalui endpoint kategori API.
- Pagination dengan enam produk per halaman.
- Loading, empty, error, dan retry state untuk pengambilan data.
- Layout responsif untuk desktop dan mobile dengan reusable React components.

### Fitur tambahan

- Pencarian produk berdasarkan judul dan sorting berdasarkan harga, nama, atau rating.
- Penyimpanan search, kategori, sorting, dan halaman katalog dalam URL.
- Rating lima bintang dengan pengisian sesuai nilai rating API.
- Default product image ketika gambar tidak tersedia atau gagal dimuat.
- Login, register, logout, dan validasi form.
- Protected routes untuk seller menggunakan session dan token dari API.
- Manage Products: tambah, edit, hapus, thumbnail, preview gambar, dan urutan produk baru di bagian atas daftar.
- User Directory dan detail user, termasuk pencarian berdasarkan nama, username, email, atau kota.
- Hamburger menu pada layar kecil, footer navigation, serta Error Boundary untuk kesalahan rendering React.

## Optimasi Web Performance

Audit Day 40 dilakukan pada halaman katalog utama menggunakan Chrome DevTools Lighthouse dalam lingkungan production preview lokal. Baseline telah memiliki skor Performance yang tinggi, sehingga optimasi difokuskan pada efisiensi pemuatan aset dan perbaikan konfigurasi SEO.

- **LCP image discovery:** preload gambar utama khusus pada route katalog dan penambahan `fetchPriority="high"` agar browser dapat menemukan dan memprioritaskan gambar lebih awal.
- **Route-based code splitting:** halaman selain Home dimuat menggunakan `React.lazy()` dan `Suspense` untuk mengurangi ukuran JavaScript awal.
- **SEO:** penambahan `robots.txt` yang valid dengan aturan crawler untuk halaman pengelolaan produk dan pengguna.
- **Perbaikan formulir:** penambahan atribut `id` dan `name` pada input pencarian pengguna.

### Ringkasan hasil audit

| Kategori       | Mobile before | Mobile after | Desktop before | Desktop after |
| -------------- | ------------: | -----------: | -------------: | ------------: |
| Performance    |            99 |           99 |            100 |           100 |
| Accessibility  |           100 |          100 |            100 |           100 |
| Best Practices |           100 |          100 |            100 |           100 |
| SEO            |            92 |          100 |             92 |           100 |

Setiap nilai merupakan median dari tiga pengukuran pada masing-masing kondisi dan profil. Pada Mobile, median LCP turun dari 2.198,57 ms menjadi 2.126,30 ms (3,29%), sedangkan median TBT turun dari 52 ms menjadi 22 ms (57,69%). Ukuran bundle JavaScript awal berkurang dari 316,41 kB menjadi 294,83 kB (6,82%).

Skor gabungan Performance tetap tinggi, dengan penurunan waktu pemuatan yang terlihat pada metrik individual. Pemeriksaan pencarian produk, detail produk, dan indikator fokus keyboard juga menunjukkan bahwa alur yang diuji tetap berfungsi. Hasil audit terbatas pada lingkungan pengujian lokal; pengukuran Desktop memiliki perbedaan viewport sehingga digunakan sebagai hasil tambahan.

- [Laporan lengkap: PERFORMANCE.md](PERFORMANCE.md)
- [Lighthouse Mobile — after](docs/lighthouse/mobile/after-1.webp)
- [Lighthouse Desktop — after](docs/lighthouse/desktop/desktop-after-1.webp)

## Teknologi dan Library

| Teknologi            | Versi utama | Penggunaan                                      |
| -------------------- | ----------- | ----------------------------------------------- |
| React dan React DOM  | 19          | Komponen dan rendering UI                       |
| React Router DOM     | 7           | Routing, URL state, dan protected routes        |
| Vite                 | 7           | Development server dan production build         |
| Tailwind CSS         | 4           | Styling berbasis komponen dan responsive layout |
| @vitejs/plugin-react | 5           | Integrasi React dengan Vite                     |
| @tailwindcss/vite    | 4           | Integrasi Tailwind CSS dengan Vite              |

Project menggunakan JavaScript (JSX), HTML, CSS, Fetch API, React Context, custom hooks, dan sessionStorage. Versi dependency yang terpasang secara tepat tercatat dalam `package-lock.json`.

## Cara Menjalankan Project

### Prasyarat

- Node.js 20.19+ pada jalur 20.x atau Node.js 22.12+ (disarankan Node.js 22 LTS yang kompatibel).
- npm dan Git.
- Koneksi internet untuk instalasi dependency dan mengakses Fake Store API.

### Instalasi dan development

```powershell
git clone https://github.com/arifhabibiee/weekly-project-fwd-day-40.git
cd weekly-project-fwd-day-40
npm.cmd ci
npm.cmd run dev
```

Buka alamat localhost yang ditampilkan di terminal Vite (biasanya `http://localhost:5173`). Perintah menggunakan `npm.cmd` untuk Windows PowerShell. Pada sistem lain, gunakan `npm`.

### Production build dan preview

```powershell
npm.cmd run build
npm.cmd run preview
```

Hasil build tersimpan dalam folder `dist/`. Preview biasanya berjalan pada `http://localhost:4173`. Tidak diperlukan API key atau file `.env` untuk konfigurasi yang tersedia saat ini.

## Deployment

Live demo: [nexxa-fwd13-day40.netlify.app](https://nexxa-fwd13-day40.netlify.app/)

Konfigurasi deployment:

| Konfigurasi           | Nilai                                       |
| --------------------- | ------------------------------------------- |
| Hosting               | Netlify                                     |
| Framework             | React + Vite                                |
| Production branch     | `main`                                      |
| Build command         | `npm run build`                             |
| Publish directory     | `dist`                                      |
| API base URL          | `https://fakestoreapi.com`                  |
| Environment variables | Tidak diperlukan untuk konfigurasi saat ini |

Aplikasi Day 40 telah dipublikasikan melalui Netlify. Ketersediaan data katalog dan fitur yang menggunakan API bergantung pada Fake Store API. Hasil pengukuran PageSpeed Insights terakhir pada URL publik menunjukkan skor Performance 100 pada Mobile dan 83 pada Desktop. Keterbatasan pemuatan data dan stabilitas layout, beserta metrik dan bukti pengujian, dijelaskan pada [laporan performa](PERFORMANCE.md#61-pagespeed-insights).

### SPA Routing

Aplikasi menggunakan React Router dengan `BrowserRouter`. File `public/_redirects` berisi aturan berikut:

```text
/* /index.html 200
```

Vite menyalin file tersebut ke folder `dist/` saat production build. Aturan ini memungkinkan Netlify menyajikan `index.html` ketika pengguna membuka atau memuat ulang route aplikasi secara langsung, sehingga navigasi ditangani oleh React Router.

## Akun Demo

Buka halaman Login (`/login`) dan gunakan salah satu akun berikut untuk mencoba aplikasi.

| Role             | Username   | Password  | Halaman setelah login |
| ---------------- | ---------- | --------- | --------------------- |
| Seller (Penjual) | `mor_2314` | `83r5^_`  | Manage Products       |
| Buyer (Pembeli)  | `johnd`    | `m38rmF$` | Product Catalog       |

Kredensial tersebut merupakan data contoh publik dari [Fake Store API](https://fakestoreapi.com/docs) untuk keperluan demonstrasi. Ketersediaan login bergantung pada layanan API. Jangan menggunakan kredensial tersebut untuk akun pribadi atau layanan lain.

Dalam aplikasi ini, `mor_2314` dipetakan sebagai seller, sedangkan akun lain yang berhasil login dipetakan sebagai buyer. Seller memiliki hak pengelolaan produk dan akses direktori pengguna; tidak terdapat role admin terpisah.

## Hak Akses Pengguna

| Fitur                                      | Guest | Buyer | Seller |
| ------------------------------------------ | :---: | :---: | :----: |
| Product Catalog dan Product Detail         |  Ya   |  Ya   |   Ya   |
| Search, sorting, filtering, dan pagination |  Ya   |  Ya   |   Ya   |
| Login dan Register                         |  Ya   |   —   |   —    |
| Manage Products                            |   —   |   —   |   Ya   |
| Tambah, edit, dan hapus produk             |   —   |   —   |   Ya   |
| User Directory dan User Detail             |   —   |   —   |   Ya   |
| Logout                                     |   —   |  Ya   |   Ya   |

Guest yang membuka halaman khusus seller diarahkan ke Login. Buyer yang mencoba mengakses halaman tersebut akan melihat pesan Access restricted.

## Halaman Aplikasi

| Route              | Halaman         | Akses  |
| ------------------ | --------------- | ------ |
| `/`                | Product Catalog | Publik |
| `/products/:id`    | Product Detail  | Publik |
| `/login`           | Login           | Guest  |
| `/register`        | Register        | Guest  |
| `/manage-products` | Manage Products | Seller |
| `/users`           | User Directory  | Seller |
| `/users/:id`       | User Detail     | Seller |

Route yang tidak dikenali menampilkan halaman Page not found dengan tautan kembali ke katalog. Gunakan data fiktif saat mencoba registrasi.

## Integrasi API

Base URL: `https://fakestoreapi.com`

| Method | Endpoint                       | Penggunaan                                               |
| ------ | ------------------------------ | -------------------------------------------------------- |
| GET    | `/products`                    | Daftar produk dan data dasar katalog                     |
| GET    | `/products?limit=6`            | Contoh pengambilan produk dengan limit                   |
| GET    | `/products/:id`                | Detail produk                                            |
| GET    | `/products/categories`         | Daftar kategori                                          |
| GET    | `/products/category/:category` | Daftar produk per kategori, dengan limit jika diperlukan |
| POST   | `/products`                    | Menambah produk                                          |
| PUT    | `/products/:id`                | Mengubah produk dari API                                 |
| DELETE | `/products/:id`                | Menghapus produk dari API                                |
| POST   | `/auth/login`                  | Login dan memperoleh token                               |
| POST   | `/users`                       | Simulasi registrasi                                      |
| GET    | `/users`                       | Daftar user                                              |
| GET    | `/users/:id`                   | Detail user                                              |

API service berada di `src/services/api.js`. Pengambilan data menggunakan custom hook `useRequest`, dengan penanganan loading, error, retry, pembatalan request yang sudah tidak relevan, dan validasi respons produk.

### Strategi pagination, search, dan sorting

Fake Store API mendukung parameter `limit`, tetapi project ini tidak mengandalkan server-side offset atau pencarian berdasarkan keyword. Pada mode default, aplikasi meminta data dengan limit bertambah sesuai halaman (misalnya 6, 12, dan 18), lalu mengambil enam produk yang sesuai melalui JavaScript. Data lengkap juga digunakan untuk mengetahui jumlah produk secara keseluruhan dan per kategori.

Ketika search atau sorting aktif, aplikasi menggunakan dataset lengkap untuk kategori yang dipilih, melakukan pencarian dan pengurutan terlebih dahulu, kemudian pagination. Pendekatan ini merupakan kombinasi pengambilan data dari API dan pengolahan data di frontend, bukan server-side pagination penuh.

### Keterbatasan simulasi

- Fake Store API adalah API latihan. Operasi tambah, edit, dan hapus tidak disimpan permanen di server.
- Manage Products menampilkan perubahan sementara dalam React state. Produk yang baru ditambahkan memiliki identitas lokal agar tidak bentrok dengan ID hasil simulasi API. Edit dan hapus produk baru dilakukan pada state lokal; perubahan produk asli menggunakan request PUT atau DELETE dan diperbarui pada state lokal. Perubahan ini tidak tersimpan setelah halaman Manage Products dimuat ulang atau ditinggalkan.
- Registrasi tidak membuat akun permanen yang dapat digunakan untuk login. Gunakan akun contoh API yang telah tersedia untuk mencoba autentikasi.
- Role seller/buyer, pemeriksaan token, dan protected routes diterapkan di frontend untuk demonstrasi. Session disimpan dalam sessionStorage. Pemeriksaan ini bukan pengganti verifikasi token dan otorisasi pada backend production.
- Link sosial pada footer mengarah ke halaman utama platform TikTok, Instagram, Facebook, dan X, bukan akun resmi Nexxa.

## Struktur Project

```text
public/
  _redirects
  robots.txt
  images/
    icons/
    social/
    nexxa-favicon.svg
    nexxa-hero.webp
    nexxa-logo-dark.svg
    nexxa-logo-light.svg
    product-placeholder.svg
src/
  components/
  context/
  hooks/
  pages/
  services/
  utils/
  App.jsx
  index.css
  main.jsx
docs/
  lighthouse/
    mobile/
    desktop/
  testing/
  pagespeed/
index.html
package.json
package-lock.json
vite.config.js
README.md
PERFORMANCE.md
```

| Folder / File       | Fungsi                                            |
| ------------------- | ------------------------------------------------- |
| `public/_redirects` | Konfigurasi SPA routing pada Netlify              |
| `public/robots.txt` | Aturan crawler untuk route aplikasi               |
| `public/images/`    | Aset logo, hero, ikon, dan placeholder            |
| `src/components/`   | Komponen UI yang dapat digunakan kembali          |
| `src/context/`      | Pengelolaan session autentikasi                   |
| `src/hooks/`        | Custom hook pengambilan data                      |
| `src/pages/`        | Halaman aplikasi                                  |
| `src/services/`     | Request API dan validasi respons                  |
| `src/utils/`        | Fungsi bantuan autentikasi dan user               |
| `src/App.jsx`       | Struktur aplikasi dan routing                     |
| `src/main.jsx`      | Entry point React dan Error Boundary              |
| `src/index.css`     | Tailwind theme dan styling global                 |
| `docs/lighthouse/`  | Laporan dan screenshot pengukuran Lighthouse      |
| `docs/testing/`     | Bukti pemeriksaan fungsi dan aksesibilitas        |
| `docs/pagespeed/`   | Screenshot pengukuran PageSpeed Insights          |
| `PERFORMANCE.md`    | Metodologi, hasil, dan analisis optimasi performa |

## Panduan Pengujian Manual

- Buka katalog, pilih kategori, pindah halaman, lakukan pencarian dan sorting, lalu buka detail produk.
- Coba login dengan kedua akun demo, uji kredensial yang salah, dan logout.
- Sebagai seller, buka Manage Products, tambah produk dengan atau tanpa gambar, edit, dan hapus produk. Periksa juga daftar serta detail user.
- Sebagai guest atau buyer, coba akses route khusus seller untuk memastikan pembatasan akses tampil.
- Uji registrasi dengan data fiktif yang valid dan tidak valid. Periksa respons ketika registrasi berhasil atau ditolak.
- Periksa tampilan pada desktop dan mobile, termasuk menu hamburger, footer, gambar, dan navigasi keyboard.
- Jalankan audit Lighthouse melalui production preview dengan pengaturan yang dijelaskan pada [laporan performa](PERFORMANCE.md).

## Pengembang dan Repository

- GitHub: [arifhabibiee](https://github.com/arifhabibiee)
- Repository: [weekly-project-fwd-day-40](https://github.com/arifhabibiee/weekly-project-fwd-day-40)

## Referensi

- [Fake Store API](https://fakestoreapi.com/docs)
- [React Documentation](https://react.dev/)
- [React Router Documentation](https://reactrouter.com/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Vite Documentation](https://vite.dev/guide/)
