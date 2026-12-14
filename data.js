/* ==========================================================
   SAVOIR — data website
   Edit semua konten di file ini aja, nggak perlu nyentuh HTML.
   ========================================================== */
window.SAVOIR = {
  // Link invite Discord server kamu
  inviteUrl: "https://discord.gg/savoir",

  // Bulan Savoir mulai dibuka (format YYYY-MM)
  founded: "2026-11",

  // Sosial media (tampil di footer)
  socials: [
    { label: "TikTok", handle: "@ofcsavoir", url: "https://www.tiktok.com/@ofcsavoir" },
  ],

  // Opsional: ID server Discord buat nampilin jumlah member online LIVE.
  // Aktifkan dulu: Server Settings → Widget → Enable Server Widget, lalu copy Server ID.
  // Kosongin ("") kalau mau pakai angka statis di bawah.
  guildId: "",

  // Angka statis (dipakai kalau guildId kosong / gagal fetch).
  // "events" dihitung otomatis dari daftar event di bawah (event yang sudah/sedang jalan).
  stats: {
    members: 1488, // cadangan kalau API Discord gagal; angka asli diambil otomatis dari link invite
    online: 317,
    channels: 42,
  },

  // Kata-kata yang jalan di marquee
  marquee: ["chill", "gaming", "music", "late night talks", "art", "movie night", "tournaments", "good vibes only"],

  // Kategori / channel unggulan, tampil sebagai mockup Discord di section About.
  // channels = text channel, voice = voice/stage channel (opsional)
  features: [
    { icon: "💭", title: "Main Lounge", tag: "#general-chat", channels: ["general-chat", "international-chat", "confession"],
      desc: "Tempat nongkrong utama. Ngobrol santai di #general-chat, ketemu teman luar negeri di #international-chat, atau curhat diam-diam lewat #confession." },
    { icon: "🎮", title: "Gaming", tag: "#gaming", channels: ["gaming"],
      desc: "Cari teman mabar Mobile Legends, Valorant, Roblox, Free Fire, Genshin, sampai Minecraft. Ambil role game kamu, langsung ketemu squad." },
    { icon: "🎧", title: "Voice & Music", tag: "#req-music", channels: ["req-music"], voice: ["Join To Create", "Savoir Radio"],
      desc: "Bikin voice room sendiri lewat Join To Create, request lagu di #req-music, dan dengerin Savoir Radio yang nyala 24/7, lengkap dengan lirik, filter bassboost/nightcore/8D, dan music profile card." },
    { icon: "🖤", title: "Community Hub", tag: "#whisper-wall", channels: ["whisper-wall"],
      desc: "Bagiin konten dan link, cari moots, rayain ulang tahun bareng, atau tumpahin isi kepala di #whisper-wall. Yang ditulis di wall, tetap di wall." },
    { icon: "🏆", title: "Levels & Roles", tag: "#monthly-leaderboard", channels: ["monthly-leaderboard"],
      desc: "Makin aktif, makin tinggi levelmu, dari Newcomer sampai Ascendant. Bersaing di leaderboard bulanan, rebut gelar Member of the Month, dan buka perks eksklusif buat Booster & Patron, termasuk custom role." },
    { icon: "🎉", title: "Events & Giveaway", tag: "#giveaway", channels: ["giveaway"], voice: ["STAGE"],
      desc: "Event seru di STAGE, giveaway rutin, plus bot mini game kayak OwO, Mudae, Tarot Daily, dan Flame Streak buat ngisi waktu." },
  ],

  // Event. Tanggal pakai format ISO + zona waktu (+07:00 = WIB).
  // Event otomatis masuk "Upcoming" / "Past" sesuai tanggal.
  // Field: title, subtitle, type, date, place, host (opsional), tags (opsional), social (opsional),
  //        poster: "assets/events/nama.jpg" (opsional), desc (ringkasan di kartu), body (teks lengkap di popup)
  //        info: [["Label", "Isi"], ...] (baris detail tambahan), rules: ["...", ...], duration (jam, default 2)
  //        cta: { label, url } (tombol utama, misalnya buat daftar)
  // type: "community" | "sharing" | "game" | "music" | "talk" | "art" | "movie"
  events: [
    {
      title: "By One All Mage",
      subtitle: "Lunox vs All Mage · Mobile Legends",
      type: "game",
      date: "2026-12-19T19:30:00+07:00",
      duration: 3,
      place: "Savoir #NewHome",
      tags: ["@Savoirist", "@Mobile Legends"],
      social: "TikTok @ofcsavoir",
      poster: "assets/events/by-one-all-mage.jpg",
      desc: "Duel 1 vs 1 khusus hero Mage. Tunjukin skill, strategi, dan power laning terbaikmu di Land of Dawn!",
      info: [
        ["Registrasi", "10 – 18 Desember 2026"],
        ["Biaya daftar", "Rp5.000"],
        ["Slot", "Maks. 100 peserta"],
        ["Total hadiah", "WDP / Rp30.000 e-wallet"],
        ["Pendaftaran", "DM Ramzy (@ramzyano)"],
      ],
      rules: [
        "Semua peserta wajib menggunakan hero dengan role Mage.",
        "Pertandingan menggunakan sistem 1 vs 1.",
        "Dilarang menggunakan hero di luar role Mage.",
        "Dilarang melakukan kecurangan selama pertandingan.",
        "Peserta wajib mengikuti arahan panitia.",
      ],
      cta: { label: "Daftar via DM Ramzy", url: "https://discord.com/users/633920703523061760" },
      body: `Kami akan mengadakan event By One All Mage, sebuah pertandingan 1 vs 1 yang mempertemukan para pengguna hero Mage untuk menunjukkan skill, strategi, dan kemampuan terbaik mereka di Land of Dawn! 🔥

Siapkan Mage andalan kalian, susun strategi terbaik, dan buktikan siapa yang pantas menjadi Mage terkuat di Savoir!

Jadi, kalian ready buat nunjukin power laning kalian? 🔮`,
    },
    {
      title: "Whispers of Her",
      subtitle: "A Space to Be Heard",
      type: "sharing",
      date: "2026-12-12T20:00:00+07:00",
      place: "Stage",
      tags: ["@Female", "@[ Unverified Female ]"],
      social: "TikTok",
      poster: "assets/events/whispers-of-her.jpg",
      desc: "Ruang kecil bagi perempuan di Savoir untuk saling bercerita, berbagi pengalaman, dan menguatkan.",
      body: `some stories are meant to be heard, not kept inside.

mari jadikan ruang ini sebagai tempat kita saling merangkul, sebab perempuan tidak seharusnya selalu dituntut untuk kuat sendirian. terkadang, kita juga membutuhkan sesama perempuan untuk memahami hal-hal yang tidak mampu kita ungkapkan dengan kata-kata.

whispers of her hadir sebagai ruang kecil bagi perempuan di savoir. sebuah tempat untuk saling bercerita, berbagi pengalaman, bertanya tentang hal-hal yang mungkin selama ini membingungkan, atau sekadar mengeluarkan segala sesuatu yang terasa berat di hati.

di sini, tidak ada perempuan yang harus merasa malu karena ceritanya, tidak ada yang perlu takut dianggap berlebihan karena perasaannya. kita hadir bukan untuk membandingkan kehidupan satu sama lain, melainkan untuk saling memahami, mendengarkan, dan menguatkan.

untuk setiap perempuan yang sedang bahagia, yang sedang kehilangan arah, yang sedang belajar mencintai dirinya sendiri, ataupun yang hanya ingin didengarkan tanpa diberi banyak nasihat, kalian punya tempat di sini.`,
    },
    {
      title: "Getting to Know Savoir",
      subtitle: "A casual community hangout",
      type: "community",
      date: "2026-12-06T20:00:00+07:00",
      place: "Stage",
      tags: ["@Savoirist"],
      social: "TikTok",
      poster: "assets/events/getting-to-know-savoir.jpg",
      desc: "Ngobrol santai, kenalan dengan member, dan kenali server Savoir lebih dekat.",
      body: `Buat kalian yang masih baru maupun yang sudah lama bergabung, yuk luangkan waktu untuk berkumpul bersama! Kita akan saling mengenal lebih dekat, berbincang santai, mengenal lebih jauh tentang Savoir, dan tentunya menciptakan kenangan baru bersama.

Mari kita jadikan malam ini sebagai kesempatan untuk mengenal satu sama lain, mempererat kebersamaan, dan membuat Savoir terasa lebih seperti rumah bagi kita semua.

Let’s get closer and make new memories together! 🤍`,
    },
    {
      title: "Spirited Away Movie Night",
      subtitle: "Nobar bareng Savoir",
      type: "movie",
      date: "2026-12-14T20:00:00+07:00",
      duration: 3,
      place: "Stage",
      tags: ["@Savoirist"],
      social: "TikTok",
      poster: "assets/events/spirited-away.png",
      desc: "Nobar Spirited Away bareng-bareng di Stage. Siapin camilan dan ajak teman!",
      body: `Jangan lupa, hari ini kita akan mengadakan event Nobar Spirited Away! 🍿✨

Siapkan camilan kalian, luangkan waktunya, dan ajak teman-teman lainnya untuk ikut menikmati petualangan seru bersama kita!

Jangan sampai terlewat, ya! Mari kita habiskan malam ini dengan cerita, tawa, dan sedikit keajaiban bersama Savoir. 🤍

See you tonight, everyone! 🌙`,
    },
  ],

  // ---- Profil Discord staff (PP, banner, avatar decoration) ----
  // Isi `id` tiap staff dengan Discord User ID-nya
  // (Discord → Settings → Advanced → Developer Mode ON, lalu klik kanan profil → Copy User ID).
  //
  // Sumber data, dicoba berurutan:
  //  1. discordProxy → PP + BANNER + DECO. Butuh bot token, deploy file worker/discord-proxy.js
  //     (lihat README.md), lalu isi URL-nya di sini, contoh: "https://savoir-discord.namamu.workers.dev/{id}"
  //  2. Lanyard (gratis, tanpa setup) → PP + DECO aja, dan staff-nya harus join discord.gg/lanyard
  //  Kalau dua-duanya gagal → pakai inisial nama.
  // Kamu juga bisa isi manual per staff: avatar: "url", banner: "url" (ini selalu diprioritaskan).
  discordProxy: "",
  useLanyard: true,

  // Struktur staff (ditampilkan sebagai tree).
  // lead: true  → jalur pimpinan (disusun vertikal di atas)
  // lainnya     → divisi (bercabang di bawah)
  // color       → warna role (dipakai di tree & popup profil)
  // Per staff (opsional): id, bio: "teks about me", avatar: "url", banner: "url"
  staffTree: [
    { division: "Founder", lead: true, color: "#f4f1ea", members: [
      { name: "Ramzy", user: "ramzyano", id: "633920703523061760" },
    ]},
    { division: "Owner", lead: true, color: "#e8cf9f", members: [
      { name: "cyizzie", user: "2cyi", id: "776022128092774410" },
      { name: "valent", user: "valentmiester", id: "1421342124066213932" },
    ]},
    { division: "Co-Owner", lead: true, color: "#d8b98a", members: [
      { name: "alana", user: "lanayn", id: "1541047560981192704" },
      { name: "enjel", user: "bl00dxtrike", id: "1390462665729769482" },
    ]},
    { division: "Administrator", color: "#ff8f7a", members: [] },
    { division: "Developer", color: "#8fb4ff", members: [
      { name: "cyizzie", user: "2cyi", id: "776022128092774410" },
      { name: "Mii.", user: "mitsuko_yuki", id: "571492745676587009" },
    ]},
    { division: "Moderator", color: "#62c6d0", members: [
      { name: "Ell", user: "zxzan", id: "795648336396681228" },
      { name: "gue kajun", user: "nvmjuu_", id: "1381519638680047726" },
      { name: "DariyuS", user: "danel_lucky", id: "1138827815404441740" },
    ]},
    { division: "Public Relations", color: "#d6b4ff", members: [
      { name: "eryn mirip milea", user: "yrea.xv", id: "1417874565845225603" },
      { name: "# E𖢷", user: "6twxie", id: "1398698144249675870" },
      { name: "unknown-user", user: "csiliketolove.", id: "1465376576878149815" },
      { name: "moon.ᐟ", user: "eemonarch", id: "1396879305690054701" },
      { name: "zaza.", user: "_ajajijuhr.29", id: "1487359291898724433" },
    ]},
    { division: "Event Organizer", color: "#ffd27a", members: [] },
    { division: "Creative Team", color: "#ff9ecb", members: [
      { name: "Warcheat Biz", user: "warcheatbiz", id: "1327690859398828154" },
    ]},
  ],

  // Peraturan server
  rules: [
    { title: "Respect everyone", body: "Nggak ada toxic, rasis, SARA, atau harassment dalam bentuk apa pun. Beda pendapat boleh, nyerang orangnya jangan." },
    { title: "No NSFW & gore", body: "Konten 18+, gore, atau yang bikin nggak nyaman dilarang di semua channel, termasuk profil & status." },
    { title: "No spam & self-promo", body: "Jangan flood chat, mass mention, atau promosi server/sosmed tanpa izin staff." },
    { title: "Pakai channel sesuai topik", body: "Biar rapi, obrolan gaming di #lfg, karya di #showcase, dan seterusnya." },
    { title: "Jaga privasi", body: "Jangan sebar data pribadi orang lain (foto, alamat, nomor) tanpa izin." },
    { title: "Ikuti arahan staff", body: "Keputusan staff final. Kalau merasa nggak adil, buka ticket di #support, bukan ribut di chat." },
  ],

  faq: [
    { q: "Gimana cara join Savoir?", a: "Klik tombol Join Discord di halaman ini, terima invite-nya, lalu verifikasi di #welcome. Selesai!" },
    { q: "Dapetin role & level gimana?", a: "Cukup aktif ngobrol dan ikut event. Bot level otomatis kasih XP, dan role baru kebuka di level 5, 15, 30, dan 50." },
    { q: "Bisa daftar jadi staff?", a: "Bisa! Form recruitment dibuka berkala dan diumumkan di #announcements. Syarat utama: aktif minimal 1 bulan & punya catatan bersih." },
    { q: "Boleh usul event?", a: "Boleh banget. Tulis idemu di #saran, event yang banyak di-vote bakal kami wujudkan." },
    { q: "Ada umur minimum?", a: "Sesuai ToS Discord, minimal 13 tahun." },
  ],
};
