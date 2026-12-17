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
const TOKEN = process.env.DISCORD_TOKEN || process.env.BOT_TOKEN;
if (!TOKEN) {
  console.error("DISCORD_TOKEN belum di-set. Lihat cara jalanin di atas file ini.");
  process.exit(1);
}

// baca data.js
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, "public", "js", "data.js"), "utf8"), ctx);
const tree = ctx.window.SAVOIR.staffTree;
const guild = "1574771888327229564";
const guildApi = `https://discord.com/api/v10/guilds/${guild}`;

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

const profileFile = path.join(root, "public", "js", "staff-profiles.js");
if (fs.existsSync(profileFile)) vm.runInNewContext(fs.readFileSync(profileFile, "utf8"), ctx);
const members = new Map();
const roster = {};
try {
  const roles = new Set((await api(guildApi + "/roles")).map(r => r.id));
  const active = tree.filter(d => roles.has(d.roleId));
  if (!active.length) throw new Error("Role staff tidak ditemukan");
  let after = "0";
  while (true) {
    const page = await api(`${guildApi}/members?limit=1000&after=${after}`);
    for (const m of page) {
      if (!m.user.bot && active.some(d => m.roles.includes(d.roleId))) members.set(m.user.id, m);
    }
    if (page.length < 1000) break;
    after = page.at(-1).user.id;
  }
  if (!members.size) throw new Error("Daftar staff kosong");
  for (const d of active) {
    const ids = [...members.keys()].filter(id => members.get(id).roles.includes(d.roleId));
    const order = new Map(d.members.map((m, i) => [m.id, i]));
    roster[d.roleId] = ids.sort((a, b) => (order.get(a) ?? Infinity) - (order.get(b) ?? Infinity));
    console.log(d.division, ids.length);
  }
} catch (error) {
  members.clear();
  console.warn("Sinkronisasi role gagal, pakai daftar lokal.", error.message);
}
const staff = new Map();
for (const d of tree) {
  const ids = roster[d.roleId] ?? ctx.window.SAVOIR_ROSTER?.[d.roleId] ?? d.members.map(m => m.id);
  roster[d.roleId] = ids;
  for (const id of ids) staff.set(id, members.get(id)?.user.username || d.members.find(m => m.id === id)?.user || id);
}
const profiles = {};
for (const [id, user] of staff) {
  try {
    const u = await api(`https://discord.com/api/v10/users/${id}`);
    const ext = (h) => (h.startsWith("a_") ? "gif" : "png");
    const m = members.get(id);
    const p = { username: u.username, globalName: m?.nick || u.global_name || u.username, avatar: null, banner: null, color: null, deco: null };
    const base = safe(user);
    for (const key of ["avatar", "banner"]) {
      const hash = m?.[key] || u[key];
      if (!hash) continue;
      const prefix = m?.[key] ? `guilds/${guild}/users/${id}/${key}s` : `${key}s/${id}`;
      const url = `${CDN}/${prefix}/${hash}.${ext(hash)}?size=${key === "avatar" ? 256 : 512}`;
      p[key] = await download(url, `${base}-${key}.${ext(hash)}`).catch(() => url);
    }
    if (typeof u.accent_color === "number") p.color = "#" + u.accent_color.toString(16).padStart(6, "0");
    const deco = m?.avatar_decoration_data?.asset || u.avatar_decoration_data?.asset;
    if (deco) p.deco = await download(`${CDN}/avatar-decoration-presets/${deco}.png?size=240&passthrough=true`, `${base}-deco.png`);
    profiles[id] = p;
    console.log(`✓ ${user.padEnd(16)} pp:${p.avatar ? "ya" : "-"}  banner:${p.banner ? "ya" : p.color ? "warna" : "-"}  deco:${p.deco ? "ya" : "-"}`);
  } catch (e) {
    const cached = ctx.window.SAVOIR_PROFILES?.[id];
    const m = members.get(id);
    if (m) profiles[id] = { ...cached, username: m.user.username, globalName: m.nick || m.user.global_name || m.user.username };
    else if (cached) profiles[id] = cached;
    console.log(`✗ ${user.padEnd(16)} ${e.message}`);
    if (/401/.test(e.message)) process.exit(1);
  }
  await sleep(300);
}

fs.writeFileSync(
  profileFile,
  `/* AUTO-GENERATED oleh tools/fetch-discord.mjs — ${new Date().toISOString()} */\nwindow.SAVOIR_ROSTER = ${JSON.stringify(roster, null, 2)};\nwindow.SAVOIR_PROFILES = ${JSON.stringify(profiles, null, 2)};\n`
);
console.log(`\nSelesai: ${Object.keys(profiles).length}/${staff.size} staff → staff-profiles.js`);
