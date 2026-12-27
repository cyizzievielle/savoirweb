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
    { icon: "chat", title: "Main Lounge", tag: "#general-chat", channels: ["general-chat", "international-chat", "confession"],
      desc: "Tempat nongkrong utama. Ngobrol santai di #general-chat, ketemu teman luar negeri di #international-chat, atau curhat diam-diam lewat #confession." },
    { icon: "game", title: "Gaming", tag: "#gaming", channels: ["gaming"],
      desc: "Cari teman mabar Mobile Legends, Valorant, Roblox, Free Fire, Genshin, sampai Minecraft. Ambil role game kamu, langsung ketemu squad." },
    { icon: "audio", title: "Voice & Music", tag: "#req-music", channels: ["req-music"], voice: ["Join To Create", "Savoir Radio"],
      desc: "Bikin voice room sendiri lewat Join To Create, request lagu di #req-music, dan dengerin Savoir Radio yang nyala 24/7, lengkap dengan lirik, filter bassboost/nightcore/8D, dan music profile card." },
    { icon: "heart", title: "Community Hub", tag: "#whisper-wall", channels: ["whisper-wall"],
      desc: "Bagiin konten dan link, cari moots, rayain ulang tahun bareng, atau tumpahin isi kepala di #whisper-wall. Yang ditulis di wall, tetap di wall." },
    { icon: "trophy", title: "Levels & Roles", tag: "#monthly-leaderboard", channels: ["monthly-leaderboard"],
      desc: "Makin aktif, makin tinggi levelmu, dari Newcomer sampai Ascendant. Bersaing di leaderboard bulanan, rebut gelar Member of the Month, dan buka perks eksklusif buat Booster & Patron, termasuk custom role." },
    { icon: "gift", title: "Events & Giveaway", tag: "#giveaway", channels: ["giveaway"], voice: ["STAGE"],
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
      title: "Savoir Movie Night: Home Alone 2",
      subtitle: "Christmas Edition · Lost in New York",
      type: "movie",
      date: "2026-12-27T20:00:00+07:00",
      place: "Savoir Stage",
      tags: ["@Savoirist"],
      social: "TikTok @ofcsavoir",
      poster: "assets/events/home-alone-2.jpg",
      desc: "Nobar Home Alone 2: Lost in New York bareng warga Savoir di Stage. Grab your snacks, chill, and enjoy the night!",
      info: [
        ["Movie", "Home Alone 2: Lost in New York"],
        ["Edition", "Christmas Edition"],
      ],
      cta: { label: "Join Savoir Stage", url: "https://discord.gg/tpygJeFr6?event=1586664143832875119" },
      body: `Your movie, your people, your night.

It's movie night! Waktunya take a break dari kesibukan kalian dan spend some time bareng warga Savoir. Kita bakal nonton bareng Home Alone 2: Lost in New York, chill, ngobrol, dan tentunya bikin malam ini lebih seru.

Grab your snacks, get comfortable, and don't miss the moment. No pressure, just good movies and good company.

Less scrolling, more watching. See you at the movie night!`,
    },
    {
      title: "SAVOIXMAS — A Christmas Special",
      subtitle: "Celebrating The Spirit Of Togetherness",
      type: "community",
      date: "2026-12-26T20:00:00+07:00",
      place: "SAVOIR STAGE",
      host: "Ramzy & Naren",
      tags: ["@Savoirist"],
      social: "TikTok @ofcsavoir",
      poster: "assets/events/savoixmas-2026.jpg",
      desc: "Christmas gathering bareng keluarga besar Savoir! Main games seru, rebut exclusive Christmas Event Role, dan unwind di Christmas Confession Reading.",
      info: [
        ["Host", "Ramzy & Naren"],
        ["Games", "Animate Avatar, Christmas Song Guessing, Reverse Code, Missing Letter, Morse Code, Trivia Quiz, Sector 9z"],
        ["Special Session", "Christmas Confession Reading"],
        ["Hadiah", "Exclusive Christmas Event Role & hadiah menarik"],
      ],
      cta: { label: "Join SAVOIR STAGE", url: "https://discord.com/channels/1574771888327229564/1576559305333936301" },
      body: `Where Christmas magic, joyful games, and unforgettable memories come together.

Sudah siap merayakan Natal bareng keluarga besar Savoir? Save the date! Karena kita bakal ngumpul bareng di SAVOIR STAGE buat playing games, having fun, dan menciptakan momen hangat di tengah perayaan Natal tahun ini!

Ini bukan sekadar Christmas gathering biasa — kita bakal seru-seruan bareng, menguji kekompakan, dan memperebutkan berbagai hadiah menarik dengan exclusive Christmas Event Role khusus perayaan kali ini.

What to expect on stage?
• Animate Avatar, Christmas Song Guessing, Reverse Code, dan berbagai games seru lainnya!
• Missing Letter, Morse Code, Trivia Quiz, hingga Sector 9z.
• Unwind lewat sesi Christmas Confession Reading setelah seluruh games selesai — siapa tahu ada pesan Natal menarik yang dibacakan!

See you there, Savoirist!`,
    },
    {
      title: "By One All Mage",
      subtitle: "Lunox vs All Mage · Mobile Legends",
      type: "game",
      date: "2026-12-19T19:00:00+07:00",
      duration: 3,
      place: "Savoir #NewHome",
      tags: ["@Savoirist", "@Mobile Legends"],
      social: "TikTok @ofcsavoir",
      poster: "assets/events/by-one-all-mage.png",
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
      body: `Kami akan mengadakan event By One All Mage, sebuah pertandingan 1 vs 1 yang mempertemukan para pengguna hero Mage untuk menunjukkan skill, strategi, dan kemampuan terbaik mereka di Land of Dawn!

Siapkan Mage andalan kalian, susun strategi terbaik, dan buktikan siapa yang pantas menjadi Mage terkuat di Savoir!

Jadi, kalian ready buat nunjukin power laning kalian?`,
    },
    {
      title: "Whispers of Her",
      subtitle: "A Space to Be Heard",
      type: "sharing",
      date: "2026-12-12T20:00:00+07:00",
      place: "Stage",
      tags: ["@Female", "@[ Unverified Female ]"],
      social: "TikTok",
      poster: "assets/events/whispers-of-her.png",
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
      poster: "assets/events/getting-to-know-savoir.png",
      desc: "Ngobrol santai, kenalan dengan member, dan kenali server Savoir lebih dekat.",
      body: `Buat kalian yang masih baru maupun yang sudah lama bergabung, yuk luangkan waktu untuk berkumpul bersama! Kita akan saling mengenal lebih dekat, berbincang santai, mengenal lebih jauh tentang Savoir, dan tentunya menciptakan kenangan baru bersama.

Mari kita jadikan malam ini sebagai kesempatan untuk mengenal satu sama lain, mempererat kebersamaan, dan membuat Savoir terasa lebih seperti rumah bagi kita semua.

Let’s get closer and make new memories together!`,
    },
    {
      title: "Spirited Away Movie Night",
      subtitle: "Nobar bareng Savoir",
      type: "movie",
      date: "2026-12-04T20:00:00+07:00",
      duration: 3,
      place: "Stage",
      tags: ["@Savoirist"],
      social: "TikTok",
      poster: "assets/events/spirited-away.png",
      desc: "Nobar Spirited Away bareng-bareng di Stage. Siapin camilan dan ajak teman!",
      body: `Jangan lupa, hari ini kita akan mengadakan event Nobar Spirited Away!

Siapkan camilan kalian, luangkan waktunya, dan ajak teman-teman lainnya untuk ikut menikmati petualangan seru bersama kita!

Jangan sampai terlewat, ya! Mari kita habiskan malam ini dengan cerita, tawa, dan sedikit keajaiban bersama Savoir.

See you tonight, everyone!`,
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
  // Per staff: name, user, id Discord. Opsional: bio: "teks about me", avatar: "url", banner: "url"
  staffTree: [
    { division: "Founder", roleId: "1575403156047925268", lead: true, color: "#f4f1ea", members: [
      { name: "Ramzy", user: "ramzyano", id: "633920703523061760" },
    ]},
    { division: "Owner", roleId: "1574771888729890844", lead: true, color: "#e8cf9f", members: [
      { name: "cyizzie", user: "2cyi", id: "776022128092774410" },
      { name: "SAVOIR | VALENT", user: "valentmiester", id: "1421342124066213932" },
    ]},
    { division: "Co-Owner", roleId: "1574771888733954169", lead: true, color: "#d8b98a", members: [
      { name: "alana", user: "lanayn", id: "1541047560981192704" },
      { name: "enjel", user: "bl00dxtrike", id: "1390462665729769482" },
    ]},
    { division: "Administrator", roleId: "1574807123525640313", color: "#ff8f7a", members: [
      { name: "Eriq Van Snoow", user: "wisenotfound", id: "1078670841384022036" },
      { name: "kei hilton", user: "userz69696969", id: "841631011145646140" },
      { name: "naren", user: "splendevr", id: "1103747453775269910" },
      { name: "sadqi | 666 悪魔", user: "sadqiii", id: "725221779026477078" },
    ]},
    { division: "Developer", roleId: "1574771888729890842", color: "#8fb4ff", members: [
      { name: "cyizzie", user: "2cyi", id: "776022128092774410" },
      { name: "Mii.", user: "mitsuko_yuki", id: "571492745676587009" },
    ]},
    { division: "Moderator", roleId: "1574771888729890839", color: "#62c6d0", members: [
      { name: "Ell anak sd", user: "zxzan", id: "795648336396681228" },
      { name: "DariyuS", user: "danel_lucky", id: "1138827815404441740" },
      { name: "kajuu la voire", user: "jealouvkaju", id: "1381519638680047726" },
    ]},
    { division: "Public Relations", roleId: "1574771888729890838", color: "#d6b4ff", members: [
      { name: "# E𖢷", user: "6twxie", id: "1398698144249675870" },
      { name: "ejulia marin asli", user: "basicinformationmeow", id: "1379070832177057802" },
      { name: "eryn #666 !", user: "yrea.xv", id: "1417874565845225603" },
      { name: "lynn", user: "csiliketolove.", id: "1465376576878149815" },
      { name: "lulu luv turu", user: "lueryliza", id: "1399290235656998922" },
      { name: "zaza.", user: "_ajajijuhr.29", id: "1487359291898724433" },
    ]},
    { division: "Event Organizer", roleId: "1574771888729890837", color: "#ffd27a", members: [
      { name: ".varaa", user: "rdnnig.", id: "1398950161228501002" },
      { name: "vel.", user: "cxpyz", id: "1193851315093262376" },
    ]},
    { division: "Creative Team", roleId: "1574771888729890836", color: "#ff9ecb", members: [
      { name: "OHYUL NGAKU CECEP", user: "cecepalwaysno1", id: "1445297962598142014" },
      { name: "Seraphina", user: "majestiae", id: "1501568561452159120" },
      { name: "Bukanmaen", user: "bukanmaen", id: "763938193418354727" },
      { name: "Warcheat Biz", user: "warcheatbiz", id: "1327690859398828154" },
    ]},
  ],

  // Peraturan server
  // rules asli server: dikirim bot Savoir Assistant di section Rules. (x–y) = rentang poin sanksi
  rules: {
    intro: "Seluruh @Savoirist wajib mematuhi peraturan berikut demi menjaga kenyamanan, keamanan, dan suasana positif di dalam **Server Savoir**.",
    refs: "Peraturan ini mengacu pada Discord Community Guidelines dan Discord Terms of Service. Pelanggaran terhadap peraturan Discord maupun aturan **Savoir** dapat dikenakan tindakan oleh Staff.",
    groups: [
      { icon: "rules", title: "Etika & Interaksi", items: [
        ["team", "Respect Others", "1–6", "Hormati seluruh member. Dilarang menghina, diskriminasi, bullying, pelecehan, ancaman, toxic, provokasi, atau membuat drama."],
        ["chat", "Use Channels Properly", "1", "Gunakan channel sesuai fungsinya. Dilarang OOT berlebihan, spam mention, atau menggunakan `@everyone`/`@here` tanpa izin Staff."],
        ["voice", "Voice Channel", "1–3", "Jaga kenyamanan VC. Hindari mic berisik, teriakan, spam soundboard, dan mengganggu percakapan."],
        ["card", "Username & Profile", "1–5", "Username, display name, dan avatar harus sopan. Dilarang menggunakan identitas Staff/member lain atau konten ofensif."],
        ["ban", "Spam", "2–4", "Dilarang spam chat, emoji, sticker, caps, command bot, voice, maupun soundboard."],
      ]},
      { icon: "shield", title: "Keamanan & Konten", items: [
        ["link", "Server Link & Promotion", "5–6", "Dilarang mengirim invite/link server Discord lain, promosi komunitas, iklan, maupun DM promosi tanpa izin Staff."],
        ["shield", "Scam & Phishing", "6", "Segala bentuk scam, phishing, malware, token logger, atau penipuan digital akan dikenakan Permanent Ban."],
        ["warning", "NSFW & Illegal Content", "6", "Dilarang mengirim konten NSFW, vulgar, gore, perjudian, cheat, crack, atau aktivitas ilegal lainnya."],
        ["scale", "Sensitive Topics", "1–4", "Hindari politik, agama, SARA, atau topik yang berpotensi memicu konflik."],
        ["bot", "Bot Abuse", "2–4", "Dilarang spam command, exploit bug, maupun abuse fitur bot."],
      ]},
      { icon: "scale", title: "Privasi & Kepatuhan", items: [
        ["mail", "DM Abuse", "2–5", "Dilarang spam, promosi, atau mengganggu member melalui DM."],
        ["card", "Impersonation", "6", "Dilarang menyamar sebagai Staff, Developer, maupun member lain."],
        ["shield", "Follow Staff Instructions", "1–4", "Hormati keputusan Staff. Gunakan ticket apabila ingin menyampaikan keberatan."],
        ["user", "Privacy & Personal Info", "4–6", "Dilarang membagikan data pribadi milik sendiri maupun orang lain tanpa izin (nomor telepon, alamat, email, dll)."],
        ["announce", "Misinformation", "2–5", "Dilarang menyebarkan informasi palsu, rumor, fitnah, atau hoaks yang dapat merugikan member maupun komunitas."],
      ]},
    ],
    points: [["info", "1 Poin", "Warning"], ["moon", "2 Poin", "Timeout 1 Jam"], ["warning", "3 Poin", "Timeout 24 Jam"], ["close", "4 Poin", "Kick"], ["lock", "5 Poin", "Temporary Ban"], ["ban", "6 Poin", "Permanent Ban"]],
    pointsNote: "Staff dapat memberikan hukuman lebih berat apabila pelanggaran berulang, bersifat serius, atau melanggar Discord ToS.",
    notes: [
      "Staff berhak mengambil tindakan di luar peraturan tertulis apabila diperlukan demi menjaga keamanan dan kenyamanan **Savoir**.",
      "Ketidaktahuan terhadap peraturan bukan merupakan alasan untuk menghindari sanksi.",
      "Dengan tetap berada di **Savoir**, seluruh @Savoirist dianggap telah membaca, memahami, dan menyetujui seluruh peraturan di atas.",
    ],
    outro: "Thank you for helping keep Savoir safe, respectful, and welcoming. ✦",
  },

  // ===== Hall of Fame =====
  // Data asli diambil otomatis dari database bot lewat: node tools/export-hall.mjs  (hasilnya hall.js).
  // Blok di bawah ini cuma cadangan kalau hall.js nggak ada. Kalau motm kosong DAN top kosong, section disembunyikan.
  // id = Discord user ID (opsional, buat foto profil kalau orangnya ada di staff-profiles.js), avatar = path/URL foto (opsional)
  hall: {
    month: "Desember 2026",
    levels: ["Newcomer", "Ascendant"], // urutan level dari bawah ke atas, lengkapi nama level di tengahnya
    motm: null, // contoh: { name: "nama", user: "username", id: "", level: "Ascendant", quote: "kata-kata dari dia", stats: [["Pesan", "12.4K"], ["Jam VC", "86"]] }
    top: [
      // urut dari peringkat 1. contoh: { name: "nama", user: "username", id: "", level: "Level 42", xp: 98200 },
    ],
  },

  // ===== Testimoni member =====
  // Kutipan asli dari member (minta izin dulu ya). Kosong = section disembunyikan.
  testimonials: [
    // contoh: { name: "nama", user: "username", id: "", role: "Savoirist", since: "Nov 2026", text: "isi testimoni, boleh sebut #channel" },
  ],

  faq: [
    { q: "Gimana cara join Savoir?", a: "Klik tombol Join Discord di halaman ini, terima invite-nya, lalu verifikasi di #welcome. Selesai!" },
    { q: "Dapetin role & level gimana?", a: "Cukup aktif ngobrol dan ikut event. Bot level otomatis kasih XP, dan role baru kebuka di level 5, 15, 30, dan 50." },
    { q: "Bisa daftar jadi staff?", a: "Bisa! Form recruitment dibuka berkala dan diumumkan di #announcements. Syarat utama: aktif minimal 1 bulan & punya catatan bersih." },
    { q: "Boleh usul event?", a: "Boleh banget. Tulis idemu di #saran, event yang banyak di-vote bakal kami wujudkan." },
    { q: "Ada umur minimum?", a: "Sesuai ToS Discord, minimal 13 tahun." },
  ],
};
