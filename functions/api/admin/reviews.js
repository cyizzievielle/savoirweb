// /api/admin/reviews — khusus staff, butuh header "x-admin-key" = env.ADMIN_KEY
//   GET  → { pending: [...], approved: [...] }
//   POST { action: "approve" | "reject" | "remove", id } → ubah status review

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

function sameKey(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function authed(request, env) {
  return sameKey(request.headers.get("x-admin-key") || "", env.ADMIN_KEY || "");
}

async function listPending(env) {
  const out = [];
  let cursor;
  do {
    const page = await env.REVIEWS.list({ prefix: "pending:", cursor });
    for (const k of page.keys) {
      const v = await env.REVIEWS.get(k.name, "json");
      if (v) out.push(v);
    }
    cursor = page.list_complete ? null : page.cursor;
  } while (cursor);
  return out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function onRequestGet({ request, env }) {
  if (!(await authed(request, env))) return json({ error: "Kunci admin salah." }, 401);
  return json({ pending: await listPending(env), approved: (await env.REVIEWS.get("approved", "json")) || [] });
}

export async function onRequestPost({ request, env }) {
  if (!(await authed(request, env))) return json({ error: "Kunci admin salah." }, 401);
  let body;
  try { body = await request.json(); } catch { return json({ error: "Format data nggak valid." }, 400); }
  const { action, id } = body || {};
  if (!id || typeof id !== "string") return json({ error: "ID review kosong." }, 400);

  const approved = (await env.REVIEWS.get("approved", "json")) || [];

  if (action === "approve") {
    const r = await env.REVIEWS.get("pending:" + id, "json");
    if (!r) return json({ error: "Review nggak ketemu (mungkin udah diproses)." }, 404);
    approved.unshift({ ...r, approvedAt: new Date().toISOString() });
    await env.REVIEWS.put("approved", JSON.stringify(approved.slice(0, 200)));
    await env.REVIEWS.delete("pending:" + id);
  } else if (action === "reject") {
    await env.REVIEWS.delete("pending:" + id);
  } else if (action === "remove") {
    await env.REVIEWS.put("approved", JSON.stringify(approved.filter((r) => r.id !== id)));
  } else {
    return json({ error: "Aksi nggak dikenal." }, 400);
  }
  return json({ ok: true });
}
