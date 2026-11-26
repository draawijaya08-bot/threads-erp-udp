# Threads MCP & ERP UDP (`REFF AI`) Curator

MCP Server untuk **scalping & kurasi informasi dari Threads.com** (web gratis coding, referensi UI/UX, skill agent, prompt AI gratis, serta bansos/API token AI gratis) yang langsung terhubung ke **Board `REFF AI`** di `https://erp.udp.co.id/`.

Berjalan langsung dalam **Public-Read Mode** (tanpa wajib membuat Meta Developer App / OAuth), dan juga mendukung Meta Threads Graph API v1.0 resmi jika kredensial diisi.

---

## Cara Install Cepat (Untuk Anggota Tim UDP)

Cukup jalankan 3 langkah ini di terminal (pastikan sudah terpasang **Node.js 18+** dan **pnpm**):

```bash
# 1. Clone repo ini
git clone https://github.com/draawijaya08-bot/threads-erp-udp.git
cd threads-erp-udp

# 2. Install dependensi & build
pnpm install
pnpm run build

# 3. Daftarkan otomatis MCP + Skill ke Antigravity (~/.gemini/config)
# Ganti <TOKEN_ERP_ANDA> dengan Personal Access Token (udp_pat_...) akun erp.udp.co.id Anda
node scripts/install.mjs --token <TOKEN_ERP_ANDA>
```

> **Catatan:** Jika `udp-board` sudah terpasang sebelumnya di `mcp_config.json`, cukup jalankan `node scripts/install.mjs` tanpa `--token`.

Setelah selesai, **reload / restart panel MCP Servers** di Antigravity, lalu langsung beri perintah ke agen, misalnya:
> *"Cari di Threads info web gratis untuk coding, referensi UI/UX, dan bansos AI terbaru lalu masukkan ke REFF AI"*

---

## Fitur Utama

### 1. Tools Pencarian Publik (Tanpa Login / Tanpa OAuth Meta)
- **`threads_discover_public_posts`**: Mengambil postingan publik langsung dari pencarian Threads.com berdasarkan kata kunci (disarankan 1–2 kata, misal `bansos ai`, `openrouter`, `shadcn`, `claude skills`).
- **`threads_fetch_public_url`**: Mengekstrak isi lengkap utas bersambung (*multi-part thread*), penulis `@username`, dan metadata dari URL postingan Threads publik.

### 2. Tools Resmi Meta Threads API v1.0 (Opsional dengan OAuth / Token)
- `threads_search_keyword`, `threads_get_profile`, `threads_get_threads`, `threads_get_thread`, `threads_create_thread`, `threads_reply_to_thread`, `threads_get_insights`, `threads_get_replies`, `threads_get_conversation`.

### 3. Skill Kurator ERP UDP (`skills/threads-udp-curator`)
- Otomatis memeriksa duplikasi kartu di board `REFF AI` (`erp.udp.co.id`).
- Memastikan setiap temuan memiliki **URL website/repositori aktif** yang nyata.
- Menjabarkan kegunaan setiap Skill, AI/Model, Prompt, atau Website secara rinci (tujuan pembuatan, kegunaan praktis, dan cara pakai).
- Otomatis membuat List kategori baru jika ditemukan kategori di luar list yang ada.

---

## Konfigurasi Manual `mcp_config.json` (Opsional)

Jika ingin mendaftarkan secara manual di `~/.gemini/config/mcp_config.json`:

```json
{
  "mcpServers": {
    "threads-mcp": {
      "command": "node",
      "args": ["/PATH/KE/threads-erp-udp/dist/index.js"],
      "env": {
        "THREADS_APP_ID": "",
        "THREADS_APP_SECRET": ""
      },
      "disabled": false
    },
    "udp-board": {
      "serverUrl": "https://erp.udp.co.id/api/mcp",
      "headers": {
        "Authorization": "Bearer <TOKEN_UDP_PAT_ANDA>"
      }
    }
  }
}
```
