// Ambil data Hall of Fame (Member of the Month + leaderboard bulanan) langsung dari database bot Savoir Assistant,
// lalu tulis ke hall.js yang dibaca website.
//
// Pakai:   node tools/export-hall.mjs [path-ke-folder-bot]
// Default folder bot: ../discord-js-bot (di sebelah folder website).
// Butuh MONGO_CONNECTION dan BOT_TOKEN di file .env bot. Keduanya cuma dibaca, nggak pernah ditulis ke website.

import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const siteDir = path.resolve(here, "..");
const botDir = path.resolve(process.argv[2] || path.join(siteDir, "..", "discord-js-bot"));
const botRequire = createRequire(path.join(botDir, "package.json"));
botRequire("dotenv").config({ path: path.join(botDir, ".env") });
const mongoose = botRequire("mongoose");

const GUILD_ID = "1574771888327229564";
const TOP_N = 8;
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
  const out = u ? {
    name: u.global_name || u.username,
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
  // ---- leaderboard bulan ini: urut XP chat bulanan (sama dengan panel #monthly-leaderboard)
  const rows = await MonthlyStats.find({ guildId: GUILD_ID, monthKey, chatXp: { $gt: 0 } }).sort({ chatXp: -1 }).limit(TOP_N).lean();
  const top = [];
  for (const r of rows) {
    const u = await discordUser(r.userId);
    const { label } = await levelOf(r.userId);
    top.push({ ...u, id: r.userId, level: label, xp: r.chatXp || 0 });
  }

  // ---- Member of the Month: pemenang yang lagi pegang role, statistiknya dari bulan dia menang
  const cfg = await MonthlyConfig.findOne({ guildId: GUILD_ID }).lean();
  let motm = null;
  const motmId = cfg?.currentMotmUserId;
  if (motmId) {
    const wonKey = cfg.lastFinalizedMonth || "";
    const st = wonKey ? await MonthlyStats.findOne({ guildId: GUILD_ID, monthKey: wonKey, userId: motmId }).lean() : null;
    const u = await discordUser(motmId);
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
      const u = await discordUser(best.userId);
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
    top,
  };
  const file = path.join(siteDir, "hall.js");
  writeFileSync(file, `// Dibuat otomatis oleh tools/export-hall.mjs dari database bot. Jangan diedit manual.\nwindow.SAVOIR_HALL = ${JSON.stringify(hall, null, 2)};\n`);
  console.log(`hall.js ditulis: MOTM ${motm ? motm.name + (motm.provisional ? " (kandidat)" : "") : "(belum ada)"}, ${top.length} orang di leaderboard ${hall.month}`);
} finally {
  await mongoose.disconnect();
}
