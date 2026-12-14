// /api/reviews
//   GET  → review yang sudah disetujui staff (paling baru dulu)
//   POST → kirim review baru; masuk antrean "pending" sampai disetujui staff di /admin.html
// Penyimpanan: Cloudflare KV (binding REVIEWS). Opsional: env REVIEW_WEBHOOK = URL webhook Discord buat notifikasi staff.

const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", ...extra } });

const clean = (s, max) => String(s ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

async function sha(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function onRequestGet({ env }) {
  const list = (await env.REVIEWS.get("approved", "json")) || [];
  return json({ reviews: list.slice(0, 40) }, 200, { "cache-control": "public, max-age=60" });
}

export async function onRequestPost({ request, env }) {
  let body;
  try { body = await request.json(); } catch { return json({ error: "Format data nggak valid." }, 400); }

  if (body.website) return json({ ok: true }); // honeypot: bot spam diam-diam diabaikan

  const name = clean(body.name, 40);
  const user = clean(body.user, 32).replace(/^@/, "").toLowerCase();
  const text = clean(body.text, 280);
  const rating = Math.round(Number(body.rating));

  if (name.length < 2) return json({ error: "Nama minimal 2 huruf ya." }, 400);
  if (user && !/^[a-z0-9._]{2,32}$/.test(user)) return json({ error: "Username Discord cuma boleh huruf kecil, angka, titik, dan underscore." }, 400);
  if (!(rating >= 1 && rating <= 5)) return json({ error: "Pilih bintang 1 sampai 5 dulu." }, 400);
  if (text.length < 10) return json({ error: "Review minimal 10 karakter." }, 400);
  if (/(https?:\/\/|discord\.gg|www\.)/i.test(text)) return json({ error: "Review nggak boleh berisi link." }, 400);

  // batas kirim: 1 review per 10 menit per perangkat/jaringan
  const ip = request.headers.get("cf-connecting-ip") || "0";
  const rlKey = "rl:" + (await sha(ip + (env.ADMIN_KEY || "")));
  if (await env.REVIEWS.get(rlKey)) return json({ error: "Kamu baru aja kirim review. Coba lagi 10 menit lagi ya." }, 429);
  await env.REVIEWS.put(rlKey, "1", { expirationTtl: 600 });

  const id = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
  const review = { id, name, user, rating, text, createdAt: new Date().toISOString() };
  await env.REVIEWS.put("pending:" + id, JSON.stringify(review), { expirationTtl: 60 * 60 * 24 * 60 });

  if (env.REVIEW_WEBHOOK) {
    const stars = "★".repeat(rating) + "☆".repeat(5 - rating);
    await fetch(env.REVIEW_WEBHOOK, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        username: "Savoir Website",
        allowed_mentions: { parse: [] },
        embeds: [{ title: "Review baru nunggu persetujuan", description: `**${name}**${user ? ` (@${user})` : ""} · ${stars}\n\n${text}`, color: 0xc9a86a }],
      }),
    }).catch(() => {});
  }

  return json({ ok: true }, 201);
}
