---
name: threads-udp-curator
description: >-
  Scalp, discover, and curate Coding, AI, UI/UX, Prompt, Skill, and Bansos (free credits/promos)
  posts from Threads.com using threads-mcp and automatically categorize them into lists and cards
  on https://erp.udp.co.id/ (Board REFF AI) via udp-board MCP, creating new category lists dynamically when needed.
---

# Threads to UDP Board Curator (`threads-mcp` -> `udp-board`)

Use this skill whenever the user asks to **scalp / cari / kurasi informasi dari Threads** (seputar coding, AI, UI/UX, prompt, skill, bansos/promo kredit AI, tools baru, dll.) dan memasukkannya ke dalam board **`REFF AI`** di `https://erp.udp.co.id/`.

---

## Target Board di `erp.udp.co.id`

- **Board Default**: `REFF AI` (ID: `cmwxllxv1001gmb01yscnwcfz`)
- Selalu panggil `udp-board:get_board` terlebih dahulu pada awal sesi untuk melihat daftar **List** yang sudah ada beserta kartu-kartunya (agar tidak membuat list atau kartu duplikat!).

### Pemetaan Kategori ke List (Dinamis)

Cocokkan topik temuan dengan List yang sudah ada di board `REFF AI`, misalnya:
- **UI/UX, Desain, Animasi, Figma, Komponen Web** -> `Refrensi UI UX`
- **Prompting, System Prompt, Rules, Instruksi AI Gratis** -> `List Prompt`
- **Agent Skills, Workflow, Tutorial Coding, MCP, CLI** -> `SKILL`
- **Website Gratis, Tools Developer Gratis, SaaS Free Tier, Generator Web** -> `Web & Tools Gratis` *(buat otomatis dengan `udp-board:create_list` jika belum ada)*
- **Bansos AI (Free Credits, Tier Gratis, Promo API, Giveaway Tool Dev)** -> `Bansos AI & Promo` *(buat otomatis dengan `udp-board:create_list` jika belum ada)*
- **Kategori Baru Lainnya** (misal: `Repo Open Source`, `Arsitektur & Backend`, `Security`, dll.) -> Jika temuan tidak cocok dengan list yang sudah ada, **langsung buat list baru** menggunakan `udp-board:create_list` pada board `REFF AI`!

---

## Alur Kerja (Step-by-Step)

### 1. Ambil / Scalp Data dari Threads
Pilih metode pengambilan data sesuai ketersediaan kredensial atau jenis input pengguna:

1. **Tanpa Login / Tanpa OAuth (Langsung Jalan)**:
   - Gunakan `threads-mcp:threads_discover_public_posts` dengan `query` topik yang dicari dan `enrichMetadata: true`.
   - Jika pengguna memberikan satu atau beberapa tautan Threads spesifik (`threads.com/@.../post/...`), panggil `threads-mcp:threads_fetch_public_url`.
   - Untuk pencarian tambahan yang lebih luas, kombinasikan dengan `search_web` (`site:threads.com` / `site:threads.net`) lalu ekstrak isi lengkapnya memakai `threads_fetch_public_url`.
2. **Dengan Resmi Meta Threads API (Jika `THREADS_APP_ID` & `THREADS_APP_SECRET` atau `THREADS_ACCESS_TOKEN` terisi)**:
   - Gunakan `threads-mcp:threads_search_keyword` (`searchType: "RECENT"` atau `"TOP"`).
   - Gunakan `threads-mcp:threads_get_conversation` atau `threads-mcp:threads_get_replies` untuk mengambil utas lanjutan (thread panjang di kolom balasan).

### 2. Saring Ketat (WAJIB ADA WEBSITE / REPO AKTIF) & Kategorikan Temuan
- **ATURAN EMAS (MANDATORY LIVE WEBSITE / REPO)**:
  - **DILARANG KERAS** memasukkan kartu yang hanya berupa opini, curhat, pertanyaan kosong, atau utas "comment MAU nanti dikirim DM" tanpa menyertakan alamat website/aplikasi/repositori yang nyata untuk dibuka tim!
  - Setiap temuan yang layak masuk ke board `REFF AI` **WAJIB** memiliki minimal **1 URL Website / Web App / Repositori GitHub tujuan** yang nyata dan bisa dikunjungi (selain URL utas Threads itu sendiri).
  - Sebelum membuat kartu, **verifikasi bahwa website tujuan benar-benar bisa diakses (HTTP 200/3xx, bukan domain mati/parkir)** dan lampirkan baik **URL Website Tujuan** maupun **URL Sumber Threads** di bagian `links` serta `### Rujukan` kartu!
- **Cakup Berita Terbaru & Hidden Gems Lama**:
  - Cari tidak hanya topik viral hari ini, tetapi juga **permata tersembunyi (*hidden gems*) / utas lama yang tenggelam** dengan memvariasikan kata kunci pencarian (misal kombinasi tahun/istilah spesifik seperti `open source web tool`, `underrated website developer`, `free design tool`, `shadcn component`, `free api tier`, `prompt template web`, dll.).
