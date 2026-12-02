# Audit Arsitektur AI Website Builder

Audit ini mendokumentasikan arsitektur yang ada, alur data WordPress ke Next.js, keterbatasan yang terlihat, dan rencana implementasi untuk halaman Home dan Services. Audit dilakukan tanpa mengubah implementasi aplikasi.

## Ringkasan

Aplikasi menggunakan Next.js App Router dengan WordPress sebagai sumber konfigurasi tenant, halaman, dan section. Dua cara resolusi tenant sudah tersedia: berdasarkan host di `/` dan berdasarkan prefiks rute di `/[site]`. Data section dirender melalui `SectionRenderer`, yang saat ini mendukung Hero secara khusus dan menampilkan konten WordPress untuk tipe lain.

Struktur ini cukup untuk menampilkan Hero dan mendukung dua tenant saat ini. Sebelum membangun Home dan Services sebagai halaman yang berbeda, pemilihan halaman dan URL perlu ditetapkan. Saat ini kedua route mengambil semua halaman milik tenant dan merender semuanya.

## Struktur proyek saat ini

```text
app/
  [site]/page.tsx        # Resolusi tenant berdasarkan prefiks rute
  globals.css            # Tailwind 4 dan gaya global
  layout.tsx             # Root layout, font, metadata
  page.tsx               # Resolusi tenant berdasarkan host

components/
  sections/
    HeroSection.tsx      # Tampilan section Hero
    SectionRenderer.tsx  # Pemilihan renderer berdasarkan sectionType

lib/
  tenant.ts              # Pemetaan website WordPress ke tenant
  wordpress.ts           # Klien GraphQL, query, tipe, dan pemetaan data
```

Konfigurasi proyek mencantumkan Next.js 16.4.6, React 19.3.0, dan Tailwind CSS 4.3.3. `next.config.ts` mengaktifkan `cacheComponents` dan `partialPrefetching`. Bentuk `params` asinkron pada route dinamis sesuai dengan dokumentasi Next.js terpasang yang diperiksa.

## Komponen dan modul yang ada

| File | Tanggung jawab |
|---|---|
| `app/layout.tsx` | Root HTML/body, font Geist, metadata default |
| `app/page.tsx` | Membaca host, mencari tenant, mengambil halaman dan section, lalu merender situs |
| `app/[site]/page.tsx` | Mencari tenant dari prefiks rute, mengambil halaman dan section, lalu merender situs |
| `lib/tenant.ts` | Memetakan Website CPT ke bentuk tenant aplikasi |
| `lib/wordpress.ts` | Menjalankan query WPGraphQL, mendefinisikan tipe WordPress, dan memetakan respons |
| `components/sections/SectionRenderer.tsx` | Memilih komponen berdasarkan ACF `sectionType`; menyediakan fallback generik |
| `components/sections/HeroSection.tsx` | Menampilkan teks, gambar, tombol, dan alignment Hero |
| `app/globals.css` | Mengimpor Tailwind dan mengatur warna serta font global |

## Integrasi WordPress GraphQL

`lib/wordpress.ts` membaca `WP_API_URL` dari environment, menambahkan `/graphql`, lalu mengirim query melalui HTTP POST. Request menetapkan `next.revalidate: 60`. Respons HTTP yang gagal, GraphQL `errors`, atau respons tanpa `data` akan menghasilkan exception.

Query yang diperiksa:

- **GetWebsites** mengambil `databaseId`, `slug`, `title`, dan Website Configuration: domain, warna utama, warna latar, font, dan layout.
- **GetPages** mengambil metadata dan konten halaman serta relasi `pageConfiguration.websiteOwner`.
- **GetSections** mengambil hingga 100 section berstatus publish, data konten, urutan, tipe, pemilik, dan field Hero.

Pemetaan data:

- `databaseId` WordPress dipetakan menjadi `id` numerik pada model aplikasi.
- Nilai `title` dan `content` dari GraphQL dibungkus menjadi `{ rendered: string }` untuk tipe `WPPage`.
- `sectionType`, `layout`, `heroAlignment`, dan `heroVariant` diketik sebagai array string atau `null`, sesuai bentuk field pilihan yang diasumsikan oleh implementasi.
- Relasi section dan pemilik halaman dibaca melalui `sectionOwner.node.databaseId`; gambar Hero dibaca melalui `heroImage.node.sourceUrl` dan `altText`.
- Hampir seluruh konfigurasi ACF opsional diketik nullable, lalu beberapa nilai diberi default saat pemetaan tenant atau render.

## Resolusi tenant dan route

`getTenantByDomain` menormalkan host dengan menghapus port, mengubah huruf menjadi kecil, lalu membandingkan domain terhadap Website Configuration. Fungsi ini mencetak host masuk, domain tenant, dan hasil pencarian ke console.

