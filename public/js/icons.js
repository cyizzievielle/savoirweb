// Shared 24 px line icons. Paths are also used by the member card canvas.
window.SavoirIcons = (() => {
  const paths = {
    chat: "M8 18l-5 3 1.3-5A8 8 0 0 1 3 11C3 6 7 3 12 3s9 3 9 8-4 8-9 8q-2 0-4-1Z M8 10h8m-8 3h5",
    game: "M8 6h8q4 0 5 6l1 5q-1 5-6-1H8q-5 6-6 1l1-5q1-6 5-6Z M6 11h4m-2-2v4m7-1h.3m2-2h.3",
    audio: "M3 15v-3a9 9 0 0 1 18 0v3M3 14q0-2 2-2h2v8H5q-2 0-2-2zM21 14q0-2-2-2h-2v8h2q2 0 2-2z",
    heart: "M12 21C9 18 2 14 2 8.5A5.5 5.5 0 0 1 12 5.4 5.5 5.5 0 0 1 22 8.5C22 14 15 18 12 21Z",
    trophy: "M6 3h12v6a6 6 0 1 1-12 0V3ZM6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 15v5m-5 1h10",
    gift: "M3 9h18v4H3zM5 13v8h14v-8M12 9v12m0-12C1 9 5-4 12 9c7-13 11 0 0 0Z",
    rules: "M6 3h12q2 0 2 2v16H6a2 2 0 0 1-2-2V5q0-2 2-2Zm-2 16q0-2 2-2h14M8 8h8m-8 4h5",
    team: "M4 21v-2a6 5 0 0 1 12 0v2M10 11a4 4 0 1 0 0-8 4 4 0 1 0 0 8Zm7-7a4 4 0 0 1 0 7m1 4q3 1 3 5",
    voice: "M3 9h4l5-5v16l-5-5H3zM16 9a5 5 0 0 1 0 6m3-9a9 9 0 0 1 0 12",
    card: "M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM6 15q2-3 5 0M8.5 12a2 2 0 1 0 0-4 2 2 0 1 0 0 4ZM15 10h4m-4 4h3",
    ban: "M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20ZM5 5l14 14",
    shield: "M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM8.5 11.5l2.5 2.6 5-5",
    link: "M10 7l3-3a5 5 0 0 1 7 7l-3 3M7 10l-3 3a5 5 0 0 0 7 7l3-3M8 16l8-8",
    warning: "M10 4q2-3 4 0l8 14q1 3-2 3H4q-3 0-2-3ZM12 9v5m0 3v.2",
    scale: "M12 3v18m-5 0h10M3 7l18-2M6 7l-4 9q4 4 8 0zm12-1-4 9q4 4 8 0z",
    bot: "M5 7h14q2 0 2 2v9q0 2-2 2H5q-2 0-2-2V9q0-2 2-2ZM12 7V3m-1 0h2M8 12v2m8-2v2m-6 3h4",
    mail: "M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM3 7l9 7 9-7",
    user: "M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 1 0 0 9ZM4 21q1-6 8-6t8 6",
    announce: "M3 9h6l11-5v16L9 15H3zM9 9v6m-4 0 2 6h3l-1-6",
    pin: "M12 22s8-8 8-13a8 8 0 1 0-16 0c0 5 8 13 8 13ZM12 12a3 3 0 1 0 0-6 3 3 0 1 0 0 6Z",
    bookmark: "M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-5z",
    lock: "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3",
    check: "M4 12l5 5L20 6",
    close: "M6 6l12 12M18 6 6 18",
    moon: "M21 14A9.4 9.4 0 0 1 10 3a9.5 9.5 0 1 0 11 11ZM17 3v6m-3-3h6",
    art: "M12 3a9 9 0 1 0 0 18c4 0-2-6 4-6 8 0 5-12-4-12ZM7 11h.4M10 7.5h.4m4 0h.4m2.2 3h.4",
    smile: "M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20ZM8 14q4 5 8 0M9 9v1m6-1v1",
    crown: "M2 6l5.5 5L12 3l4.5 8L22 6l-3 11H5ZM6 21h12",
    sparkle: "M10 3Q10 12 2 13q8 1 8 9 1-8 9-9-8-1-9-10ZM19 2v6m-3-3h6",
    star: "M12 2l3 6.5 7 1-5 5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5-5 7-1Z",
    up: "M12 21V4m-7 7 7-7 7 7",
    info: "M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20ZM12 11v6m0-10v.2",
    calendar: "M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M7 14h2m4 0h3m-9 3h2",
    help: "M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20ZM9 9a3 3 0 1 1 5 2q-2 1-2 3m0 3v.2",
    download: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
    share: "M12 16V3m-5 5 5-5 5 5M5 12H3v9h18v-9h-2"
  };
  function icon(key) {
    const path = Object.hasOwn(paths, key) ? paths[key] : paths.sparkle;
    return `<svg aria-hidden="true" class="sv-icon" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
  }
  return { icon, paths };
})();