- Cek apakah website atau tautan postingan Threads tersebut sudah pernah dimasukkan ke kartu di board `REFF AI` (`udp-board:get_board` / `udp-board:search_cards`) agar **100% bebas duplikat**.
- Tentukan kategori terbaik untuk setiap temuan. Jika list kategori tersebut belum tersedia di board `REFF AI`, panggil `udp-board:create_list` (`board: "cmwxllxv1001gmb01yscnwcfz"`, `title: "<Nama Kategori>"`).

### 3. Buat Kartu yang Mudah Dicerna & Jelaskan Kegunaan PER ITEM (`writing_guide`)
Saat memanggil `udp-board:create_card` (atau `update_card`), **WAJIB** mematuhi aturan `writing_guide` sekaligus menyusun isi kartu agar **sangat mudah dibaca sekilas oleh siapa pun di tim**:
- **Judul Kartu**: Kata kerja/inti manfaat + topik jelas dalam Bahasa Indonesia (maks ~80 karakter).
- **DILARANG**: Menyisipkan gambar markdown `![...](...)` di deskripsi, menulis path komputer lokal (`C:\...`), menyebut nama file tanpa tautan, atau menulis bagian `### Rujukan` tanpa tautan URL aktif.
- **Lampiran Tautan (`links`)**: Masukkan seluruh URL Website/Repo tujuan yang aktif beserta URL postingan Threads asli.
- **ATURAN WAJIB BEDAH PER ITEM (Skill / AI / Prompt / Website)**:
  Jangan pernah menulis daftar nama tool/prompt/model secara menggumpal! Untuk **SETIAP** Skill, AI/Model, Prompt, atau Website yang ada di dalam kartu, jabarkan satu per satu secara terpisah dan rapi menggunakan struktur poin ini di bawah `### Yang perlu dilakukan`:
  - **Nama Item + Tautan Aktif** (`[Buka Website](https://...)`)
  - **Dibuat untuk apa**: Tujuan utama pembuatannya dalam 1 kalimat bahasa sehari-hari yang gampang dicerna.
  - **Kegunaan praktis buat kita**: Kapan & di bagian kerjaan mana tim kita memakainya (misal: saat bikin hero landing page, saat hemat kuota coding agent, saat bikin pitch deck klien).
  - **Cara pakai singkat**: Langkah cepat atau teks prompt siap salin (*copy-paste*).
- **Template Struktur Deskripsi Kartu (`description`)**:
  ```markdown
  ### Latar belakang
  Ringkasan singkat masalah/kebutuhan yang dibantu oleh temuan ini dan siapa sumber kurasinya di Threads (@username).

  ### Yang perlu dilakukan
  Berikut rincian kegunaan setiap [Skill / AI / Prompt / Website] yang tersedia agar mudah dipilih sesuai kebutuhan:

  1. **[Nama Skill / AI / Prompt / Web 1]** — [Buka Website](https://contoh.com)
     - **Dibuat untuk**: Menjelaskan tujuan utama dibuatnya tool/skill/prompt ini dengan bahasa sederhana.
     - **Kegunaan buat tim**: Manfaat nyata dan kapan waktu terbaik memakainya pada pekerjaan kita.
     - **Cara pakai**: Langkah ringkas pemakaian / klaim / isi prompt siap salin.

  2. **[Nama Skill / AI / Prompt / Web 2]** — [Buka Website](https://contoh2.com)
     - **Dibuat untuk**: ...
     - **Kegunaan buat tim**: ...
     - **Cara pakai**: ...

  ### Kriteria selesai
  Tim mengetahui fungsi spesifik tiap item di atas dan dapat langsung membuka tautan websitenya sewaktu-waktu dibutuhkan.

  ### Rujukan
  - **Website / Repositori Tujuan** — Penjelasan singkat layanan.
    [Buka Website](https://contoh.com)
    Isinya: Ringkasan 1 kalimat halaman tujuan.
  - **Utas Threads oleh @username** — Postingan publik di Threads.
    [Buka postingan Threads](https://www.threads.com/@username/post/XXXX)
    Isinya: Penjelasan ringkas 1-2 kalimat mengenai isi utas asli.
  ```

### 4. Kirim Notifikasi Desktop & Pengingat Kartu (Khusus Temuan Baru / AI Gratis / API Token Gratis)
Setiap kali berhasil menambahkan kartu baru ke board `REFF AI` (terutama jika menemukan **AI Gratis / API Token Gratis / Bansos AI umum**):
1. Set `reminder` pada kartu baru di `udp-board:create_card` (format `YYYY-MM-DD HH:mm` WIB, misal 5 menit ke depan) atau tambahkan label `"Penting"` untuk temuan **AI Gratis / API Token Gratis** agar memicu lonceng notifikasi di web `erp.udp.co.id`.
2. Jalankan skrip notifikasi desktop Windows agar pengguna langsung mendapat pop-up pemberitahuan real-time di layar:
   ```powershell
   node "C:/Users/Indra Wijaya/.gemini/config/skills/threads-udp-curator/scripts/notify-toast.mjs" "REFF AI — Temuan Baru!" "<Ringkasan kartu baru & website tujuan>"
   ```
