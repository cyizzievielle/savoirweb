/**
 * Ambil PP, banner, warna profil & avatar decoration semua staff dari Discord,
 * simpan gambarnya ke assets/staff/, dan tulis hasilnya ke staff-profiles.js.
 *
 * Jalankan (token TIDAK disimpan di mana pun, cuma dibaca dari environment):
 *   PowerShell:  $env:DISCORD_TOKEN="token-bot"; node tools/fetch-discord.mjs
 *   Git Bash:    DISCORD_TOKEN="token-bot" node tools/fetch-discord.mjs
 *
 * Jalankan ulang kapan aja kalau staff ganti PP/banner.
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TOKEN = process.env.DISCORD_TOKEN;
if (!TOKEN) {
  console.error("DISCORD_TOKEN belum di-set. Lihat cara jalanin di atas file ini.");
  process.exit(1);
}

// baca data.js
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, "public", "js", "data.js"), "utf8"), ctx);
const staff = new Map();
for (const d of ctx.window.SAVOIR.staffTree) for (const m of d.members) if (/^\d{15,22}$/.test(m.id || "")) staff.set(m.id, m.user);

const outDir = path.join(root, "public", "assets", "staff");
fs.mkdirSync(outDir, { recursive: true });
const CDN = "https://cdn.discordapp.com";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const safe = (s) => s.replace(/[^\w.-]/g, "_");

async function api(url) {
  for (let tries = 0; tries < 4; tries++) {
    const r = await fetch(url, { headers: { Authorization: `Bot ${TOKEN}`, "User-Agent": "SavoirWebsite (static, 1.0)" } });
    if (r.status === 429) { const j = await r.json().catch(() => ({})); await sleep((j.retry_after || 1) * 1000 + 100); continue; }
    if (r.status === 401) throw new Error("Token ditolak Discord (401). Cek lagi token bot-nya.");
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  }
  throw new Error("Kena rate limit terus");
}
async function download(url, file) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`gagal download ${r.status}`);
  fs.writeFileSync(path.join(outDir, file), Buffer.from(await r.arrayBuffer()));
  return `assets/staff/${file}`;
}

const profiles = {};
for (const [id, user] of staff) {
  try {
    const u = await api(`https://discord.com/api/v10/users/${id}`);
    const ext = (h) => (h.startsWith("a_") ? "gif" : "png");
    const p = { globalName: u.global_name || null, avatar: null, banner: null, color: null, deco: null };
    const base = safe(user);
    if (u.avatar) p.avatar = await download(`${CDN}/avatars/${id}/${u.avatar}.${ext(u.avatar)}?size=256`, `${base}-avatar.${ext(u.avatar)}`);
    if (u.banner) p.banner = await download(`${CDN}/banners/${id}/${u.banner}.${ext(u.banner)}?size=600`, `${base}-banner.${ext(u.banner)}`);
    if (typeof u.accent_color === "number") p.color = "#" + u.accent_color.toString(16).padStart(6, "0");
    const deco = u.avatar_decoration_data?.asset;
    if (deco) p.deco = await download(`${CDN}/avatar-decoration-presets/${deco}.png?size=240&passthrough=true`, `${base}-deco.png`);
    profiles[id] = p;
    console.log(`✓ ${user.padEnd(16)} pp:${p.avatar ? "ya" : "-"}  banner:${p.banner ? "ya" : p.color ? "warna" : "-"}  deco:${p.deco ? "ya" : "-"}`);
  } catch (e) {
    console.log(`✗ ${user.padEnd(16)} ${e.message}`);
    if (/401/.test(e.message)) process.exit(1);
  }
  await sleep(300);
}

fs.writeFileSync(
  path.join(root, "public", "js", "staff-profiles.js"),
  `/* AUTO-GENERATED oleh tools/fetch-discord.mjs — ${new Date().toISOString()}\n   Jangan diedit manual; jalankan ulang script-nya. */\nwindow.SAVOIR_PROFILES = ${JSON.stringify(profiles, null, 2)};\n`
);
console.log(`\nSelesai: ${Object.keys(profiles).length}/${staff.size} staff → staff-profiles.js`);
