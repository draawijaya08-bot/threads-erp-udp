import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');

const args = process.argv.slice(2);
const tokenIdx = args.indexOf('--token');
const udpToken = tokenIdx !== -1 ? args[tokenIdx + 1] : process.env.UDP_PAT_TOKEN;

const geminiConfigDir = path.join(os.homedir(), '.gemini', 'config');
const mcpConfigPath = path.join(geminiConfigDir, 'mcp_config.json');
const targetSkillDir = path.join(geminiConfigDir, 'skills', 'threads-udp-curator');
const sourceSkillDir = path.join(repoRoot, 'skills', 'threads-udp-curator');
const distEntry = path.join(repoRoot, 'dist', 'index.js');

if (!fs.existsSync(distEntry)) {
  console.error('dist/index.js belum ditemukan. Jalankan "pnpm run build" terlebih dahulu.');
  process.exit(1);
}

fs.mkdirSync(geminiConfigDir, { recursive: true });

// 1. Copy skill threads-udp-curator
if (fs.existsSync(sourceSkillDir)) {
  fs.cpSync(sourceSkillDir, targetSkillDir, { recursive: true, force: true });
  console.log(`✅ Skill threads-udp-curator terpasang ke: ${targetSkillDir}`);
}

// 2. Register threads-mcp (and udp-board if --token provided) in ~/.gemini/config/mcp_config.json
let mcpConfig = { mcpServers: {} };
if (fs.existsSync(mcpConfigPath)) {
  try {
    mcpConfig = JSON.parse(fs.readFileSync(mcpConfigPath, 'utf8'));
    if (!mcpConfig.mcpServers || typeof mcpConfig.mcpServers !== 'object') {
      mcpConfig.mcpServers = {};
    }
  } catch (err) {
    console.error(`⚠️ Gagal membaca ${mcpConfigPath}, membuat konfigurasi baru:`, err.message);
    mcpConfig = { mcpServers: {} };
  }
}

mcpConfig.mcpServers['threads-mcp'] = {
  command: 'node',
  args: [distEntry],
  env: {
    THREADS_APP_ID: '',
    THREADS_APP_SECRET: '',
  },
  disabled: false,
};

if (udpToken) {
  mcpConfig.mcpServers['udp-board'] = {
    serverUrl: 'https://erp.udp.co.id/api/mcp',
    headers: {
      Authorization: `Bearer ${udpToken}`,
    },
  };
  console.log('✅ Server MCP udp-board ikut dikonfigurasi dengan token Anda.');
} else if (!mcpConfig.mcpServers['udp-board']) {
  console.log('ℹ️  Server udp-board belum ada di mcp_config.json. Jalankan ulang dengan --token <UDP_PAT_ANDA> atau tambahkan manual.');
}

fs.writeFileSync(mcpConfigPath, JSON.stringify(mcpConfig, null, 2), 'utf8');
console.log(`✅ Server threads-mcp terdaftar di: ${mcpConfigPath}`);
console.log('🎉 Selesai! Silakan restart/reload MCP Servers di Antigravity agar langsung aktif.');
