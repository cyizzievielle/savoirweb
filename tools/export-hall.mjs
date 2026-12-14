// Ambil data Hall of Fame (Member of the Month + leaderboard bulanan) langsung dari database bot Savoir Assistant,
// lalu tulis ke hall.js yang dibaca website.
//
// Pakai di laptop:  node tools/export-hall.mjs [path-ke-folder-bot]
//   Default folder bot: ../discord-js-bot (di sebelah folder website). MONGO_CONNECTION & BOT_TOKEN dibaca dari .env bot.
// Pakai di GitHub Actions: MONGO_CONNECTION & BOT_TOKEN diisi dari GitHub Secrets, mongoose di-install oleh workflow.
// Kedua rahasia itu cuma dibaca, nggak pernah ditulis ke website.

import { createRequire } from "node:module";
import { existsSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const siteDir = path.resolve(here, "..");
const botDir = path.resolve(process.argv[2] || path.join(siteDir, "..", "discord-js-bot"));
const hasBot = existsSync(path.join(botDir, "package.json"));
const req = createRequire(hasBot ? path.join(botDir, "package.json") : path.join(siteDir, "package.json"));
if (hasBot && !process.env.MONGO_CONNECTION) req("dotenv").config({ path: path.join(botDir, ".env") });
const mongoose = req("mongoose");

const GUILD_ID = "1574771888327229564";
const TOP_N = 5;
const { MONGO_CONNECTION, BOT_TOKEN } = process.env;
if (!MONGO_CONNECTION || !BOT_TOKEN) throw new Error("MONGO_CONNECTION / BOT_TOKEN nggak ketemu di .env bot");

// sama dengan defaultProgressionTiers di src/commands/stats/xp.js
const TIERS = [
  ["Newcomer", 1], ["Regular", 6], ["Familiar", 11], ["Established", 21], ["Distinguished", 31],
  ["Prestige", 41], ["Elite", 51], ["Icon", 66], ["Legend", 81],
];
const tierOf = (lv) => TIERS.filter(([, min]) => lv >= min).pop()?.[0] || "Newcomer";

// zona waktu WIB, sama dengan bot
const wib = new Date(Date.now() + 7 * 3600e3);
const monthKey = `${wib.getUTCFullYear()}-${String(wib.getUTCMonth() + 1).padStart(2, "0")}`;
const monthLabel = (key) => {
  const [y, m] = key.split("-").map(Number);
  return new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric", timeZone: "UTC" }).format(Date.UTC(y, m - 1, 1));
};

const loose = (name) => mongoose.models[name] || mongoose.model(name, new mongoose.Schema({}, { strict: false }));
const MonthlyStats = loose("monthly-stats");
const MemberStats = loose("member-stats");
const MonthlyConfig = loose("monthly-config");

const userCache = new Map();
async function discordUser(id) {
  if (userCache.has(id)) return userCache.get(id);
  const res = await fetch(`https://discord.com/api/v10/users/${id}`, { headers: { Authorization: `Bot ${BOT_TOKEN}` } });
  if (res.status === 429) {
    const wait = (await res.json()).retry_after || 1;
    await new Promise((r) => setTimeout(r, wait * 1000 + 100));
    return discordUser(id);
  }
  const u = res.ok ? await res.json() : null;
  let nick = "", premiumSince = "";
  const mr = await fetch(`https://discord.com/api/v10/guilds/${GUILD_ID}/members/${id}`, { headers: { Authorization: `Bot ${BOT_TOKEN}` } });
  if (mr.ok) { const m = await mr.json(); nick = m.nick || ""; premiumSince = m.premium_since || ""; }
  const out = u ? {
    premiumSince,
    name: nick || u.global_name || u.username,
    user: u.username,
    avatar: u.avatar ? `https://cdn.discordapp.com/avatars/${id}/${u.avatar}.${u.avatar.startsWith("a_") ? "gif" : "png"}?size=256` : "",
  } : { name: "Savoirist", user: "", avatar: "" };
  userCache.set(id, out);
  return out;
}

async function levelOf(id) {
  const s = await MemberStats.findOne({ guild_id: GUILD_ID, member_id: id }).lean();
  const lv = s?.level || 1;
  return { lv, label: `Lv ${lv} · ${tierOf(lv)}` };
}

const fmtNum = (n) => {
  n = Number(n) || 0;
  return n >= 1000 ? `${(n / 1000).toLocaleString("id-ID", { maximumFractionDigits: 1 })}K` : n.toLocaleString("id-ID");
};
const fmtHours = (sec) => `${Math.round((Number(sec) || 0) / 3600).toLocaleString("id-ID")}`;

await mongoose.connect(MONGO_CONNECTION);
try {
  // ---- leaderboard bulan ini per kategori (sama dengan panel #monthly-leaderboard / fetchCategoryEntries di bot)
  const fmtVoice = (sec) => { const t = Math.floor((sec || 0) / 60), h = Math.floor(t / 60), m = t % 60; return h > 0 ? `${h}j ${m}m` : `${m} menit`; };
  const CATS = {
    chat: ["chatMessages", (r) => [`${Number(r.chatMessages).toLocaleString("id-ID")} Pesan`, `${Number(r.chatXp || 0).toLocaleString("id-ID")} XP`]],
    voice: ["voiceSeconds", (r) => [fmtVoice(r.voiceSeconds), "Total durasi VC"]],
    donate: ["donateAmount", (r) => [`Rp ${Number(r.donateAmount).toLocaleString("id-ID")}`, "Saweria Support"]],
    booster: ["boosterPoints", (r, u) => [`${r.boosterPoints} Hari Boost`, u.premiumSince ? `Sejak ${new Date(u.premiumSince).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })}` : "Pernah Boost"]],
  };
  const boards = {};
  for (const [cat, [field, fmt]] of Object.entries(CATS)) {
    const rows = await MonthlyStats.find({ guildId: GUILD_ID, monthKey, [field]: { $gt: 0 } }).sort({ [field]: -1 }).limit(TOP_N).lean();
    boards[cat] = [];
    for (const r of rows) {
      const { premiumSince, ...u } = await discordUser(r.userId);
      const { label } = await levelOf(r.userId);
      const [valueText, subText] = fmt(r, { premiumSince });
      boards[cat].push({ ...u, id: r.userId, level: label, value: r[field] || 0, valueText, subText });
    }
  }
  const top = boards.chat;

  // ---- Member of the Month: pemenang yang lagi pegang role, statistiknya dari bulan dia menang
  const cfg = await MonthlyConfig.findOne({ guildId: GUILD_ID }).lean();
  let motm = null;
  const motmId = cfg?.currentMotmUserId;
  if (motmId) {
    const wonKey = cfg.lastFinalizedMonth || "";
    const st = wonKey ? await MonthlyStats.findOne({ guildId: GUILD_ID, monthKey: wonKey, userId: motmId }).lean() : null;
    const { premiumSince: _p2, ...u } = await discordUser(motmId);
    const { label } = await levelOf(motmId);
    motm = {
      ...u, id: motmId, level: label,
      month: wonKey ? monthLabel(wonKey) : "",
      stats: st ? [["Pesan", fmtNum(st.chatMessages)], ["Jam VC", fmtHours(st.voiceSeconds)], ["XP bulan itu", fmtNum(st.chatXp)]] : [],
    };
  }

  // belum ada pemenang resmi: tampilkan kandidat terkuat bulan ini (formula sama dengan finalizeMonth di bot)
  if (!motm) {
    const all = await MonthlyStats.find({ guildId: GUILD_ID, monthKey }).lean();
    const mode = cfg?.motmMode || "combined";
    const maxChat = Math.max(1, ...all.map((x) => x.chatMessages || 0));
    const maxVoice = Math.max(1, ...all.map((x) => x.voiceSeconds || 0));
    const score = (x) => mode === "chat" ? (x.chatMessages || 0) : ((x.chatMessages || 0) / maxChat) * 0.5 + ((x.voiceSeconds || 0) / maxVoice) * 0.5;
    const best = all.filter((x) => score(x) > 0).sort((p, q) => score(q) - score(p))[0];
    if (best) {
      const { premiumSince: _p1, ...u } = await discordUser(best.userId);
      const { label } = await levelOf(best.userId);
      motm = {
        ...u, id: best.userId, level: label, provisional: true, month: monthLabel(monthKey),
        stats: [["Pesan", fmtNum(best.chatMessages)], ["Jam VC", fmtHours(best.voiceSeconds)], ["XP bulan ini", fmtNum(best.chatXp)]],
      };
    }
  }

  const hall = {
    updated: new Date().toISOString(),
    month: monthLabel(monthKey),
    levels: TIERS.map(([n]) => n),
    motm,
    boards,
    top,
  };
  const file = path.join(siteDir, "public", "js", "hall.js");
  writeFileSync(file, `// Dibuat otomatis oleh tools/export-hall.mjs dari database bot. Jangan diedit manual.\nwindow.SAVOIR_HALL = ${JSON.stringify(hall, null, 2)};\n`);
  console.log(`hall.js ditulis: MOTM ${motm ? motm.name + (motm.provisional ? " (kandidat)" : "") : "(belum ada)"}, leaderboard ${hall.month}: ${Object.entries(boards).map(([k, v]) => k + " " + v.length).join(", ")}`);
} finally {
  await mongoose.disconnect();
}
