/* ============ SAVOIR — interactions ============ */
(() => {
  const D = window.SAVOIR;
  const { icon, paths } = window.SavoirIcons;
  document.querySelectorAll("[data-icon]").forEach(el => { el.outerHTML = icon(el.dataset.icon); });
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(pointer: fine)").matches;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const STAR = '<svg viewBox="0 0 24 24"><use href="#star"/></svg>';

  document.body.classList.add("loading");

  /* ---------- LED dot-matrix background ---------- */
  const Matrix = (() => {
    const cv = $("#matrix");
    const ctx = cv.getContext("2d");
    const sc = document.createElement("canvas"); // 1 pixel = 1 LED
    const sctx = sc.getContext("2d");
    const CELL = 12; // css px per LED
    let dpr = 1, W = 0, H = 0, cols = 0, rows = 0, cellPx = 0, pattern = null;
    const mouse = { x: -999, y: -999, tx: -999, ty: -999, on: 0 };
    const ripples = [];

    // slow drifting light blobs (warm white + cream + steel blue + teal like the logo)
    const blobs = [
      { c: [255, 246, 230], r: 0.42, a: 0.42, fx: 0.07, fy: 0.05, px: 0.82, py: 0.18, ax: 0.18, ay: 0.12 },
      { c: [230, 205, 170], r: 0.38, a: 0.36, fx: 0.05, fy: 0.08, px: 0.08, py: 0.68, ax: 0.12, ay: 0.16 },
      { c: [125, 145, 190], r: 0.36, a: 0.18, fx: 0.04, fy: 0.03, px: 0.45, py: 0.15, ax: 0.25, ay: 0.1 },
      { c: [80, 175, 190], r: 0.22, a: 0.28, fx: 0.09, fy: 0.06, px: 0.95, py: 0.5, ax: 0.06, ay: 0.2 },
      { c: [200, 185, 165], r: 0.3, a: 0.22, fx: 0.06, fy: 0.07, px: 0.3, py: 0.95, ax: 0.2, ay: 0.08 },
    ];

    // palet per tema: gelap = titik nyala lembut, terang = titik tinta samar di atas krem
    const THEMES = {
      dark: { base: "rgb(14,15,18)", op: "lighter", mouse: [255, 250, 240, 0.22], ripple: "255,248,235", rippleA: 0.4,
        blobs: [[255, 246, 230, 0.42], [230, 205, 170, 0.36], [125, 145, 190, 0.18], [80, 175, 190, 0.28], [200, 185, 165, 0.22]] },
      light: { base: "rgb(226,220,208)", op: "source-over", mouse: [70, 60, 45, 0.12], ripple: "70,60,45", rippleA: 0.28,
        blobs: [[120, 96, 62, 0.2], [150, 120, 80, 0.18], [80, 100, 140, 0.14], [40, 120, 130, 0.14], [130, 115, 95, 0.12]] },
    };
    let theme = document.documentElement.dataset.theme === "light" ? "light" : "dark";

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cellPx = Math.max(4, Math.round(CELL * dpr));
      cols = Math.ceil(cv.width / cellPx); rows = Math.ceil(cv.height / cellPx);
      sc.width = cols; sc.height = rows;

      const tile = document.createElement("canvas");
      tile.width = tile.height = cellPx;
      const t = tile.getContext("2d");
      const s = cellPx * 0.5, o = (cellPx - s) / 2, rr = s * 0.28;
      t.fillStyle = "#fff";
      t.beginPath();
      t.roundRect ? t.roundRect(o, o, s, s, rr) : t.rect(o, o, s, s);
      t.fill();
      pattern = ctx.createPattern(tile, "repeat");
      if (reduced) draw(8);
    }

    function glow(x, y, r, c, a) {
      const g = sctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},${a})`);
      g.addColorStop(0.45, `rgba(${c[0]},${c[1]},${c[2]},${a * 0.45})`);
      g.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
      sctx.fillStyle = g;
      sctx.fillRect(x - r, y - r, r * 2, r * 2);
    }

    function draw(t) {
      const span = Math.max(cols, rows);
      const scrollShift = Math.sin((scrollY / H) * 0.6) * rows * 0.18;
      sctx.globalCompositeOperation = "source-over";
      const P = THEMES[theme];
      sctx.fillStyle = P.base;
      sctx.fillRect(0, 0, cols, rows);
      sctx.globalCompositeOperation = P.op;

      for (const [i, b] of blobs.entries()) {
        const [cr, cg, cb, ca] = P.blobs[i];
        const x = (b.px + Math.sin(t * b.fx) * b.ax) * cols;
        const y = (b.py + Math.cos(t * b.fy) * b.ay) * rows - scrollShift;
        const breathe = 1 + Math.sin(t * b.fx * 3) * 0.12;
        glow(x, y, b.r * span * breathe, [cr, cg, cb], ca);
      }

      // cursor light
      mouse.x += (mouse.tx - mouse.x) * 0.12;
      mouse.y += (mouse.ty - mouse.y) * 0.12;
      if (mouse.on > 0.01) glow(mouse.x / CELL, mouse.y / CELL, 11, P.mouse, P.mouse[3] * mouse.on);

      // click ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.rad += 0.9; r.life -= 0.012;
        if (r.life <= 0) { ripples.splice(i, 1); continue; }
        const R = r.rad + 3;
        const g = sctx.createRadialGradient(r.x, r.y, 0, r.x, r.y, R);
        const inner = Math.max(0, (r.rad - 2.5) / R);
        g.addColorStop(0, "rgba(255,255,255,0)");
        g.addColorStop(inner, "rgba(255,255,255,0)");
        g.addColorStop(r.rad / R, `rgba(${P.ripple},${r.life * P.rippleA})`);
        g.addColorStop(1, "rgba(255,255,255,0)");
        sctx.fillStyle = g;
        sctx.fillRect(r.x - R, r.y - R, R * 2, R * 2);
      }

      // upscale (each small pixel -> one LED cell) then punch dots
      ctx.globalCompositeOperation = "source-over";
      ctx.imageSmoothingEnabled = true; // halus, tanpa kedip per kotak
      ctx.drawImage(sc, 0, 0, cols * cellPx, rows * cellPx);
      ctx.globalCompositeOperation = "destination-in";
      ctx.fillStyle = pattern;
      ctx.fillRect(0, 0, cv.width, cv.height);
    }

    let enabled = true, running = false;
    function loop(ms) {
      if (!enabled) { running = false; return; }
      draw(ms / 1000);
      requestAnimationFrame(loop);
    }
    function start() { if (!running && enabled && !reduced) { running = true; requestAnimationFrame(loop); } }

    // makin ke bawah (area konten), background makin redup biar teks enak dibaca
    function dimOnScroll() {
      const k = Math.min(1, scrollY / (H * 0.8));
      cv.style.opacity = enabled ? String(.22 - k * .15) : "0";
    }

    function setEnabled(on) {
      enabled = on;
      document.body.classList.toggle("calm", !on);
      try { localStorage.setItem("savoir-bg", on ? "on" : "off"); } catch (_) {}
      dimOnScroll();
      if (on) start();
    }

    function init() {
      resize();
      addEventListener("resize", resize);
      addEventListener("scroll", dimOnScroll, { passive: true });
      let saved = null;
      try { saved = localStorage.getItem("savoir-bg"); } catch (_) {}
      if (saved === "off") { enabled = false; document.body.classList.add("calm"); }
      dimOnScroll();
      addEventListener("pointermove", (e) => { mouse.tx = e.clientX; mouse.ty = e.clientY; if (mouse.x < -900) { mouse.x = e.clientX; mouse.y = e.clientY; } mouse.on = 1; }, { passive: true });
      document.addEventListener("pointerleave", () => (mouse.on = 0));
      addEventListener("pointerdown", (e) => {
        if (e.target.closest("a, button")) return;
        ripples.push({ x: e.clientX / CELL, y: e.clientY / CELL, rad: 0, life: 1 });
      });
      start();
    }
    function setTheme(t) { theme = t; if (!running) draw(performance.now() / 1000); }
    return { init, setEnabled, isEnabled: () => enabled, setTheme };
  })();

  /* ---------- render content ---------- */
  function renderAll() {
    // invite links
    $$("[data-invite]").forEach((a) => (a.href = D.inviteUrl));

    // marquee (duplicated for seamless loop)
    const words = D.marquee.map((w) => `<span>${esc(w)} ${STAR}</span>`).join("");
    $("#marquee").innerHTML = words + words;

    // about: mockup Discord
    renderDiscord();

    // staff tree
    renderStaffTree();
    renderHall();
    renderTestimonials();

    // rules: tampilan chat
    renderRulesChat();

    // faq
    $("#faqList").innerHTML = D.faq
      .map((f, i) => `
        <div class="card qa reveal" style="--d:${i * 0.05}s">
          <button aria-expanded="false"><span>${esc(f.q)}</span><span class="plus"></span></button>
          <div class="ans"><div><p>${esc(f.a)}</p></div></div>
        </div>`)
      .join("");
    $$(".qa button").forEach((b) =>
      b.addEventListener("click", () => {
        const qa = b.parentElement;
        const open = !qa.classList.contains("open");
        $$(".qa.open").forEach((o) => { o.classList.remove("open"); $("button", o).setAttribute("aria-expanded", "false"); });
        qa.classList.toggle("open", open);
        b.setAttribute("aria-expanded", String(open));
      })
    );

    $("#year").textContent = new Date().getFullYear();
    if (D.founded) $("#est").textContent = "Est. " + new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" }).format(new Date(D.founded + "-01T00:00:00"));
    $("#socials").innerHTML = (D.socials || []).map((x) => `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.label)} <span>${esc(x.handle)}</span></a>`).join("");
  }

  /* ---------- staff tree ---------- */
  const AV_GRAD = [
    "linear-gradient(135deg,#f4f1ea,#9aa3b5)",
    "linear-gradient(135deg,#efe2c8,#8a7458)",
    "linear-gradient(135deg,#b4c2de,#4a5a7a)",
    "linear-gradient(135deg,#9fdbe2,#2f6b73)",
  ];
  const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 7);

  const initialsOf = (name) => {
    const letters = [...name.replace(/[^\p{L}\p{N}\s]/gu, "").replace(/\s+/g, "")];
    return (letters.length ? letters.slice(0, 2).join("") : "✦").toUpperCase();
  };
  const gradOf = (user) => AV_GRAD[hash(user) % AV_GRAD.length];

  function memberNode({ id }) {
    const m = staffById.get(id);
    const g = gradOf(m.id);
    return `
      <button class="node member-node" data-id="${esc(m.id || "")}" aria-label="Lihat profil ${esc(m.name)}">
        <span class="banner" style="--bn:${g}">${m.banner ? `<img src="${esc(m.banner)}" alt="" loading="lazy" />` : ""}</span>
        <span class="pfp">
          <span class="avatar sm" style="background:${g}">
            ${m.avatar ? `<img src="${esc(m.avatar)}" alt="" loading="lazy" />` : `<span class="ini">${esc(initialsOf(m.name))}</span>`}
          </span>
          <img class="deco" alt="" hidden />
        </span>
        <span class="who"><b>${esc(m.name)}</b><small>${esc("@" + m.user)}</small></span>
        <span class="staff-role">${m.roles.map(r=>esc(r.name)).join(" / ")}</span>
      </button>`;
  }

  /* ---------- Discord profile data ----------
     proxy (pp + banner + deco) and Lanyard (pp + deco + live presence) are fetched together and merged. */
  const CDN = "https://cdn.discordapp.com";
  const profileCache = new Map();
  const validId = (id) => /^\d{15,22}$/.test(id || "");
  function normalize(u) {
    if (!u || !u.id) return {};
    const ext = (h) => (h && h.startsWith("a_") ? "gif" : "png");
    const decoAsset = u.avatar_decoration_data?.asset || u.avatar_decoration?.asset || null;
    const g = u.guild_id ? `${CDN}/guilds/${u.guild_id}/users/${u.id}` : null;
    return {
      globalName: u.guild_nick || u.global_name || u.display_name || null,
      // profil khusus server (dari bot) diutamakan, lalu profil global
      avatar: g && u.guild_avatar ? `${g}/avatars/${u.guild_avatar}.${ext(u.guild_avatar)}?size=256`
        : u.avatar ? `${CDN}/avatars/${u.id}/${u.avatar}.${ext(u.avatar)}?size=256` : null,
      banner: g && u.guild_banner ? `${g}/banners/${u.guild_banner}.${ext(u.guild_banner)}?size=600`
        : u.banner ? `${CDN}/banners/${u.id}/${u.banner}.${ext(u.banner)}?size=600` : null,
      color: typeof u.accent_color === "number" ? "#" + u.accent_color.toString(16).padStart(6, "0") : (u.banner_color || null),
      deco: decoAsset ? `${CDN}/avatar-decoration-presets/${decoAsset}.png?size=240&passthrough=true` : null,
    };
  }
  async function getJSON(url) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }
  async function fetchLanyard(id) {
    if (!D.useLanyard) return null;
    try { const j = await getJSON(`https://api.lanyard.rest/v1/users/${id}`); return j.success ? j.data : null; }
    catch (_) { return null; }
  }
  function fetchProfile(id, fresh = false) {
    if (fresh || !profileCache.has(id)) {
      profileCache.set(id, (async () => {
        const [proxy, lanyard] = await Promise.all([
          D.discordProxy ? getJSON(D.discordProxy.replace("{id}", id)).catch(() => null) : null,
          fetchLanyard(id),
        ]);
        const a = normalize(proxy), b = normalize(lanyard?.discord_user);
        const s = pf(id); // hasil tools/fetch-discord.mjs (pakai bot)
        const merged = {};
        // PP & deco: Lanyard (live) dulu → proxy → file statis. Banner & warna: proxy → file statis (Lanyard nggak punya).
        for (const k of ["avatar", "deco"]) merged[k] = b[k] || a[k] || s[k] || null;
        for (const k of ["banner", "color"]) merged[k] = a[k] || s[k] || b[k] || null;
        merged.presence = lanyard; // null kalau user belum join server Lanyard
        return merged;
      })());
    }
    return profileCache.get(id);
  }
  function loadImg(src) {
    return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(src); i.onerror = rej; i.src = src; });
  }
  const staffById = new Map();
  const localStaff = new Map(D.staffTree.flatMap(d => d.members.map(m => [m.id, m])));
  for (const d of D.staffTree) {
    const ids = window.SAVOIR_ROSTER?.[d.roleId] ?? d.members.map(m => m.id);
    d.members = ids.map(id => {
      const local = localStaff.get(id);
      const profile = window.SAVOIR_PROFILES?.[id];
      const user = profile?.username || local?.user;
      return { ...local, id, user, name: profile?.globalName || local?.name || user };
    }).filter(m => m.user);
  }
  D.staffTree.forEach((d) => d.members.forEach((entry) => {
    const { id } = entry;
    if (!staffById.has(id)) staffById.set(id, { ...entry, roles: [] });
    staffById.get(id).roles.push({ name: d.division, color: d.color || "#f4f1ea" });
  }));

  function hydrateProfiles() {
    $$(".member-node").forEach(async (n) => {
      const id = n.dataset.id;
      if (!validId(id)) return;
      const p = await fetchProfile(id);
      const m = staffById.get(id);
      const av = $(".avatar", n), bn = $(".banner", n), deco = $(".deco", n);
      if (!m.avatar && p.avatar) loadImg(p.avatar).then((s) => { av.innerHTML = `<img src="${s}" alt="" />`; }).catch(() => {});
      if (!m.banner && p.banner) loadImg(p.banner).then((s) => { bn.innerHTML = `<img src="${s}" alt="" />`; }).catch(() => {});
      else if (!m.banner && p.color) bn.style.setProperty("--bn", p.color);
      if (p.deco) loadImg(p.deco).then((s) => { deco.src = s; deco.hidden = false; }).catch(() => {});
    });
  }

  /* ---------- Discord-style profile popup ---------- */
  const Profile = (() => {
    const modal = $("#pmodal");
    let timer = null, lastFocus = null, openUser = null;
    const STATUS = { online: "Online", idle: "Idle", dnd: "Jangan diganggu", offline: "Offline" };
    const mmss = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
    const elapsed = (start) => { const s = Math.floor((Date.now() - start) / 1000); const h = Math.floor(s / 3600); return `${h ? h + ":" : ""}${String(Math.floor((s % 3600) / 60)).padStart(h ? 2 : 1, "0")}:${String(s % 60).padStart(2, "0")} berlalu`; };
    const assetUrl = (appId, key) => {
      if (!key) return null;
      if (key.startsWith("mp:")) return `https://media.discordapp.net/${key.slice(3)}`;
      if (key.startsWith("spotify:")) return `https://i.scdn.co/image/${key.slice(8)}`;
      return appId ? `${CDN}/app-assets/${appId}/${key}.png` : null;
    };

    function renderActivity(pr) {
      const wrap = $("#pmActWrap"), box = $("#pmAct"), title = $("#pmActTitle");
      clearInterval(timer);
      if (!pr) { wrap.hidden = true; return; }
      if (pr.listening_to_spotify && pr.spotify) {
        const s = pr.spotify;
        title.textContent = "Lagi dengerin Spotify";
        box.innerHTML = `
          <div class="act">
            <img class="act-art" src="${esc(s.album_art_url)}" alt="" onerror="this.style.visibility='hidden'" />
            <div class="act-info"><b>${esc(s.song)}</b><span>oleh ${esc(s.artist)}</span><span>di ${esc(s.album)}</span></div>
          </div>
          <div class="sp-bar"><i id="spFill"></i></div>
          <div class="sp-time"><span id="spNow">0:00</span><span>${mmss(s.timestamps.end - s.timestamps.start)}</span></div>`;
        const tick = () => {
          const dur = s.timestamps.end - s.timestamps.start, now = Math.min(dur, Date.now() - s.timestamps.start);
          $("#spFill").style.width = (now / dur) * 100 + "%";
          $("#spNow").textContent = mmss(now);
        };
        tick(); timer = setInterval(tick, 1000);
        wrap.hidden = false;
        return;
      }
      const game = (pr.activities || []).find((a) => a.type === 0 || a.type === 1 || a.type === 3);
      if (!game) { wrap.hidden = true; return; }
      title.textContent = game.type === 1 ? "Lagi streaming" : game.type === 3 ? "Lagi nonton" : "Lagi main";
      const art = assetUrl(game.application_id, game.assets?.large_image);
      box.innerHTML = `
        <div class="act">
          ${art ? `<img class="act-art" src="${esc(art)}" alt="" onerror="this.style.visibility='hidden'" />` : `<div class="act-art ph">${icon("game")}</div>`}
          <div class="act-info"><b>${esc(game.name)}</b>${game.details ? `<span>${esc(game.details)}</span>` : ""}${game.state ? `<span>${esc(game.state)}</span>` : ""}${game.timestamps?.start ? `<span id="gmTime"></span>` : ""}</div>
        </div>`;
      if (game.timestamps?.start) {
        const tick = () => { const el = $("#gmTime"); if (el) el.textContent = elapsed(game.timestamps.start); };
        tick(); timer = setInterval(tick, 1000);
      }
      wrap.hidden = false;
    }

    function applyProfile(m, p) {
      $("#pmName").textContent = m.name;
      $("#pmUser").textContent = "@" + m.user;
      const g = gradOf(m.id);
      const banner = m.banner || p.banner;
      const bn = $("#pmBanner");
      bn.style.setProperty("--bn", p.color || g);
      bn.innerHTML = banner ? `<img src="${esc(banner)}" alt="" />` : "";
      const av = $("#pmAvatar");
      av.style.background = g;
      const avatar = m.avatar || p.avatar;
      av.innerHTML = avatar ? `<img src="${esc(avatar)}" alt="" />` : `<span>${esc(initialsOf(m.name))}</span>`;
      const deco = $("#pmDeco");
      deco.hidden = !p.deco;
      if (p.deco) deco.src = p.deco;

      const pr = p.presence;
      const st = $("#pmStatus");
      st.hidden = !pr;
      if (pr) { st.dataset.s = pr.discord_status; st.title = STATUS[pr.discord_status] || ""; }

      const custom = pr?.activities?.find((a) => a.type === 4);
      const cs = $("#pmCustom");
      // bio: dari data.js, atau dari Lanyard KV (staff ketik ".set bio ..." ke bot Lanyard)
      const bio = m.bio || pr?.kv?.bio || m.roles.map((r) => r.name).join(" / ") + " di Savoir.";
      $("#pmBioWrap").hidden = !bio;
      $("#pmBio").textContent = bio;

      cs.hidden = !custom || (!custom.state && !custom.emoji);
      cs.innerHTML = "";
      if (custom) {
        const em = custom.emoji?.id
          ? `<img src="${CDN}/emojis/${custom.emoji.id}.${custom.emoji.animated ? "gif" : "png"}?size=32" alt="" />`
          : esc(custom.emoji?.name || "");
        cs.innerHTML = `${em} <span>${esc(custom.state || "")}</span>`;
      }
      renderActivity(pr);
    }

    function open(user) {
      const m = staffById.get(user);
      if (!m) return;
      openUser = user;
      lastFocus = document.activeElement;
      $("#pmRoles").innerHTML = m.roles.map((r) => `<span class="pm-role"><i style="background:${esc(r.color)}"></i>${esc(r.name)}</span>`).join("");
      const link = $("#pmLink");
      if (validId(m.id)) { link.href = `https://discord.com/users/${m.id}`; link.classList.remove("disabled"); }
      else { link.removeAttribute("href"); link.classList.add("disabled"); }
      applyProfile(m, pf(m.id));
      modal.hidden = false;
      requestAnimationFrame(() => modal.classList.add("show"));
      document.body.style.overflow = "hidden";
      $(".pm-close", modal).focus();
      if (validId(m.id)) fetchProfile(m.id, true).then((p) => { if (openUser === user) applyProfile(m, p); });
    }
    function close() {
      openUser = null;
      clearInterval(timer);
      modal.classList.remove("show");
      document.body.style.overflow = "";
      setTimeout(() => (modal.hidden = true), 300);
      lastFocus?.focus();
    }
    modal.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) close(); });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) close(); });
    return { open };
  })();

  function renderStaffTree() {
    const tree = D.staffTree;
    const filters = $("#staffMetrics"), grid = $("#staffTree");
    const groups = [
      { division: "Semua", members: [...staffById.values()] },
      { division: "Pimpinan", members: tree.filter(d => d.lead).flatMap(d => d.members) },
      ...tree.filter(d => !d.lead)
    ].filter(d => d.members.length);
    grid.innerHTML = [...staffById.values()].map(memberNode).join("");
    const cards = $$(".member-node", grid);
    cards.forEach(card => card.addEventListener("click", () => Profile.open(card.dataset.id)));
    groups.forEach((group, index) => {
      const ids = new Set(group.members.map(m => m.id));
      const button = document.createElement("button");
      button.setAttribute("aria-controls", "staffTree");
      button.setAttribute("aria-pressed", String(index === 0));
      button.innerHTML = `${esc(group.division)} <span>${ids.size}</span>`;
      button.addEventListener("click", () => {
        for (const b of filters.children) b.setAttribute("aria-pressed", String(b === button));
        cards.forEach(card => { card.hidden = !ids.has(card.dataset.id); });
      });
      filters.append(button);
    });
    hydrateProfiles();
  }

  /* ---------- events ---------- */
  const fmt = {
    day: new Intl.DateTimeFormat("id-ID", { day: "2-digit", timeZone: "Asia/Jakarta" }),
    mon: new Intl.DateTimeFormat("id-ID", { month: "short", timeZone: "Asia/Jakarta" }),
    full: new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Jakarta" }),
    time: new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" }),
  };
  const typeLabel = { community: "Community", sharing: "Sharing", game: "Gaming", music: "Music", movie: "Movie", talk: "Talk", art: "Art" };

  function splitEvents() {
    const now = Date.now();
    const all = D.events.map((e) => ({ ...e, t: new Date(e.date).getTime() }));
    return {
      // event yang lagi berlangsung tetap di "upcoming" sampai selesai
      upcoming: all.filter((e) => evEnd(e) > now).sort((a, b) => a.t - b.t),
      past: all.filter((e) => evEnd(e) <= now).sort((a, b) => b.t - a.t),
    };
  }

  /* add-to-calendar helpers */
  const calStamp = (t) => new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, "");
  const evEnd = (e) => e.t + (e.duration || 2) * 36e5;
  const evDetails = (e) => `${e.desc}\n\nHost: ${e.host}\nTempat: ${e.place}\nJoin: ${D.inviteUrl}`;
  function gcalUrl(e) {
    const p = new URLSearchParams({
      action: "TEMPLATE",
      text: `${e.title} · Savoir`,
      dates: `${calStamp(e.t)}/${calStamp(evEnd(e))}`,
      details: evDetails(e),
      location: `Savoir Discord — ${e.place}`,
    });
    return `https://calendar.google.com/calendar/render?${p}`;
  }
  function downloadIcs(e) {
    const x = (s) => String(s).replace(/\\/g, "\\\\").replace(/[,;]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Savoir//Events//ID", "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:${calStamp(e.t)}-${hash(e.title)}@savoir`,
      `DTSTAMP:${calStamp(Date.now())}`,
      `DTSTART:${calStamp(e.t)}`,
      `DTEND:${calStamp(evEnd(e))}`,
      `SUMMARY:${x(e.title + " · Savoir")}`,
      `DESCRIPTION:${x(evDetails(e))}`,
      `LOCATION:${x("Savoir Discord — " + e.place)}`,
      "BEGIN:VALARM", "TRIGGER:-PT30M", "ACTION:DISPLAY", `DESCRIPTION:${x(e.title)} mulai 30 menit lagi`, "END:VALARM",
      "END:VEVENT", "END:VCALENDAR",
    ].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = e.title.replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-").toLowerCase() + ".ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast("Event tersimpan, ada pengingat 30 menit sebelum mulai ✦");
  }
  /* ---------- helper avatar & mention ---------- */
  const hallAvatars = new Map(Object.values(window.SAVOIR_HALL?.boards || {}).flat()
    .filter((m) => m?.id && m.avatar).map((m) => [m.id, m.avatar]));
  const pf = (id) => window.SAVOIR_PROFILES?.[id] || { avatar: hallAvatars.get(id) };
  const initials = (n) => (String(n).replace(/[^\p{L}\p{N}]/gu, "").slice(0, 2).toUpperCase() || "✦");
  const avatar = (m, cls = "") => {
    const src = m.avatar || pf(m.id).avatar;
    return `<span class="av ${cls}" data-ini="${esc(initials(m.name))}">${src ? `<img src="${esc(src)}" alt="" loading="lazy" onerror="this.remove()">` : ""}</span>`;
  };
  const chanMention = (txt) => esc(txt).replace(/#([\w-]+)/g, '<span class="mention">#$1</span>');
  const SPEAKER = icon("voice");
  const BUBBLE = icon("chat");

  /* ---------- About: mockup server Discord ---------- */
  function renderDiscord() {
    const app = $("#dcApp");
    if (!app) return;
    const staff = [...staffById.values()];
    const chansOf = (f) => f.channels || [String(f.tag || "general").replace("#", "")];
    app.innerHTML = `
      <nav class="dc-rail" aria-hidden="true">
        <span class="dc-home">${BUBBLE}</span>
        <span class="dc-sep"></span>
        <span class="dc-guild active logo"><img src="assets/logo-64.png" alt="savoir" /></span>
        <span class="dc-guild add">+</span>
      </nav>
      <aside class="dc-side">
        <header class="dc-guild-name"><span>savoir</span><span class="dc-star">${STAR}</span><span class="dc-chev">⌄</span></header>
        <div class="dc-chans">
          ${D.features.map((f, i) => `
          <div class="dc-cat" data-i="${i}">
            <button class="dc-cat-name" data-i="${i}"><span class="chev">⌄</span>${esc(f.title)}</button>
            ${chansOf(f).map((c) => `<button class="dc-ch" data-i="${i}" data-ch="${esc(c)}"><span class="dc-hash">#</span><span class="dc-ch-name">${esc(c)}</span></button>`).join("")}
            ${(f.voice || []).map((v) => `<button class="dc-ch voice" data-i="${i}" data-ch="${esc(v)}"><span class="dc-hash">${SPEAKER}</span><span class="dc-ch-name">${esc(v)}</span></button>`).join("")}
          </div>`).join("")}
        </div>
        <footer class="dc-me"><span class="av" data-ini="?"></span><span><b>kamu</b><small>belum join</small></span></footer>
      </aside>
      <main class="dc-main">
        <header class="dc-top"><span class="dc-hash" id="dcIcon">#</span><b id="dcChan"></b><span class="dc-topic" id="dcTopic"></span></header>
        <div class="dc-msgs" id="dcMsgs" aria-live="polite"></div>
        <div class="dc-typing" id="dcTyping"><span class="dots"><i></i><i></i><i></i></span><b>savoir</b>&nbsp;sedang mengetik…</div>
        <div class="dc-input"><span class="plus">+</span><span class="ph" id="dcPh">Kirim pesan</span><span class="emo">${icon("smile")}</span></div>
      </main>
      <aside class="dc-members">
        <h4>Staff — ${staff.length}</h4>
        ${staff.map((m) => `<button class="dc-mem" data-id="${esc(m.id)}" style="--rc:${esc(m.roles[0].color)}">${avatar(m)}<span>${esc(m.name)}</span></button>`).join("")}
      </aside>`;
  }

  function initDiscord() {
    const app = $("#dcApp");
    if (!app) return;
    const msgs = $("#dcMsgs", app), typing = $("#dcTyping", app), chans = $(".dc-chans", app);
    let cur = -1, picked = false, hover = false, visible = false, t = null;
    function show(i, ch, animate = true) {
      const f = D.features[i];
      const list = f.channels || [String(f.tag || "general").replace("#", "")];
      ch = ch || list[0];
      const isVoice = (f.voice || []).includes(ch);
      $$(".dc-ch", app).forEach((b) => b.classList.toggle("active", +b.dataset.i === i && b.dataset.ch === ch));
      $$(".dc-cat", app).forEach((c) => c.classList.toggle("open", +c.dataset.i === i));
      $("#dcIcon", app).innerHTML = isVoice ? SPEAKER : "#";
      $("#dcChan", app).textContent = ch;
      $("#dcTopic", app).innerHTML = `${icon(f.icon)} ${esc(f.title)}`;
      $("#dcPh", app).textContent = isVoice ? `Ngobrol di ${ch}` : `Kirim pesan ke #${ch}`;
      // channel aktif kelihatan di list (HP: list geser ke samping)
      const act = $(".dc-ch.active", app);
      if (act && chans.scrollWidth > chans.clientWidth + 4) chans.scrollTo({ left: act.offsetLeft - 12, behavior: reduced ? "auto" : "smooth" });
      const html = `
        <div class="dc-welcome">
          <span class="dc-wicon">${icon(f.icon)}</span>
          <h5>Selamat datang di ${isVoice ? SPEAKER + " " : "#"}${esc(ch)}!</h5>
          <p>Ini awal dari ${isVoice ? "voice channel" : "channel"} <b>${esc(ch)}</b> di kategori ${esc(f.title)}.</p>
        </div>
        <div class="dc-msg">
          <span class="av bot"><img src="assets/logo-256.png" alt="" /></span>
          <div class="dc-body">
            <div class="dc-head"><b>savoir</b><span class="dc-app-tag">APP</span><time>Hari ini pukul ${fmt.time.format(new Date())}</time></div>
            <p>${chanMention(f.desc)}</p>
            <div class="dc-embed">
              <b>${icon(f.icon)} ${esc(f.title)}</b>
              <div class="dc-embed-row">${list.map((c) => `<span class="mention">#${esc(c)}</span>`).join("")}${(f.voice || []).map((v) => `<span class="mention voice">${SPEAKER} ${esc(v)}</span>`).join("")}</div>
            </div>
          </div>
        </div>`;
      cur = i;
      clearTimeout(t);
      if (!animate || reduced) { msgs.innerHTML = html; msgs.classList.add("in"); typing.classList.remove("on"); return; }
      msgs.classList.remove("in");
      typing.classList.add("on");
      t = setTimeout(() => {
        typing.classList.remove("on");
        msgs.innerHTML = html;
        void msgs.offsetWidth;
        msgs.classList.add("in");
      }, 700);
    }
    app.addEventListener("click", (e) => {
      const b = e.target.closest(".dc-ch");
      if (b) { picked = true; show(+b.dataset.i, b.dataset.ch); return; }
      const c = e.target.closest(".dc-cat-name");
      if (c) { picked = true; show(+c.dataset.i); return; }
      const m = e.target.closest(".dc-mem");
      if (m) Profile.open(m.dataset.id);
    });
    app.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") hover = true; });
    app.addEventListener("pointerleave", () => (hover = false));
    new IntersectionObserver(([en]) => (visible = en.isIntersecting), { threshold: 0.35 }).observe(app);
    // ganti channel otomatis sampai pengunjung klik sendiri
    setInterval(() => {
      if (picked || hover || !visible || document.hidden) return;
      show((cur + 1) % D.features.length);
    }, 6500);
    show(0, null, false);
  }

  /* ---------- Events: poster besar yang bisa digeser ---------- */
  const TYPE_ART = {
    game: ["#141d33", "#34588a", "#8fd0d6"],
    sharing: ["#22141f", "#6e3d58", "#e8b4c6"],
    community: ["#1b1812", "#5e4f37", "#e6d3ae"],
    music: ["#11201f", "#2c6468", "#b9aee6"],
    movie: ["#241511", "#70392a", "#f0c0a0"],
    talk: ["#102022", "#2c6468", "#9ad3d8"],
    art: ["#1b1530", "#52408c", "#d6c4ff"],
  };
  const fmtDM = new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "2-digit", timeZone: "Asia/Jakarta" });
  let railFilter = "all", railList = [];
  const evStatus = (e) => { const now = Date.now(); return now >= e.t && now < evEnd(e) ? "live" : e.t > now ? "up" : "done"; };

  function renderRail() {
    const rail = $("#evRail");
    if (!rail) return;
    const { upcoming, past } = splitEvents();
    railList = railFilter === "upcoming" ? upcoming : railFilter === "past" ? past : [...upcoming, ...past];
    if (!railList.length) {
      rail.innerHTML = `<div class="rail-empty">Belum ada event di sini. Stay tuned ✦</div>`;
      $("#railDots").innerHTML = "";
      $("#railCount").textContent = "00 / 00";
      return;
    }
    rail.innerHTML = railList.map((e, i) => {
      const d = new Date(e.t), st = evStatus(e), art = TYPE_ART[e.type] || TYPE_ART.community;
      const stLabel = { live: "● Live", up: "Upcoming", done: "Selesai" }[st];
      return `
      <article class="slide ${st}" data-i="${i}" tabindex="0" role="button" aria-label="Detail event ${esc(e.title)}" style="--a1:${art[0]};--a2:${art[1]};--a3:${art[2]}">
        <div class="slide-art">
          <div class="gen" aria-hidden="true">
            <span class="gen-type">${esc(typeLabel[e.type] || e.type)}</span>
            <span class="gen-star">${STAR}</span>
            <b class="gen-title">${esc(e.title)}</b>
            <span class="gen-date">${fmtDM.format(d).replace("/", ".")}</span>
          </div>
          ${e.poster ? `<img class="poster-bg" src="${esc(e.poster)}" alt="" aria-hidden="true" loading="lazy" draggable="false" onerror="this.remove()"><img class="poster" src="${esc(e.poster)}" alt="Poster ${esc(e.title)}" loading="lazy" draggable="false" onerror="this.remove()">` : ""}
          <span class="st ${st}">${stLabel}</span>
        </div>
        <div class="slide-info">
          <span class="ev-type" data-t="${esc(e.type)}">${esc(typeLabel[e.type] || e.type)}</span>
          <h3>${esc(e.title)}</h3>
          <p class="slide-meta">${fmt.full.format(d)} · ${fmt.time.format(d)} WIB<br />${icon("pin")} ${esc(e.place)}</p>
          <div class="slide-act">
            <span class="slide-more">Lihat detail →</span>
            ${st === "up" ? `<a class="ev-btn" href="${esc(gcalUrl(e))}" target="_blank" rel="noopener">＋ Kalender</a>` : st === "live" ? `<a class="ev-btn ev-live" href="${esc(D.inviteUrl)}" target="_blank" rel="noopener">Gabung →</a>` : ""}
          </div>
        </div>
      </article>`;
    }).join("");
    $("#railDots").innerHTML = railList.map((_, i) => `<i data-i="${i}"></i>`).join("");
    rail.scrollLeft = 0;
    requestAnimationFrame(railFlow);
  }

  // efek coverflow + nentuin poster yang lagi di tengah
  function railFlow() {
    const rail = $("#evRail");
    const items = $$(".slide", rail);
    if (!items.length) return;
    const mid = rail.getBoundingClientRect().left + rail.clientWidth / 2;
    let best = 0, bd = Infinity;
    items.forEach((it, i) => {
      const r = it.getBoundingClientRect();
      const off = (r.left + r.width / 2 - mid) / rail.clientWidth;
      if (Math.abs(off) < bd) { bd = Math.abs(off); best = i; }
      if (!reduced) {
        it.style.setProperty("--ry", `${(-off * 24).toFixed(2)}deg`);
        it.style.setProperty("--s", (1 - Math.min(0.12, Math.abs(off) * 0.2)).toFixed(3));
      }
    });
    items.forEach((it, i) => it.classList.toggle("is-center", i === best));
    $$("#railDots i").forEach((d, i) => d.classList.toggle("on", i === best));
    $("#railCount").textContent = `${String(best + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}`;
    railFlow.best = best;
  }

  function initRail() {
    const rail = $("#evRail");
    if (!rail) return;
    const btns = $$(".rf"), ink = $(".rf-ink");
    const moveInk = () => { const a = $(".rf.active"); if (a) { ink.style.width = a.offsetWidth + "px"; ink.style.transform = `translateX(${a.offsetLeft}px)`; } };
    btns.forEach((b) => b.addEventListener("click", () => {
      btns.forEach((x) => x.classList.toggle("active", x === b));
      railFilter = b.dataset.f;
      moveInk();
      renderRail();
    }));
    const goTo = (i) => {
      const items = $$(".slide", rail);
      const it = items[Math.max(0, Math.min(items.length - 1, i))];
      if (it) rail.scrollTo({ left: it.offsetLeft - (rail.clientWidth - it.offsetWidth) / 2, behavior: reduced ? "auto" : "smooth" });
    };
    $$(".rail-arrow").forEach((a) => a.addEventListener("click", () => goTo((railFlow.best || 0) + +a.dataset.dir)));
    $("#railDots").addEventListener("click", (e) => { const d = e.target.closest("i"); if (d) goTo(+d.dataset.i); });
    rail.addEventListener("scroll", () => requestAnimationFrame(railFlow), { passive: true });
    addEventListener("resize", () => { moveInk(); railFlow(); });

    // drag pakai mouse (di HP cukup swipe biasa)
    let down = false, sx = 0, sl = 0, moved = 0;
    rail.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.target.closest("a")) return;
      down = true; moved = 0; sx = e.clientX; sl = rail.scrollLeft;
      rail.classList.add("dragging");
    });
    addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - sx;
      moved = Math.max(moved, Math.abs(dx));
      rail.scrollLeft = sl - dx;
    });
    addEventListener("pointerup", () => {
      if (!down) return;
      down = false;
      rail.classList.remove("dragging");
      if (moved > 6) goTo(railFlow.best || 0);
    });
    rail.addEventListener("click", (e) => {
      if (moved > 6) { e.preventDefault(); moved = 0; return; }
      if (e.target.closest("a")) return;
      const s = e.target.closest(".slide");
      if (!s) return;
      if (+s.dataset.i !== railFlow.best) { goTo(+s.dataset.i); return; }
      EventModal.open(railList[+s.dataset.i]);
    });
    rail.addEventListener("keydown", (e) => {
      const s = e.target.closest(".slide");
      if (s && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); EventModal.open(railList[+s.dataset.i]); }
      if (e.key === "ArrowRight") { e.preventDefault(); goTo((railFlow.best || 0) + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); goTo((railFlow.best || 0) - 1); }
    });
    renderRail();
    requestAnimationFrame(moveInk);
  }

  /* ---------- Hall of Fame: Member of the Month + podium + leaderboard ---------- */
  const lvlTone = (lv) => {
    const t = String(lv || "").toLowerCase();
    return /ascend|legend|icon|elite|prestige/.test(t) ? "ascend" : t.includes("newcomer") ? "new" : "mid";
  };
  const memAvatar = (m, cls = "") => avatar({ name: m.name, id: m.id, avatar: m.avatar || pf(m.id).avatar }, cls);

  const HALL_CATS = { chat: "Chat", voice: "Voice", donate: "Donasi", booster: "Booster" };
  const hallCat = (H) => (H.boards?.chat?.length ? "chat" : Object.keys(HALL_CATS).find((k) => H.boards?.[k]?.length)) || "chat";
  const fmtVoiceShort = (sec) => { const t = Math.floor(sec / 60), h = Math.floor(t / 60), m = t % 60; return h > 0 ? `${h}j ${m}m` : `${m} menit`; };
  // angka yang dihitung naik per kategori: [nilai mentah, format]
  const countSpec = (cat, p) =>
    cat === "voice" ? [p.value, "voice"] : cat === "donate" ? [p.value, "rp"] : cat === "booster" ? [p.value, "Hari Boost"]
      : p.value != null ? [p.value, "Pesan"] : [p.xp, "XP"];

  function renderBoard(H, cat) {
    const list = ((H.boards && H.boards[cat]) || (cat === "chat" ? H.top : []) || []).filter((m) => m && m.name);
    const val = (p, cls) => {
      const [v, f] = countSpec(cat, p);
      return v != null ? `<span class="${cls}" data-count-to="${+v || 0}" data-fmt="${f}">${esc(p.valueText || "")}</span>` : "";
    };
    const sub = (p) => (p.subText ? `<small class="pod-sub">${esc(p.subText)}</small>` : "");
    // podium: urutan tampil 2 - 1 - 3
    $("#podium").innerHTML = [list[1], list[0], list[2]].map((p, i) => p ? `
      <div class="pod pod-${[2, 1, 3][i]}" style="--i:${[1, 0, 2][i]}">
        ${[2, 1, 3][i] === 1 ? `<span class="pod-crown" aria-hidden="true">${icon("crown")}</span>` : ""}
        ${memAvatar(p, "pod-av")}
        <b class="pod-name">${esc(p.name)}</b>
        ${p.level ? `<span class="lvl ${lvlTone(p.level)}">${esc(p.level)}</span>` : ""}
        <div class="pod-bar"><span class="pod-rank">${[2, 1, 3][i]}</span>${val(p, "pod-xp")}${sub(p)}</div>
      </div>` : "").join("");
    const max = Math.max(1, ...list.map((p) => +(p.value ?? p.xp) || 0));
    $("#lbList").innerHTML = list.slice(3).map((p, k) => `
      <li style="--i:${k}">
        <span class="lb-rank">${k + 4}</span>${memAvatar(p, "lb-av")}
        <span class="lb-who"><b>${esc(p.name)}</b>${p.level ? `<span class="lvl ${lvlTone(p.level)}">${esc(p.level)}</span>` : ""}</span>
        <span class="lb-xp"><i style="--w:${((+(p.value ?? p.xp) || 0) / max * 100).toFixed(1)}%"></i>${val(p, "lb-val")}</span>
      </li>`).join("");
    $("#lbList").hidden = list.length <= 3;
  }

  function renderHall() {
    const sec = $("#hall"), H = window.SAVOIR_HALL || D.hall || {};
    const top = (H.top || []).filter((m) => m && m.name);
    if (!sec) return;
    if (!top.length && !Object.values(H.boards || {}).some((b) => b?.length)) { sec.hidden = true; return; }
    sec.hidden = false;
    $("#hallMonth").textContent = H.month || "";
    const updated = $("#hallUpdated");
    if (H.updated && Number.isFinite(Date.parse(H.updated))) {
      updated.hidden = false;
      updated.dateTime = H.updated;
      const stamp = new Intl.DateTimeFormat("id-ID", {
        day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta"
      }).format(new Date(H.updated));
      updated.textContent = `Diperbarui ${stamp} WIB`;
    }
    const featured = $("#motm"), m = H.motm;
    if (m?.name) {
      featured.hidden = false;
      featured.innerHTML = `
        <div class="motm-glow"></div>
        <div class="motm-badge">${STAR} Member of the Month</div>
        <p class="motm-month">${m.provisional ? "Kandidat · " : ""}${esc(m.month || H.month)}</p>
        ${memAvatar(m, "motm-av")}
        <h3>${esc(m.name)}</h3>
        ${m.user ? `<p class="motm-user">@${esc(m.user)}</p>` : ""}
        <div class="motm-stats">${(m.stats || []).map(([label, value]) =>
          `<div><b>${esc(String(value))}</b><span>${esc(label)}</span></div>`).join("")}</div>`;
    }


    renderBoard(H, hallCat(H));
    const tabs = $("#hallTabs"), cats = Object.keys(HALL_CATS).filter((k) => H.boards?.[k]?.length);
    tabs.innerHTML = cats.map((k) => `<button role="tab" data-cat="${k}" aria-selected="${k === hallCat(H)}">${HALL_CATS[k]}</button>`).join("");
    tabs.hidden = cats.length < 2;

    $("#hallLevels").innerHTML = (H.levels || []).map((l, i) => `<span class="lvl-step" style="--i:${i}">${esc(l)}</span>`).join('<i aria-hidden="true">→</i>');
    $("#hallLevels").hidden = !(H.levels || []).length;
  }

  function countUp(root) {
    $$("[data-count-to]", root).forEach((el) => {
      const to = +el.dataset.countTo, fmt = el.dataset.fmt;
      const show = (v) => {
        el.textContent = fmt === "voice" ? fmtVoiceShort(v) : fmt === "rp" ? `Rp ${Math.round(v).toLocaleString("id-ID")}` : `${Math.round(v).toLocaleString("id-ID")} ${fmt}`;
      };
      if (reduced) return show(to);
      const t0 = performance.now();
      (function f(t) {
        const k = Math.max(0, Math.min(1, (t - t0) / 1400)), e = 1 - Math.pow(1 - k, 3);
        show(to * e);
        if (k < 1) requestAnimationFrame(f);
      })(t0);
    });
  }

  function initHall() {
    const sec = $("#hall");
    if (!sec || sec.hidden) return;
    const H = window.SAVOIR_HALL || D.hall || {};
    $("#hallTabs").addEventListener("click", (e) => {
      const b = e.target.closest("[data-cat]");
      if (!b || b.getAttribute("aria-selected") === "true") return;
      $$("#hallTabs [data-cat]").forEach((x) => x.setAttribute("aria-selected", x === b));
      sec.classList.remove("in");
      renderBoard(H, b.dataset.cat);
      void sec.offsetWidth; // mulai ulang animasi podium
      requestAnimationFrame(() => { sec.classList.add("in"); countUp(sec); });
    });
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { sec.classList.add("in"); countUp(sec); io.disconnect(); } }, { threshold: 0.25 });
    io.observe($(".hall-grid", sec));
  }

  /* ---------- Testimoni: kartu chat yang geser pelan ---------- */
  function renderTestimonials(fromApi = []) {
    const sec = $("#voices");
    if (!sec) return;
    const list = [...fromApi, ...(D.testimonials || [])].filter((t) => t && t.text);
    if (!list.length) { $("#voiceRows").innerHTML = ""; return; }
    const rated = list.filter((t) => t.rating);
    if (rated.length) {
      const avg = rated.reduce((s, t) => s + t.rating, 0) / rated.length;
      $("#voiceSummary").innerHTML = `<span class="rv-avg"><b>${avg.toLocaleString("id-ID", { maximumFractionDigits: 1 })}</b><span class="rv-avg-stars" style="--p:${(avg / 5 * 100).toFixed(1)}%">${icon("star").repeat(5)}<i>${icon("star").repeat(5)}</i></span></span> dari ${rated.length} review member. Udah pernah nongkrong di Savoir? Tulis punyamu juga.`;
    }
    const card = (t) => `
      <figure class="tm">
        <header>${memAvatar(t, "tm-av")}<span><b>${esc(t.name)}</b><small>${t.user ? `@${esc(t.user)}` : esc(t.role || "Savoirist")}${t.since ? ` · sejak ${esc(t.since)}` : ""}</small></span>${t.rating ? `<span class="tm-stars" aria-label="${t.rating} dari 5 bintang">${icon("star").repeat(t.rating)}<i>${icon("star").repeat(5 - t.rating)}</i></span>` : ""}</header>
        <blockquote>${chanMention(t.text)}</blockquote>
      </figure>`;
    if (list.length < 3) {
      $("#voiceRows").innerHTML = `<div class="tm-static">${list.map(card).join("")}</div>`;
      return;
    }
    const half = Math.ceil(list.length / 2);
    const rows = list.length < 6 ? [list, [...list].reverse()] : [list.slice(0, half), list.slice(half)];
    $("#voiceRows").innerHTML = rows.map((r, i) => {
      const items = r.map(card).join("");
      return `<div class="tm-row ${i ? "rev" : ""}" style="--n:${r.length}"><div class="tm-track">${items}${items}</div></div>`;
    }).join("");
  }

  /* ---------- Review member: ambil dari /api/reviews + form kirim ---------- */
  async function loadReviews() {
    try {
      const r = await fetch("/api/reviews", { headers: { accept: "application/json" } });
      if (!r.ok) return;
      const { reviews = [] } = await r.json();
      renderTestimonials(reviews);
    } catch { /* buka file lokal / offline: tetap pakai data.js */ }
  }

  function initReviewForm() {
    const f = $("#reviewForm");
    if (!f) return;
    const msg = $("#rvMsg"), btn = $("#rvSubmit"), ta = f.elements.text;
    ta.addEventListener("input", () => { $("#rvCount").textContent = ta.value.length; });
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(f));
      const say = (t, ok) => { msg.textContent = t; msg.classList.toggle("ok", !!ok); };
      if (!data.rating) return say("Pilih bintang dulu ya ✦");
      if ((data.name || "").trim().length < 2) return say("Isi nama dulu ya.");
      if ((data.text || "").trim().length < 10) return say("Review minimal 10 karakter.");
      btn.disabled = true; say("Mengirim…");
      try {
        const r = await fetch("/api/reviews", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) });
        const out = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(out.error || "Gagal mengirim, coba lagi nanti.");
        f.reset(); $("#rvCount").textContent = "0";
        f.classList.add("sent");
        say("Makasih! Review kamu udah masuk dan bakal tampil setelah dicek staff.", true);
        const b = btn.getBoundingClientRect();
        sparkleBurst(b.left + b.width / 2, b.top + b.height / 2, 28);
      } catch (err) {
        say(location.protocol === "file:" ? "Form review cuma jalan di website online." : err.message);
      } finally { btn.disabled = false; }
    });
  }

  /* ---------- Rules: tampilan chat Discord ---------- */
  function renderRulesChat() {
    const box = $("#rulesChat");
    if (!box) return;
    const R = D.rules;
    const bot = { name: "Savoir Assistant", avatar: "assets/logo-256.png", color: "#9fb4d8" };
    const t = fmt.time.format(new Date());
    // format mini ala Discord: **tebal**, `kode`, @mention
    const md = (txt) => esc(txt)
      .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
      .replace(/`(.+?)`/g, '<code class="cw-code">$1</code>')
      .replace(/@(Savoirist|everyone|here)\b/g, '<span class="mention">@$1</span>');
    let n = 0;
    const msgs = [
      { head: true, html: `<span class="cw-h1">${icon("rules")} SAVOIR RULES</span>${md(R.intro)}<br /><br /><span class="rb">${md(R.refs).replace("Discord Community Guidelines", '<a href="https://discord.com/guidelines" target="_blank" rel="noopener">Discord Community Guidelines</a>').replace("Discord Terms of Service", '<a href="https://discord.com/terms" target="_blank" rel="noopener">Discord Terms of Service</a>')}</span>` },
      ...R.groups.map((g) => {
        const from = n + 1, list = g.items.map(([e, ti, pt, body]) => `<span class="cw-rule"><span class="cw-re">${icon(e)}</span><span><b><span class="rn">${++n}.</span> ${esc(ti)}</b> <span class="cw-pt" title="Rentang poin sanksi">${esc(pt)}</span><br /><span class="rb">${md(body)}</span></span></span>`).join("");
        return { html: `<span class="cw-h3">${icon(g.icon)} ${esc(g.title)} <small>(${from}–${n})</small></span>${list}` };
      }),
      { html: `<span class="cw-h3">${icon("scale")} SISTEM POIN</span><span class="cw-points">${R.points.map(([e, p, s]) => `<span><i>${icon(e)}</i><b>${esc(p)}</b><span>→ ${esc(s)}</span></span>`).join("")}</span><span class="cw-quote">${md(R.pointsNote)}</span>` },
      { html: `<span class="cw-h3">${icon("bookmark")} CATATAN</span><ul class="cw-ul">${R.notes.map((x) => `<li>${md(x)}</li>`).join("")}</ul><small class="cw-sub">${esc(R.outro)}</small>`, reacts: [["check", 312, "Setuju"], ["heart", 148, "Suka"], ["sparkle", 57, "Bintang"]] },
    ];
    box.innerHTML = `
      <header class="cw-head"><span class="dc-hash">#</span><b>${icon("rules")} rules</b><span class="cw-topic">baca dulu sebelum ngobrol ✦</span><span class="cw-pin" title="Pinned">${icon("bookmark")}</span></header>
      <div class="cw-body">
        <div class="cw-day"><span>Hari ini</span></div>
        ${msgs.map((m) => `
        <div class="cw-msg ${m.head ? "head" : ""}">
          ${m.head ? avatar(bot, "cw-av") : `<time class="cw-side">${t}</time>`}
          <div class="cw-content">
            ${m.head ? `<div class="dc-head"><b class="cw-name" style="--rc:${bot.color}">${bot.name}</b><span class="cw-bot">${icon("check")} APP</span><time>Hari ini pukul ${t}</time></div>` : ""}
            <p>${m.html}</p>
            ${m.reacts ? `<div class="cw-reacts">${m.reacts.map(([e, k, label]) => `<button class="cw-react" data-n="${k}" aria-label="Reaksi ${label}"><span>${icon(e)}</span><b>${k}</b></button>`).join("")}</div>` : ""}
          </div>
        </div>`).join("")}
        <div class="cw-typing"><span class="dots"><i></i><i></i><i></i></span><b>${bot.name}</b>&nbsp;sedang mengetik…</div>
      </div>
      <footer class="cw-input">${icon("lock")} Kamu nggak punya izin buat kirim pesan di channel ini.</footer>`;
  }

  function initRulesChat() {
    const box = $("#rulesChat");
    if (!box) return;
    const body = $(".cw-body", box), items = $$(".cw-msg", box), typing = $(".cw-typing", box);
    box.addEventListener("click", (e) => {
      const r = e.target.closest(".cw-react");
      if (!r) return;
      const on = r.classList.toggle("me");
      $("b", r).textContent = +r.dataset.n + (on ? 1 : 0);
      if (on && !reduced) r.animate([{ transform: "scale(1)" }, { transform: "scale(1.2)" }, { transform: "scale(1)" }], { duration: 320, easing: "ease-out" });
    });
    if (reduced) { items.forEach((m) => m.classList.add("show")); return; }
    let started = false;
    const io = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting || started) return;
      started = true;
      io.disconnect();
      let k = 0;
      const next = () => {
        if (k >= items.length) { typing.classList.remove("on"); return; }
        typing.classList.add("on");
        body.scrollTop = body.scrollHeight;
        setTimeout(() => {
          items[k++].classList.add("show");
          body.scrollTo({ top: body.scrollHeight, behavior: "smooth" });
          next();
        }, k === 0 ? 900 : 480);
      };
      next();
    }, { threshold: 0.3 });
    io.observe(box);
  }

  /* ---------- popup detail event ---------- */
  const EventModal = (() => {
    const m = $("#evmodal");
    let lastFocus = null;
    function open(e) {
      if (!e) return;
      lastFocus = document.activeElement;
      const d = new Date(e.t), upcoming = e.t > Date.now();
      const poster = $("#evPoster");
      poster.innerHTML = e.poster ? `<img src="${esc(e.poster)}" alt="Poster ${esc(e.title)}" onerror="this.parentElement.classList.add(\x27none\x27);this.remove()" />` : "";
      poster.classList.toggle("none", !e.poster);
      $("#evStatus").textContent = upcoming ? "Upcoming" : "Selesai";
      $("#evStatus").classList.toggle("done", !upcoming);
      $("#evType").textContent = typeLabel[e.type] || e.type;
      $("#evType").dataset.t = e.type;
      $("#evTitle").textContent = e.title;
      $("#evSub").textContent = e.subtitle || "";
      $("#evSub").hidden = !e.subtitle;
      const rows = [
        ["Hari/Tanggal", `${fmt.full.format(d)}, ${fmt.time.format(d)} WIB`],
        ["Tempat", e.place],
        e.host && ["Host", e.host],
        e.tags?.length && ["Special Tag", e.tags.join("  ")],
        e.social && ["Social Media", e.social],
        ...(e.info || []),
      ].filter(Boolean);
      const detailIcons = { "Hari/Tanggal": "calendar", Tempat: "pin", Host: "user", "Special Tag": "sparkle", "Social Media": "link" };
      $("#evDetails").innerHTML = rows.map(([k, v]) => `<div><dt>${icon(detailIcons[k] || "info")} ${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");
      $("#evBody").textContent = e.body || e.desc || "";
      $("#evRulesWrap").hidden = !e.rules?.length;
      $("#evRules").innerHTML = (e.rules || []).map((r) => `<li>${esc(r)}</li>`).join("");
      const cta = e.cta ? `<a class="btn btn-solid" href="${esc(e.cta.url)}" target="_blank" rel="noopener">${esc(e.cta.label)} →</a>` : "";
      $("#evActions").innerHTML = upcoming
        ? cta + `<a class="btn ${cta ? "btn-ghost" : "btn-solid"}" href="${esc(gcalUrl(e))}" target="_blank" rel="noopener">${icon("calendar")} Google Calendar</a><a class="btn btn-ghost" href="${esc(D.inviteUrl)}" target="_blank" rel="noopener">Join Discord</a>`
        : `<a class="btn btn-ghost" href="${esc(D.inviteUrl)}" target="_blank" rel="noopener">Join biar nggak ketinggalan event berikutnya →</a>`;
      m.hidden = false;
      $(".ev-scroll", m).scrollTop = 0;
      requestAnimationFrame(() => m.classList.add("show"));
      document.body.style.overflow = "hidden";
      $(".pm-close", m).focus();
    }
    function close() {
      m.classList.remove("show");
      document.body.style.overflow = "";
      setTimeout(() => (m.hidden = true), 300);
      lastFocus?.focus();
    }
    m.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) close(); });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && !m.hidden) close(); });
    return { open };
  })();

  function initCountdown() {
    const boxes = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
    let target = null, live = null, ticks = 0;
    const pick = () => {
      // event yang lagi berlangsung → mode LIVE
      live = liveEvent();
      $("#nextEvent").classList.toggle("is-live", !!live);
      $("#neChip").textContent = live ? "● Live now" : "Next up";
      $("#neJoin").hidden = !live;
      $("#livePill").hidden = !live;
      if (live) {
        $("#livePillText").textContent = live.title;
        $("#neTitle").textContent = live.title;
        $("#neMeta").textContent = `Lagi berlangsung di ${live.place} · yuk gabung!`;
        $("#countdown").style.display = "none";
        target = null;
        return;
      }
      $("#countdown").style.display = "";
      target = splitEvents().upcoming.find((e) => e.t > Date.now()) || null;
      if (!target) {
        $("#neTitle").textContent = "Event baru segera diumumkan";
        $("#neMeta").textContent = "Pantau #announcements ✦";
        $("#countdown").style.display = "none";
        return;
      }
      const d = new Date(target.t);
      $("#neTitle").textContent = target.title;
      $("#neMeta").textContent = `${fmt.full.format(d)} · ${fmt.time.format(d)} WIB · ${target.place}`;
    };
    pick();
    const tick = () => {
      if (++ticks % 30 === 0) pick(); // cek status LIVE tiap 30 detik
      if (!target) return;
      let diff = Math.max(0, target.t - Date.now());
      if (diff === 0) { pick(); renderRail(); return; }
      const v = {
        d: Math.floor(diff / 864e5),
        h: Math.floor((diff / 36e5) % 24),
        m: Math.floor((diff / 6e4) % 60),
        s: Math.floor((diff / 1e3) % 60),
      };
      for (const k in v) {
        const txt = String(v[k]).padStart(2, "0");
        if (boxes[k].textContent !== txt) {
          boxes[k].textContent = txt;
          boxes[k].classList.remove("tick"); void boxes[k].offsetWidth; boxes[k].classList.add("tick");
        }
      }
    };
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- card spotlight + staff tilt ---------- */
  function bindCards(root = document) {
    $$(".card", root).forEach((c) => {
      if (c.dataset.bound) return;
      c.dataset.bound = 1;
      c.addEventListener("pointermove", (e) => {
        const r = c.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        c.style.setProperty("--mx", x + "px");
        c.style.setProperty("--my", y + "px");
        if (c.classList.contains("member") && finePointer && !reduced) {
          const rx = (y / r.height - 0.5) * -14, ry = (x / r.width - 0.5) * 14;
          c.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateZ(0)`;
        }
      });
      c.addEventListener("pointerleave", () => { if (c.classList.contains("member")) c.style.transform = ""; });
    });
  }

  /* ---------- reveal on scroll ---------- */
  function initReveal() {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    $$(".reveal").forEach((el) => io.observe(el));
  }

  /* ---------- count up ---------- */
  function initCounters(stats) {
    const els = $$("[data-count]");
    const run = (el) => {
      const target = stats[el.dataset.count] || 0;
      const start = performance.now(), dur = 2000;
      const step = (now) => {
        const p = Math.min(1, (now - start) / dur);
        const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
        el.textContent = Math.round(target * eased).toLocaleString("id-ID") + (p === 1 && el.dataset.count === "members" && !stats.live ? "+" : "");
        if (p < 1) requestAnimationFrame(step);
      };
      reduced ? (el.textContent = target.toLocaleString("id-ID")) : requestAnimationFrame(step);
    };
    const io = new IntersectionObserver((en) => en.forEach((e) => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }), { threshold: 0.5 });
    els.forEach((el) => io.observe(el));
    $("#onlineNow").textContent = (stats.online || 0).toLocaleString("id-ID");
    setHeroCounts(stats);

    // refresh angka member & online tiap 60 detik (tanpa reload halaman)
    setInterval(async () => {
      if (document.hidden) return;
      const c = await fetchCounts();
      if (!c) return;
      stats.members = c.members; stats.online = c.online; stats.live = true;
      $("#onlineNow").textContent = c.online.toLocaleString("id-ID"); setHeroCounts(stats);
      els.forEach((el) => {
        if (el.dataset.count === "members" || el.dataset.count === "online") el.textContent = stats[el.dataset.count].toLocaleString("id-ID");
      });
    }, 60000);
  }

  // jumlah member & online live dari link invite (API publik Discord, tanpa token)
  const inviteCode = () => (String(D.inviteUrl || "").match(/(?:discord\.gg|discord(?:app)?\.com\/invite)\/([\w-]+)/i) || [])[1];
  async function fetchCounts() {
    const code = inviteCode();
    if (!code) return null;
    const ctl = new AbortController();
    const to = setTimeout(() => ctl.abort(), 6000);
    try {
      const r = await fetch(`https://discord.com/api/v10/invites/${encodeURIComponent(code)}?with_counts=true`, { signal: ctl.signal });
      if (!r.ok) return null;
      const j = await r.json();
      if (typeof j.approximate_member_count !== "number") return null;
      return { members: j.approximate_member_count, online: j.approximate_presence_count || 0 };
    } catch (_) {
      return null;
    } finally {
      clearTimeout(to);
    }
  }

  async function loadStats() {
    const stats = { ...D.stats };
    const live = await fetchCounts();
    if (live) { stats.members = live.members; stats.online = live.online; stats.live = true; }
    // jumlah event yang sudah/sedang diadakan, dihitung dari data event
    stats.events = D.events.filter((e) => new Date(e.date).getTime() <= Date.now()).length;
    if (D.guildId) {
      try {
        const r = await fetch(`https://discord.com/api/guilds/${D.guildId}/widget.json`);
        if (r.ok) {
          const j = await r.json();
          if (!stats.live && typeof j.presence_count === "number") stats.online = j.presence_count;
          renderLive(j);
          if (!D.inviteUrl && j.instant_invite) { D.inviteUrl = j.instant_invite; $$("[data-invite]").forEach((a) => (a.href = j.instant_invite)); }
        }
      } catch (_) { /* fallback ke angka statis */ }
    }
    return stats;
  }

  /* ---------- live server panel (Discord widget) ---------- */
  function renderLive(w) {
    const members = w.members || [];
    if (!members.length) return;
    $("#live").hidden = false;
    $("#liveCount").textContent = (w.presence_count || members.length).toLocaleString("id-ID");
    const MAX = 48;
    $("#onlineWall").innerHTML =
      members.slice(0, MAX).map((m, i) => `
        <span class="ow" style="--d:${(i % 24) * 0.03}s" data-tip="${esc(m.username)}${m.game ? " · " + esc(m.game.name) : ""}">
          <img src="${esc(m.avatar_url)}" alt="" loading="lazy" />
          <i data-s="${esc(m.status)}"></i>
        </span>`).join("") +
      (members.length > MAX ? `<span class="ow more">+${members.length - MAX}</span>` : "");

    const byChannel = new Map();
    members.forEach((m) => { if (m.channel_id) (byChannel.get(m.channel_id) || byChannel.set(m.channel_id, []).get(m.channel_id)).push(m); });
    const channels = (w.channels || []).filter((c) => byChannel.has(c.id)).sort((a, b) => a.position - b.position);
    $("#vcCount").textContent = channels.length;
    $("#vcList").innerHTML = channels.length
      ? channels.map((c) => {
          const ms = byChannel.get(c.id);
          return `
          <div class="vc">
            <div class="vc-name"><span class="eq"><i></i><i></i><i></i></span>${esc(c.name)}<small>${ms.length}</small></div>
            <div class="vc-members">${ms.map((m) => `<span><img src="${esc(m.avatar_url)}" alt="" loading="lazy" />${esc(m.username)}</span>`).join("")}</div>
          </div>`;
        }).join("")
      : `<p class="muted vc-empty">Belum ada yang di voice. Jadi yang pertama? ✦</p>`;
  }

  /* ---------- command palette (Ctrl/⌘ + K) ---------- */
  function initPalette() {
    const pal = $("#palette"), input = $("#palInput"), list = $("#palList");
    const go = (sel) => () => $(sel)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    const items = [
      { icon: "sparkle", label: "Join Discord", hint: "Aksi", run: () => window.open(D.inviteUrl, "_blank", "noopener") },
      { icon: "link", label: "Copy invite link", hint: "Aksi", run: () => $("#copyInvite").click() },
      { icon: "moon", label: "Ganti tema terang / gelap", hint: "Tampilan", run: () => $("#themeToggle").click() },
      { icon: "art", label: "Nyalain / matiin efek background", hint: "Tampilan", run: () => $("#bgToggle").click() },
      { icon: "up", label: "Ke atas", hint: "Halaman", run: go("#top") },
      { icon: "info", label: "About", hint: "Halaman", run: go("#about") },
      { icon: "calendar", label: "Events", hint: "Halaman", run: go("#events") },
      { icon: "team", label: "Staff", hint: "Halaman", run: go("#staff") },
      { icon: "trophy", label: "Leaderboard + Member of the Month", hint: "Halaman", run: go("#hall") },
      { icon: "rules", label: "Rules", hint: "Halaman", run: go("#rules") },
      { icon: "help", label: "FAQ", hint: "Halaman", run: go("#faq") },
      ...[...staffById.values()].map((m) => ({
        icon: initialsOf(m.name), label: m.name, sub: "@" + m.user, hint: m.roles.map((r) => r.name).join(", "),
        run: () => Profile.open(m.id), person: true,
      })),
      ...[...splitEvents().upcoming, ...splitEvents().past].map((e) => ({
        icon: "calendar", label: e.title, sub: `${fmt.full.format(new Date(e.t))} · ${fmt.time.format(new Date(e.t))} WIB`, hint: e.t > Date.now() ? "Event" : "Event selesai", run: () => EventModal.open(e),
      })),
    ];
    let shown = [], idx = 0;
    const norm = (s) => s.toLowerCase().normalize("NFKD");
    function render() {
      const q = norm(input.value.trim());
      shown = items.filter((it) => !q || norm(`${it.label} ${it.sub || ""} ${it.hint}`).includes(q)).slice(0, 12);
      idx = Math.min(idx, Math.max(0, shown.length - 1));
      list.innerHTML = shown.length
        ? shown.map((it, i) => `
          <li class="pal-item ${i === idx ? "sel" : ""}" data-i="${i}" role="option" aria-selected="${i === idx}">
            <span class="pal-ic ${it.person ? "person" : ""}">${it.person ? esc(it.icon) : icon(it.icon)}</span>
            <span class="pal-txt"><b>${esc(it.label)}</b>${it.sub ? `<small>${esc(it.sub)}</small>` : ""}</span>
            <span class="pal-hint">${esc(it.hint)}</span>
          </li>`).join("")
        : `<li class="pal-empty">Nggak ketemu "${esc(input.value)}" ✦</li>`;
      list.querySelector(".sel")?.scrollIntoView({ block: "nearest" });
    }
    function open() {
      pal.hidden = false;
      requestAnimationFrame(() => pal.classList.add("show"));
      input.value = ""; idx = 0; render();
      setTimeout(() => input.focus(), 30);
    }
    function close() { pal.classList.remove("show"); setTimeout(() => (pal.hidden = true), 250); }
    function pick(i) { const it = shown[i]; if (!it) return; close(); setTimeout(it.run, 120); }

    $("#openPalette").addEventListener("click", open);
    addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); pal.hidden ? open() : close(); return; }
      if (e.key === "/" && pal.hidden && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); open(); return; }
      if (pal.hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowDown") { e.preventDefault(); idx = (idx + 1) % Math.max(1, shown.length); render(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); idx = (idx - 1 + shown.length) % Math.max(1, shown.length); render(); }
      else if (e.key === "Enter") { e.preventDefault(); pick(idx); }
    });
    input.addEventListener("input", () => { idx = 0; render(); });
    list.addEventListener("click", (e) => { const li = e.target.closest(".pal-item"); if (li) pick(+li.dataset.i); });
    list.addEventListener("mousemove", (e) => { const li = e.target.closest(".pal-item"); if (li && +li.dataset.i !== idx) { idx = +li.dataset.i; render(); } });
    pal.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) close(); });
  }

  /* ---------- easter egg: ketik "savoir" ---------- */
  function initEasterEgg() {
    let buf = "";
    addEventListener("keydown", (e) => {
      if (/input|textarea/i.test(document.activeElement.tagName) || e.key.length !== 1) return;
      buf = (buf + e.key.toLowerCase()).slice(-6);
      if (buf === "savoir") { buf = ""; sparkleBurst(innerWidth / 2, innerHeight / 2, 46); toast("✦ kamu nemu rahasia kecil savoir ✦"); }
    });
    // klik logo nav 5x juga bisa
    let clicks = 0, t;
    $(".nav .brand").addEventListener("click", (e) => {
      clicks++; clearTimeout(t); t = setTimeout(() => (clicks = 0), 1200);
      if (clicks >= 5) { clicks = 0; e.preventDefault(); const r = e.currentTarget.getBoundingClientRect(); sparkleBurst(r.right, r.top + r.height / 2, 36); toast("✦ kamu nemu rahasia kecil savoir ✦"); }
    });
  }
  /* ---------- efek interaktif: kursor, spotlight, tilt, marquee, klik ---------- */
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  function initFx() {
    const cardSel = ".stat, .node.member-node, #faqList > *, .slide-art, .ev-card, .mc-card, .chat-win, .dc-app";
    // spotlight: cahaya lembut ikut posisi mouse/jari di atas kartu
    document.addEventListener("pointermove", (e) => {
      const c = e.target.closest && e.target.closest(cardSel);
      if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty("--sx", `${e.clientX - r.left}px`);
      c.style.setProperty("--sy", `${e.clientY - r.top}px`);
      c.classList.add("spot");
    }, { passive: true });
    if (reduced) return;

    if (fine) {
      // tilt 3D untuk poster, kartu staff, dan angka statistik
      document.addEventListener("pointermove", (e) => {
        const el = e.target.closest && e.target.closest(".slide-art, .node.member-node, .stat");
        if (!el) return;
        const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        el.classList.add("tilt");
        el.style.transform = `perspective(800px) rotateX(${(-py * 8).toFixed(2)}deg) rotateY(${(px * 10).toFixed(2)}deg)`;
        el.onpointerleave = () => { el.style.transform = ""; };
      }, { passive: true });

      // jejak debu peri tipis di belakang kursor
      let lx = 0, ly = 0, lt = 0;
      addEventListener("pointermove", (e) => {
        const now = performance.now(), dx = e.clientX - lx, dy = e.clientY - ly;
        if (now - lt < 28 || dx * dx + dy * dy < 90) return;
        lt = now; lx = e.clientX; ly = e.clientY;
        const p = document.createElement("span");
        p.className = "fairy" + (Math.random() < .3 ? " star" : "");
        p.style.left = e.clientX + "px"; p.style.top = e.clientY + "px";
        p.style.setProperty("--fx", (Math.random() * 16 - 8).toFixed(1) + "px");
        p.style.setProperty("--fs", (Math.random() * .6 + .5).toFixed(2));
        document.body.appendChild(p);
        setTimeout(() => p.remove(), 900);
      }, { passive: true });
    }

    // percikan bintang kecil tiap klik tombol
    document.addEventListener("click", (e) => {
      const b = e.target.closest(".btn, .cw-react, .tabbar a");
      if (b) sparkleBurst(e.clientX, e.clientY, 10);
    });

    // marquee: pita teks miring sesuai kecepatan scroll
    const mq = $(".marquee");
    if (mq) {
      let last = scrollY, v = 0;
      (function tick() {
        const d = scrollY - last; last = scrollY;
        v += (d - v) * .12;
        mq.style.transform = `skewY(${Math.max(-4, Math.min(4, v * .12)).toFixed(2)}deg)`;
        requestAnimationFrame(tick);
      })();
    }
  }

  function sparkleBurst(x, y, n = 30) {
    if (reduced) return;
    for (let i = 0; i < n; i++) {
      const s = document.createElement("span");
      s.className = "spark";
      s.innerHTML = STAR;
      const a = Math.random() * Math.PI * 2, d = 80 + Math.random() * 260, size = 8 + Math.random() * 22;
      s.style.cssText = `left:${x}px;top:${y}px;width:${size}px;--tx:${Math.cos(a) * d}px;--ty:${Math.sin(a) * d}px;--r:${(Math.random() - 0.5) * 540}deg;animation-duration:${0.9 + Math.random() * 0.9}s`;
      document.body.appendChild(s);
      s.addEventListener("animationend", () => s.remove());
    }
  }

  /* ---------- nav ---------- */
  /* ---------- tema terang / gelap ---------- */
  function applyTheme(t, save) {
    document.documentElement.dataset.theme = t;
    $('meta[name="theme-color"]').setAttribute("content", t === "light" ? "#f1ede5" : "#0d0e11");
    Matrix.setTheme(t);
    const b = $("#themeToggle");
    b.title = t === "light" ? "Ganti ke tema gelap" : "Ganti ke tema terang";
    if (save) try { localStorage.setItem("savoir-theme", t); } catch (_) {}
  }
  function initTheme() {
    applyTheme(document.documentElement.dataset.theme === "light" ? "light" : "dark", false);
    $("#themeToggle").addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
      applyTheme(next, true);
      toast(next === "light" ? "Tema terang" : "Tema gelap");
    });
    // ikut setting HP/laptop, selama user belum milih manual
    matchMedia("(prefers-color-scheme: light)").addEventListener("change", (e) => {
      let saved = null;
      try { saved = localStorage.getItem("savoir-theme"); } catch (_) {}
      if (!saved) applyTheme(e.matches ? "light" : "dark", false);
    });
  }

  function initBgToggle() {
    const b = $("#bgToggle");
    const sync = () => {
      const on = Matrix.isEnabled();
      b.setAttribute("aria-pressed", String(on));
      b.title = on ? "Matikan efek background" : "Nyalain efek background";
    };
    b.addEventListener("click", () => {
      Matrix.setEnabled(!Matrix.isEnabled());
      sync();
      toast(Matrix.isEnabled() ? "Efek background nyala ✦" : "Mode tenang: efek background dimatiin");
    });
    sync();
  }

  function initNav() {
    const bar = $("#progress");
    const prog = () => { const h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`; };
    addEventListener("scroll", prog, { passive: true });
    prog();
    const nav = $("#nav"), links = $("#navLinks"), tabbar = $("#tabbar");
    let last = scrollY;
    addEventListener("scroll", () => {
      const y = scrollY;
      nav.classList.toggle("hidden", y > last && y > 300);
      last = y;
    }, { passive: true });

    // tab bar bawah (HP): highlight tab aktif + pill yang geser
    const pill = $(".tab-pill", tabbar);
    const tabMap = { "#rules": "#faq", "#live": "#about" };
    // sorotan menu desktop yang meluncur ke menu aktif / yang di-hover
    const ink = document.createElement("span");
    ink.className = "nav-ink";
    ink.setAttribute("aria-hidden", "true");
    links.prepend(ink);
    const inkTo = (a) => {
      if (!a) { ink.style.opacity = "0"; return; }
      ink.style.width = a.offsetWidth + "px";
      ink.style.transform = `translateX(${a.offsetLeft}px)`;
      ink.style.opacity = "1";
    };
    links.addEventListener("mouseover", (e) => { const a = e.target.closest("a"); if (a) inkTo(a); });
    links.addEventListener("mouseleave", () => inkTo($("a.active", links)));
    function setActive(id) {
      $$("a", links).forEach((a) => a.classList.toggle("active", a.getAttribute("href") === id));
      if (!links.matches(":hover")) inkTo($("a.active", links));
      const tid = tabMap[id] || id;
      let hit = null;
      $$("a", tabbar).forEach((a) => { const on = a.getAttribute("href") === tid; a.classList.toggle("active", on); if (on) hit = a; });
      if (hit && pill) { pill.style.width = hit.offsetWidth + "px"; pill.style.transform = "translateX(" + hit.offsetLeft + "px)"; pill.style.opacity = "1"; }
    }
    addEventListener("scroll", () => { if (scrollY < innerHeight * .5) setActive("#top"); }, { passive: true });
    addEventListener("resize", () => { const a = $("a.active", tabbar); if (a) setActive(a.getAttribute("href")); });
    setActive("#top");
    $$("a", tabbar).forEach((a) => a.addEventListener("click", () => { if (navigator.vibrate) navigator.vibrate(8); }));

    const io = new IntersectionObserver((en) => en.forEach((e) => {
      if (e.isIntersecting) setActive("#" + e.target.id);
    }), { rootMargin: "-45% 0px -50% 0px" });
    $$("section[id]").forEach((s) => io.observe(s));
  }

  /* ---------- text scramble on nav hover ---------- */
  function initScramble() {
    const chars = "✦·•:+*01#savoir";
    $$("[data-scramble]").forEach((el) => {
      const orig = el.textContent;
      let raf;
      el.addEventListener("mouseenter", () => {
        let f = 0;
        cancelAnimationFrame(raf);
        const step = () => {
          el.textContent = orig.split("").map((c, i) => (i < f / 2 ? c : chars[(Math.random() * chars.length) | 0])).join("");
          if (f++ < orig.length * 2) raf = requestAnimationFrame(step);
          else el.textContent = orig;
        };
        step();
      });
    });
  }

  /* ---------- magnetic buttons ---------- */
  function initMagnetic() {
    if (!finePointer || reduced) return;
    $$(".magnetic").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        b.style.transform = `translate(${x * 0.22}px, ${y * 0.35}px)`;
      });
      b.addEventListener("pointerleave", () => (b.style.transform = ""));
    });
  }

  /* ---------- hero ---------- */
  /* ---------- hero: avatar komunitas ---------- */
  function initHeroFloat() {
    const hero = $(".hero");
    if (!hero || !window.SAVOIR_PROFILES) return;
    const photos = [...staffById.keys()].map(id => pf(id).avatar).filter(Boolean);
    if (!photos.length) return;
    const wrap = document.createElement("div");
    wrap.className = "hero-float"; wrap.setAttribute("aria-hidden", "true");
    const spots = [[11,39],[89,61],[25,82],[65,13],[15,70],[85,30]];
    wrap.innerHTML = '<div class="orbit"></div>';
    photos.slice(0, spots.length).forEach((src, i) => {
      const el = document.createElement("span");
      el.className = "hf-av";
      el.style.cssText = `left:${spots[i][0]}%;top:${spots[i][1]}%;--d:${(i * 0.7).toFixed(1)}s;--s:${(0.75 + (i % 3) * 0.2).toFixed(2)}`;
      el.innerHTML = `<img src="${esc(src)}" alt="" loading="lazy" onerror="this.parentNode.remove()">`;
      wrap.appendChild(el);
    });
    hero.prepend(wrap);
  }

  /* ---------- hero pro + footer ---------- */
  function initHeroPro() {
    const hero = $(".hero");
    // aurora ngikutin kursor
    if (!reduced && finePointer) hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty("--ax", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
      hero.style.setProperty("--ay", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
    }, { passive: true });
    // tumpukan avatar staff
    const P = window.SAVOIR_PROFILES || {};
    const pics = Object.values(P).map((p) => p.avatar).filter(Boolean).slice(0, 5);
    $("#heroStack").innerHTML = pics.map((src, i) => `<img src="${esc(src)}" alt="" style="--i:${i}" loading="lazy" onerror="this.remove()">`).join("") + '<span class="ht-more">+</span>';
    // event berikutnya
    const nx = splitEvents().upcoming[0];
    if (nx) {
      const box = $("#heroNext");
      box.hidden = false;
      $("#heroNextTitle").textContent = nx.title;
      const tick = () => {
        const d = nx.t - Date.now();
        if (d <= 0) { $("#heroNextTime").innerHTML = '<span class="live-dot"></span> Live sekarang'; return; }
        const day = Math.floor(d / 864e5), hr = Math.floor(d / 36e5) % 24, mn = Math.floor(d / 6e4) % 60;
        $("#heroNextTime").textContent = day > 0 ? `${day} hari ${hr} jam lagi` : `${hr} jam ${mn} menit lagi`;
      };
      tick(); setInterval(tick, 30000);
    }
    // tombol ke atas + ring progres scroll
    const up = $("#ftUp"), ring = up && up.querySelector(".ring");
    if (up) {
      up.addEventListener("click", () => scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }));
      const upd = () => { const max = document.documentElement.scrollHeight - innerHeight; ring.style.strokeDashoffset = String(100 - Math.min(100, (scrollY / Math.max(1, max)) * 100)); };
      addEventListener("scroll", () => requestAnimationFrame(upd), { passive: true }); upd();
    }
  }
  function setHeroCounts(st) {
    const n = (v) => (v || 0).toLocaleString("id-ID");
    if ($("#heroMembers")) $("#heroMembers").textContent = n(st.members) + (st.live ? "" : "+");
    if ($("#ftMembers")) $("#ftMembers").textContent = n(st.members);
    if ($("#ftOnline")) $("#ftOnline").textContent = n(st.online);
  }

  /* ---------- transisi antar section ---------- */
  function initSectionFx() {
    if (reduced || !("IntersectionObserver" in window)) return;
    const secs = Array.from(document.querySelectorAll(".section"));
    document.documentElement.classList.add("sec-fx");
    const io = new IntersectionObserver((en) => en.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("sec-in"); io.unobserve(e.target); }
    }), { threshold: 0.06, rootMargin: "0px 0px -6% 0px" });
    secs.forEach((x) => { if (x.getBoundingClientRect().top < innerHeight) x.classList.add("sec-in"); else io.observe(x); });
  }

  function initHero() {
    const w = $("#heroWord");
    w.innerHTML = w.textContent.split("").map((c, i) => `<span class="ch" style="transition-delay:${0.1 + i * 0.07}s">${c}</span>`).join("");
    if (reduced) return;
    const logo = $(".hero-logo"), sub = $$(".hero .hero-sub, .hero .hero-actions, .hero .eyebrow");
    let mx = 0, my = 0;
    // logo ikut kursor + pelan-pelan naik, mengecil & memudar saat discroll
    const apply = () => {
      const k = Math.min(1, scrollY / innerHeight);
      logo.style.transform = `translate(${mx}px, ${my + scrollY * 0.28}px) scale(${1 - k * 0.12})`;
      logo.style.opacity = String(1 - k * 0.85);
      sub.forEach((el) => (el.style.transform = `translateY(${scrollY * 0.12}px)`));
    };
    addEventListener("scroll", () => requestAnimationFrame(apply), { passive: true });
    if (finePointer) addEventListener("pointermove", (e) => {
      mx = (e.clientX / innerWidth - 0.5) * -18;
      my = (e.clientY / innerHeight - 0.5) * -12;
      apply();
    }, { passive: true });
  }

  /* ---------- copy invite + toast ---------- */
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.remove("show"), 2200);
  }
  function initCopy() {
    $("#copyInvite").addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(D.inviteUrl); toast("Invite link tersalin ✦"); }
      catch { toast(D.inviteUrl); }
    });
  }

  /* ---------- judul section muncul per kata ---------- */
  function splitWords() {
    let n = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((c) => {
        if (c.nodeType === 3) {
          const frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const w = document.createElement("span");
            w.className = "w";
            w.innerHTML = `<span style="--i:${n++}">${esc(part)}</span>`;
            frag.appendChild(w);
          });
          c.replaceWith(frag);
        } else if (c.nodeType === 1 && c.tagName !== "BR") walk(c);
      });
    };
    $$(".section-head h2, .live-head h2, .cta h2").forEach((h) => {
      n = 0;
      walk(h);
      h.classList.add("words", "reveal");
    });
  }

  /* ---------- status LIVE (event yang lagi berlangsung) ---------- */
  function liveEvent() {
    const now = Date.now();
    return D.events
      .map((e) => ({ ...e, t: new Date(e.date).getTime() }))
      .find((e) => now >= e.t && now < e.t + (e.duration || 2) * 36e5) || null;
  }

  /* ---------- kartu member ---------- */
  const MC_COLORS = {
    moon:   { name: "Moonlight", c: ["#161a24", "#2f3a52", "#9db0d4"] },
    gold:   { name: "Champagne", c: ["#1c1810", "#4e3d27", "#e2cfa8"] },
    aurora: { name: "Aurora",    c: ["#0e1b1e", "#1d4a52", "#7cc9d2"] },
    lilac:  { name: "Lilac",     c: ["#18122a", "#3f2c6a", "#c9b2ff"] },
    rose:   { name: "Rose",      c: ["#1f1216", "#5a2b3a", "#f0b3c4"] },
  };
  const vibeIcons = { "Night owl": "moon", Gamer: "game", "Music lover": "audio", Artist: "art", Chatterbox: "chat", Listener: "heart" };
  const MC_VIBES = Object.keys(vibeIcons);
  const vibeLabel = v => `${icon(vibeIcons[v])} ${esc(v)}`;

  function initMemberCard() {
    const form = $("#mcForm"), card = $("#mcard"), stage = $("#mcStage");
    const monthFmt = new Intl.DateTimeFormat("id-ID", { month: "short", year: "numeric" });
    const today = new Date().toISOString().slice(0, 7);
    const founded = D.founded || "2026-11";
    form.since.min = founded; form.since.max = today;
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem("savoir-card") || "{}"); } catch (_) {}
    const st = { name: "", user: "", since: today, vibe: MC_VIBES[0], color: "moon", photo: null, ...saved, photo: null };
    const clampSince = (v) => (!v ? today : v < founded ? founded : v > today ? today : v);
    st.since = clampSince(st.since);

    // Older saved cards used an emoji prefix.
    st.vibe = MC_VIBES.find(v => String(st.vibe).endsWith(v)) || MC_VIBES[0];
    $("#mcVibes").innerHTML = MC_VIBES.map((v) => `<button type="button" class="mc-chip" data-v="${esc(v)}">${vibeLabel(v)}</button>`).join("");
    $("#mcSwatches").innerHTML = Object.entries(MC_COLORS).map(([k, p]) =>
      `<button type="button" class="mc-sw" data-c="${k}" title="${p.name}" aria-label="${p.name}" style="--a:${p.c[1]};--b:${p.c[2]}"></button>`).join("");
    form.name.value = st.name; form.user.value = st.user; form.since.value = st.since;

    const initials = () => (initialsOf(st.name || "S") || "S");
    const cardNo = () => "SVR-" + String((hash((st.user || st.name || "savoir").toLowerCase()) % 9000) + 1000);
    const codeBits = () => { const h = hash(cardNo() + st.name); return Array.from({ length: 18 }, (_, i) => (h >> i) & 1); };

    function render() {
      const p = MC_COLORS[st.color].c;
      card.style.setProperty("--c0", p[0]); card.style.setProperty("--c1", p[1]); card.style.setProperty("--c2", p[2]);
      $("#mcName").textContent = st.name || "Nama Kamu";
      $("#mcUser").textContent = "@" + (st.user || "username").replace(/^@/, "");
      $("#mcVibe").innerHTML = vibeLabel(st.vibe);
      $("#mcSince").textContent = st.since ? monthFmt.format(new Date(st.since + "-01T00:00:00")).toUpperCase() : "—";
      $("#mcNo").textContent = cardNo();
      $("#mcCode").innerHTML = codeBits().map((b) => `<i class="${b ? "on" : ""}"></i>`).join("");
      $("#mcAvatar").innerHTML = st.photo ? `<img src="${st.photo}" alt="" />` : `<span>${esc(initials())}</span>`;
      $$(".mc-chip").forEach((c) => c.classList.toggle("on", c.dataset.v === st.vibe));
      $$(".mc-sw").forEach((c) => c.classList.toggle("on", c.dataset.c === st.color));
      try { const { photo, ...rest } = st; localStorage.setItem("savoir-card", JSON.stringify(rest)); } catch (_) {}
    }

    form.addEventListener("input", (e) => {
      if (e.target.name === "name") st.name = e.target.value;
      if (e.target.name === "user") st.user = e.target.value;
      if (e.target.name === "since") st.since = e.target.value ? clampSince(e.target.value) : "";
      render();
    });
    form.photo.addEventListener("change", () => {
      const f = form.photo.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => { st.photo = r.result; $("#mcPhotoLabel").textContent = f.name.length > 18 ? f.name.slice(0, 16) + "…" : f.name; render(); pop(); };
      r.readAsDataURL(f);
    });
    $("#mcVibes").addEventListener("click", (e) => { const b = e.target.closest(".mc-chip"); if (b) { st.vibe = b.dataset.v; render(); pop(); } });
    $("#mcSwatches").addEventListener("click", (e) => { const b = e.target.closest(".mc-sw"); if (b) { st.color = b.dataset.c; render(); pop(); } });
    function pop() { card.classList.remove("pop"); void card.offsetWidth; card.classList.add("pop"); }

    // efek kartu hologram: miring ikut kursor / jari
    const tilt = (x, y) => {
      const r = stage.getBoundingClientRect();
      const px = (x - r.left) / r.width, py = (y - r.top) / r.height;
      card.style.setProperty("--rx", `${(0.5 - py) * 18}deg`);
      card.style.setProperty("--ry", `${(px - 0.5) * 22}deg`);
      card.style.setProperty("--mx", `${px * 100}%`);
      card.style.setProperty("--my", `${py * 100}%`);
      card.classList.add("active");
    };
    if (!reduced) {
      stage.addEventListener("pointermove", (e) => tilt(e.clientX, e.clientY));
      stage.addEventListener("pointerleave", () => { card.classList.remove("active"); card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg"); });
    }

    /* gambar kartu ke canvas (1080 x 1512) buat download/share */
    async function toCanvas() {
      try { await Promise.all([document.fonts.load('700 60px "Unbounded"'), document.fonts.load('500 30px "JetBrains Mono"'), document.fonts.load('600 30px "Inter"')]); } catch (_) {}
      const W = 1080, H = 1512, cv = document.createElement("canvas");
      cv.width = W; cv.height = H;
      const g = cv.getContext("2d");
      const [c0, c1, c2] = MC_COLORS[st.color].c;
      const R = 64;
      g.beginPath(); g.roundRect ? g.roundRect(0, 0, W, H, R) : g.rect(0, 0, W, H); g.clip();
      let lg = g.createLinearGradient(0, 0, W, H); lg.addColorStop(0, c1); lg.addColorStop(0.55, c0); lg.addColorStop(1, c0);
      g.fillStyle = lg; g.fillRect(0, 0, W, H);
      let rg = g.createRadialGradient(W * 0.85, H * 0.1, 0, W * 0.85, H * 0.1, W * 0.9);
      rg.addColorStop(0, c2 + "66"); rg.addColorStop(1, c2 + "00");
      g.fillStyle = rg; g.fillRect(0, 0, W, H);
      g.fillStyle = "rgba(255,255,255,.07)";
      for (let y = 18; y < H; y += 36) for (let x = 18; x < W; x += 36) { g.beginPath(); g.arc(x, y, 3.4, 0, 7); g.fill(); }
      g.strokeStyle = "rgba(255,255,255,.14)"; g.lineWidth = 3;
      g.beginPath(); g.roundRect ? g.roundRect(1.5, 1.5, W - 3, H - 3, R) : g.rect(1.5, 1.5, W - 3, H - 3); g.stroke();

      const star = (cx, cy, s, col) => {
        g.save(); g.translate(cx, cy); g.scale(s / 24, s / 24); g.translate(-12, -12); g.fillStyle = col;
        g.fill(new Path2D("M12 0c.55 5.9 4.2 9.9 10.5 10.6-6.3.7-9.95 5-10.5 13.4C11.45 15.6 7.8 11.3 1.5 10.6 7.8 9.9 11.45 5.9 12 0z")); g.restore();
      };
      g.fillStyle = "#f4f1ea"; g.textBaseline = "alphabetic";
      g.font = '700 78px "Unbounded", sans-serif';
      g.fillText("savoir", 84, 160);
      star(84 + g.measureText("savoir").width + 26, 104, 40, "#f4f1ea");
      g.font = '500 28px "JetBrains Mono", monospace'; g.textAlign = "right"; g.fillStyle = "rgba(244,241,234,.7)";
      g.fillText("MEMBER CARD", W - 84, 150); g.textAlign = "left";

      // avatar
      const ax = W / 2, ay = 600, ar = 200;
      g.save(); g.beginPath(); g.arc(ax, ay, ar + 14, 0, 7); g.fillStyle = c2 + "55"; g.fill(); g.restore();
      g.save(); g.beginPath(); g.arc(ax, ay, ar, 0, 7); g.clip();
      if (st.photo) {
        const img = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = st.photo; });
        if (img) { const s = Math.max((ar * 2) / img.width, (ar * 2) / img.height); g.drawImage(img, ax - (img.width * s) / 2, ay - (img.height * s) / 2, img.width * s, img.height * s); }
      } else {
        const ag = g.createLinearGradient(ax - ar, ay - ar, ax + ar, ay + ar); ag.addColorStop(0, "#f4f1ea"); ag.addColorStop(1, c2);
        g.fillStyle = ag; g.fillRect(ax - ar, ay - ar, ar * 2, ar * 2);
        g.fillStyle = "#15161a"; g.font = '700 130px "Unbounded", sans-serif'; g.textAlign = "center"; g.textBaseline = "middle";
        g.fillText(initials(), ax, ay + 6); g.textAlign = "left"; g.textBaseline = "alphabetic";
      }
      g.restore();

      g.textAlign = "center"; g.fillStyle = "#f4f1ea";
      let fs = 84; g.font = `700 ${fs}px "Unbounded", sans-serif`;
      const nm = st.name || "Nama Kamu";
      while (g.measureText(nm).width > W - 160 && fs > 40) { fs -= 4; g.font = `700 ${fs}px "Unbounded", sans-serif`; }
      g.fillText(nm, W / 2, 940);
      g.font = '500 36px "JetBrains Mono", monospace'; g.fillStyle = "rgba(244,241,234,.7)";
      g.fillText("@" + (st.user || "username").replace(/^@/, ""), W / 2, 1000);
      // vibe pill
      g.font = '600 36px "Inter", sans-serif';
      const vw = g.measureText(st.vibe).width + 120;
      g.fillStyle = "rgba(255,255,255,.1)"; g.beginPath(); g.roundRect ? g.roundRect(W / 2 - vw / 2, 1050, vw, 76, 38) : g.rect(W / 2 - vw / 2, 1050, vw, 76); g.fill();
      g.fillStyle = "#f4f1ea"; g.fillText(st.vibe, W / 2 + 24, 1100);
      g.save();
      g.translate((W - vw) / 2 + 36, 1070);
      g.scale(1.5, 1.5);
      g.strokeStyle = g.fillStyle;
      g.lineWidth = 1.75;
      g.lineCap = g.lineJoin = "round";
      g.stroke(new Path2D(paths[vibeIcons[st.vibe]]));
      g.restore();

      // bawah
      g.strokeStyle = "rgba(255,255,255,.14)"; g.beginPath(); g.moveTo(84, 1250); g.lineTo(W - 84, 1250); g.stroke();
      g.textAlign = "left"; g.font = '500 24px "JetBrains Mono", monospace'; g.fillStyle = "rgba(244,241,234,.6)";
      g.fillText("MEMBER SINCE", 84, 1316);
      g.textAlign = "right"; g.fillText("NO.", W - 84, 1316);
      g.font = '700 44px "Unbounded", sans-serif'; g.fillStyle = "#f4f1ea";
      g.textAlign = "left"; g.fillText($("#mcSince").textContent, 84, 1380);
      g.textAlign = "right"; g.fillText(cardNo(), W - 84, 1380);
      // dot code
      const bits = codeBits(); g.textAlign = "left";
      bits.forEach((b, i) => { g.fillStyle = b ? "rgba(244,241,234,.85)" : "rgba(244,241,234,.2)"; g.beginPath(); g.arc(W / 2 - 170 + i * 20, 1360, 6, 0, 7); g.fill(); });
      g.font = '500 22px "JetBrains Mono", monospace'; g.fillStyle = "rgba(244,241,234,.45)"; g.textAlign = "center";
      g.fillText("discord.gg/savoir", W / 2, 1462);
      return cv;
    }
    const fileName = () => `savoir-card-${(st.user || st.name || "member").replace(/[^\w-]/g, "").toLowerCase() || "member"}.png`;

    $("#mcDownload").addEventListener("click", async () => {
      const cv = await toCanvas();
      cv.toBlob((b) => {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(b); a.download = fileName(); a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1500);
        toast("Kartu member ke-download ✦");
        const r = card.getBoundingClientRect(); sparkleBurst(r.left + r.width / 2, r.top + r.height / 2, 28);
      }, "image/png");
    });
    // tombol share muncul kalau HP/browser mendukung share file
    try {
      if (navigator.canShare && navigator.canShare({ files: [new File([""], "x.png", { type: "image/png" })] })) {
        const sb = $("#mcShare");
        sb.hidden = false;
        sb.addEventListener("click", async () => {
          const cv = await toCanvas();
          cv.toBlob(async (b) => {
            try { await navigator.share({ files: [new File([b], fileName(), { type: "image/png" })], title: "Kartu member Savoir", text: "Aku member savoir ✦ discord.gg/savoir" }); } catch (_) {}
          }, "image/png");
        });
      }
    } catch (_) {}

    render();
  }

  /* ---------- boot ---------- */
  Matrix.init();
  renderAll();
  splitWords();
  initHero();
  initHeroFloat();
  initHeroPro();
  initRail();
  initDiscord();
  initRulesChat();
  initReviewForm();
  loadReviews();
  initHall();
  initCountdown();
  bindCards();
  initNav();
  initScramble();
  initMagnetic();
  initCopy();
  initPalette();
  initEasterEgg();
  initTheme();
  initBgToggle();
  initMemberCard();
  initFx();
  loadStats().then(initCounters);

  const started = performance.now();
  // angka persen di loading screen
  (() => {
    const el = $("#ldPct"); if (!el) return; let p = 0;
    const t = setInterval(() => {
      if ($("#loader").classList.contains("done")) { el.textContent = 100; clearInterval(t); return; }
      p = Math.min(99, p + Math.ceil((100 - p) / 7)); el.textContent = p;
    }, 60);
  })();
  let booted = false;
  const finish = () => {
    if (booted) return;
    booted = true;
    setTimeout(() => {
      if ($("#ldPct")) $("#ldPct").textContent = 100;
      $("#loader").classList.add("done");
      initSectionFx();
      document.body.classList.remove("loading");
      document.body.classList.add("ready");
      initReveal();
      if (location.hash && $(location.hash)) $(location.hash).scrollIntoView();
    },Math.max(0, 900 - (performance.now() - started)));
  };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(finish);
  setTimeout(finish, 3000); // safety net
})();
