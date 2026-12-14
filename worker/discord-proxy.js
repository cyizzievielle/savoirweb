/**
 * Savoir — Discord profile proxy (Cloudflare Worker)
 *
 * Kenapa perlu ini? Banner profil Discord cuma bisa diambil lewat API resmi
 * pakai BOT TOKEN, dan token itu nggak boleh ditaruh di website (bisa dicuri).
 * Worker ini nyimpen token-nya secara rahasia, lalu cuma ngembaliin data publik
 * (avatar, banner, warna banner, avatar decoration).
 *
 * Setup singkat:
 *  1. https://discord.com/developers/applications → New Application → Bot → Reset Token → copy.
 *     (Bot nggak perlu di-invite ke server untuk endpoint /users/{id}.)
 *  2. https://dash.cloudflare.com → Workers & Pages → Create Worker → paste file ini → Deploy.
 *  3. Worker → Settings → Variables and Secrets → tambah Secret: BOT_TOKEN = token tadi.
 *     Opsional: tambah juga GUILD_ID = Server ID Savoir, biar PP/banner/nickname KHUSUS SERVER ikut kepakai
 *     (bot-nya harus ada di server itu; nggak butuh intent tambahan).
 *  4. Isi data.js: discordProxy: "https://<nama-worker>.<akun>.workers.dev/{id}"
 */
export default {
  async fetch(request, env, ctx) {
    const cors = {
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET, OPTIONS",
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });

    const id = new URL(request.url).pathname.split("/").filter(Boolean).pop() || "";
    if (!/^\d{15,22}$/.test(id)) {
      return new Response(JSON.stringify({ error: "invalid id" }), { status: 400, headers: { ...cors, "content-type": "application/json" } });
    }

    // cache 1 jam biar nggak kena rate limit Discord
    const cache = caches.default;
    const key = new Request(`https://savoir-cache/${id}`);
    const hit = await cache.match(key);
    if (hit) return hit;

    const auth = { headers: { Authorization: `Bot ${env.BOT_TOKEN}` } };
    const [r, gm] = await Promise.all([
      fetch(`https://discord.com/api/v10/users/${id}`, auth),
      // opsional: profil khusus server (butuh secret GUILD_ID & bot ada di server itu)
      env.GUILD_ID ? fetch(`https://discord.com/api/v10/guilds/${env.GUILD_ID}/members/${id}`, auth) : null,
    ]);
    if (!r.ok) {
      return new Response(JSON.stringify({ error: r.status }), { status: r.status, headers: { ...cors, "content-type": "application/json" } });
    }
    const u = await r.json();
    const m = gm && gm.ok ? await gm.json() : null;
    // kirim field publik yang dipakai website aja
    const body = JSON.stringify({
      id: u.id,
      username: u.username,
      global_name: u.global_name,
      avatar: u.avatar,
      banner: u.banner,
      accent_color: u.accent_color,
      avatar_decoration_data: u.avatar_decoration_data,
      guild_id: m ? env.GUILD_ID : null,
      guild_nick: m?.nick || null,
      guild_avatar: m?.avatar || null,
      guild_banner: m?.banner || null,
    });
    const res = new Response(body, {
      headers: { ...cors, "content-type": "application/json", "cache-control": "public, max-age=3600" },
    });
    ctx.waitUntil(cache.put(key, res.clone()));
    return res;
  },
};
