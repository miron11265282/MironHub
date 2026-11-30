// Miron Hub — свои значки (24×24, линия 2px). Вместо эмодзи.
(() => {
  const P = {
    friends: '<circle cx="9" cy="8" r="3.2"/><path d="M3 19c.6-3.4 3-5.2 6-5.2s5.4 1.8 6 5.2"/><path d="M15.5 5.2a3 3 0 0 1 0 5.6M17.5 13.9c1.9.6 3.1 2.3 3.5 4.6"/>',
    globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.3 2.4 3.4 5.2 3.4 8.5s-1.1 6.1-3.4 8.5c-2.3-2.4-3.4-5.2-3.4-8.5S9.7 5.9 12 3.5z"/>',
    note: '<path d="M6 3.5h9l3.5 3.5v13.5H6z"/><path d="M14.5 3.5V7.5h4M9 11.5h6M9 15h6M9 18h3.5"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><circle cx="9" cy="9.5" r="1.7"/><path d="m4 18 5.2-5 3.3 3 3-2.6L20 18"/>',
    camera: '<path d="M3.5 8.5h3.2l1.6-2.5h7.4l1.6 2.5h3.2V19h-17z"/><circle cx="12" cy="13.3" r="3.4"/>',
    film: '<rect x="3.5" y="5" width="17" height="14" rx="1.5"/><path d="M7.5 5v14M16.5 5v14M3.5 9.5h4M3.5 14.5h4M16.5 9.5h4M16.5 14.5h4"/>',
    home: '<path d="M4 11 12 4.5l8 6.5v9H14.5v-5.5h-5V20H4z"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    phone: '<path d="M7.3 3.8 9.8 4l1.3 4-2.2 1.5a11.5 11.5 0 0 0 5.6 5.6l1.5-2.2 4 1.3.2 2.5c-.1 1.4-1.3 2.4-2.7 2.3C10.6 18.4 5.6 13.4 5 6.5c-.1-1.4.9-2.6 2.3-2.7z"/>',
    send: '<path d="M4 12 20 4.5 15.5 20l-3.2-6.4z"/><path d="M12.3 13.6 20 4.5"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.2V12l3.2 2"/>',
    trophy: '<path d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0zM12 13.5V17M8.5 20h7M9.5 17h5v3h-5zM7.5 6H4.5c0 2.6 1.3 4 3.3 4.2M16.5 6h3c0 2.6-1.3 4-3.3 4.2"/>',
    lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="1.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
    pad: '<path d="M7 7.5h10c2.4 0 3.6 1.8 4 4.5l.6 4.4c.3 2-1.9 3.2-3.3 1.8l-2.5-2.7H8.2l-2.5 2.7c-1.4 1.4-3.6.2-3.3-1.8L3 12c.4-2.7 1.6-4.5 4-4.5z"/><path d="M7.5 10.5v3M6 12h3"/><circle cx="16" cy="11" r=".6"/><circle cx="17.5" cy="13" r=".6"/>',
    user: '<circle cx="12" cy="8.5" r="3.7"/><path d="M4.8 20c.8-3.9 3.6-6 7.2-6s6.4 2.1 7.2 6"/>',
    check: '<path d="m5 12.5 4.3 4.3L19 7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    cloud: '<path d="M7 18.5h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.6 9.1 4.7 4.7 0 0 0 7 18.5z"/>',
    star: '<path d="m12 4 2.4 5 5.4.7-4 3.7 1 5.4L12 16.2 7.2 18.8l1-5.4-4-3.7 5.4-.7z"/>',
    flag: '<path d="M6 21V4M6 4.5h11l-2 4 2 4H6"/>',
    mic: '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5"/>',
    edit: '<path d="M4.5 19.5 5.5 15 15.8 4.7a2 2 0 0 1 2.9 0l.6.6a2 2 0 0 1 0 2.9L9 18.5z"/><path d="m14 6.5 3.5 3.5"/>'
  };
  window.ICON = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || P.star}</svg>`;
})();