`getTenantByRoute` memakai pemetaan tetap:

| Prefiks | Slug website WordPress |
|---|---|
| `nz` | `website-b` |
| `au` | `website-a` |

`app/page.tsx` menggunakan host untuk memilih tenant. `app/[site]/page.tsx` menggunakan prefiks URL. Keduanya mengambil seluruh halaman untuk tenant tersebut, mengambil section tiap halaman, lalu merender semua halaman di respons yang sama. Karena itu, implementasi yang diperiksa belum memilih satu halaman berdasarkan slug dan belum menyediakan route halaman Services secara tersendiri.

## Alur data WordPress ke halaman

1. Route menentukan tenant melalui host atau prefiks URL.
2. `lib/tenant.ts` mengambil seluruh website melalui WPGraphQL dan memetakan Website Configuration ke bentuk tenant.
3. Route meminta halaman yang relasi `websiteOwner.databaseId`-nya cocok dengan tenant.
4. Untuk tiap halaman, route memanggil `getWebsiteSections(page.id)`.
5. Data section difilter berdasarkan `sectionOwner.databaseId`, diurutkan berdasarkan `sectionOrder`, dan dipetakan ke `WPSection`.
6. Route memberikan section dan warna tenant kepada `SectionRenderer`.
7. `SectionRenderer` membaca nilai pertama `sectionType`; nilai `hero` memanggil `HeroSection`, sedangkan tipe lain memakai fallback HTML generik.

## Implementasi SectionRenderer dan Hero

`SectionRenderer` menggunakan `switch` dengan satu tipe khusus, `hero`. Untuk tipe lain, ia menampilkan label tipe, urutan, dan `section.content` melalui `dangerouslySetInnerHTML`. Fallback ini berguna sebagai tampilan generik/debug, tetapi belum menjadi sistem komponen section untuk produksi.

`HeroSection` membaca eyebrow, heading, description, gambar, tombol primer/sekunder, dan alignment. Alignment diterjemahkan ke kelas Tailwind untuk kiri, tengah, atau kanan. Komponen memakai gambar latar dengan `<img>`, overlay gradasi, tinggi minimum responsif, serta bentuk bawah miring menggunakan `clipPath`.

Hal yang perlu diperhatikan pada Hero:

- `heroVariant` diminta dari GraphQL tetapi tidak digunakan.
- `backgroundColor` diterima sebagai prop tetapi tidak digunakan.
- Tombol primer dirender di kelompok tombol, lalu URL primer yang sama dirender lagi sebagai tautan dengan teks hard-coded “Book a Discovery Consultation”.
- `<img>` tidak menggunakan optimasi `next/image` dan tidak menetapkan dimensi intrinsik.
- Tidak tampak aturan responsive khusus berdasarkan tenant selain utility classes statis di komponen.

## Styling dan responsivitas

Styling komponen memakai utility classes Tailwind. Hero memiliki breakpoint `sm` dan `lg` untuk tinggi, padding, dan ukuran teks. Root layout memuat Geist melalui `next/font`, tetapi `app/globals.css` mengatur `body` ke Arial/Helvetica. Tenant menerapkan warna latar dan font secara inline ke `<main>`, serta warna utama pada judul situs dan tombol Hero. Nilai `layout` tenant saat ini hanya ditampilkan sebagai teks “expanded” atau “compact”; belum mengubah struktur atau gaya layout.

CSS global juga mengubah warna latar/foreground pada mode gelap, tetapi warna tersebut tidak mengendalikan seluruh elemen karena halaman memiliki warna inline dari tenant.

## Masalah dan batasan arsitektur

1. **Rendering route terduplikasi.** `app/page.tsx` dan `app/[site]/page.tsx` mengulang alur ambil halaman, ambil section, dan render. Perubahan dapat diterapkan tidak konsisten.
2. **Semua halaman tenant dirender sekaligus.** Belum ada pemilihan Home atau Services berdasarkan slug. Perilaku produksi saat ini harus dijadikan acuan sebelum mengubah route.
3. **Pengambilan section terikat pada tiap halaman.** Setiap pemanggilan fungsi menjalankan query koleksi section lalu memfilter hasil di aplikasi. Pengambilan data berpotensi menjadi mahal ketika jumlah halaman bertambah. Request POST yang query-nya identik mungkin dideduplikasi oleh runtime, tetapi pola ini tetap membuat biaya dan perilakunya kurang eksplisit.
4. **Tipe GraphQL dan model aplikasi bercampur.** Tipe `WPPage` menggunakan bentuk `{ rendered }` meskipun respons yang diterima berasal dari WPGraphQL. Ini membuat batas antara respons mentah dan model hasil pemetaan kurang jelas.
5. **Tidak ada kebijakan untuk section yang belum didukung.** Semua tipe selain Hero jatuh ke fallback yang menampilkan HTML WordPress mentah.
6. **Konfigurasi ACF belum seluruhnya digunakan.** Hero variant dan beberapa konfigurasi tenant belum memengaruhi tampilan.
7. **CTA primer Hero tampak ganda.** Teks tautan kedua di-hard-code, sehingga konten dapat tidak konsisten dengan nilai ACF.
8. **Font global tidak konsisten.** Layout memuat Geist sedangkan CSS global menetapkan Arial; tenant font diterapkan terpisah pada `<main>`.
9. **Metadata masih bawaan template.** Judul dan deskripsi root layout belum mengikuti tenant atau halaman.
10. **Penanganan error WordPress terbatas.** Suspense memberi fallback loading, tetapi exception dari GraphQL belum ditangani oleh error boundary yang terlihat pada struktur proyek.
11. **Log diagnostik tenant ada di jalur request.** Detail host dan hasil tenant ditulis ke console setiap pencarian domain.

## Rekomendasi arsitektur komponen

Pertahankan dua mekanisme resolusi tenant yang sudah ada. Setelah resolusi, teruskan tenant ke satu alur render bersama:

- **Route entry point:** mempertahankan resolusi host dan prefiks rute.
- **Tenant site renderer:** mengatur shell situs dan memuat data tenant yang diperlukan.
- **Page renderer:** menerima satu halaman beserta section yang sudah diurutkan.
- **Section renderer:** memilih komponen yang dikenal dan menentukan fallback eksplisit untuk tipe yang belum didukung.
- **Section components:** komponen terpisah untuk tiap tipe ACF yang benar-benar digunakan oleh Home dan Services.
- **Batas data WordPress:** pisahkan tipe respons GraphQL mentah, query, pemetaan, dan model aplikasi agar field ACF serta nullable dapat ditinjau pada satu tempat.
- **Antarmuka tema tenant:** satukan penerapan warna, font, dan layout agar semua halaman dan section menggunakan nilai tenant dengan cara yang konsisten.

## Struktur folder yang diusulkan

Ini adalah struktur tujuan untuk dipertimbangkan; bukan perubahan yang telah diterapkan.

```text
app/
  layout.tsx
  page.tsx
  [site]/
    page.tsx
  globals.css

components/
  site/
    TenantSite.tsx
    SiteHeader.tsx
  pages/
    PageRenderer.tsx
  sections/
    SectionRenderer.tsx
    HeroSection.tsx
    [komponen section berikutnya]

lib/
  wordpress/
    client.ts
    queries.ts
    types.ts
    mappers.ts
  tenant.ts
  site-data.ts
  types/
    tenant.ts
    page.ts
    section.ts
```

## Rencana implementasi Home dan Services

1. **Tetapkan identitas dan URL halaman di WordPress.** Konfirmasi slug halaman Home dan Services untuk setiap tenant, relasi kepemilikan, serta URL yang diinginkan. Pertahankan perilaku `/nz`, `/au`, dan host produksi selama keputusan ini.
2. **Tentukan model halaman dan section aplikasi.** Petakan slug, judul, konfigurasi, relasi pemilik, tipe section, dan urutan. Pertahankan nullable ACF secara eksplisit.
3. **Satukan alur render tanpa mengubah resolver.** Ekstrak pengambilan halaman/section serta shell bersama. Kedua route yang ada tetap menjadi pintu masuk dengan cara resolusi tenant masing-masing.
4. **Implementasikan pemilihan dan render Home.** Pilih halaman Home tenant, render section berdasarkan `sectionOrder`, dan pertahankan Hero yang saat ini berfungsi.
5. **Implementasikan pemilihan dan route Services.** Setelah URL disepakati, tambahkan pencarian berdasarkan slug dan gunakan PageRenderer serta SectionRenderer yang sama.
6. **Tambahkan komponen untuk tipe section yang dibutuhkan.** Verifikasi field ACF dan bentuk GraphQL sebelum membuat setiap renderer; jangan mengasumsikan nama field atau tipe konten.
7. **Terapkan tema tenant secara konsisten.** Gunakan warna, font, dan layout tenant melalui antarmuka tema bersama, lalu pastikan tampilan desktop dan mobile untuk Home serta Services.
8. **Tinjau perilaku sebelum rilis.** Bandingkan `/nz`, `/au`, dan host tenant terhadap hasil produksi saat ini; verifikasi pemilihan Home/Services dan tampilan responsif.

## Batas audit

Audit ini berdasarkan file aplikasi dan konfigurasi yang tersedia di repository. Skema WordPress aktual, nilai ACF pada konten produksi, perilaku URL produksi, dan tampilan visual di browser tidak diverifikasi langsung. Semua perubahan kode menunggu persetujuan.
