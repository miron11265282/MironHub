// Miron Hub 5.1 — тема «Студия»: форма «экрана» у каждого проекта и наклон экрана за курсором
(function () {
  // mon — монитор, crt — бежевый ЭЛТ, phone — телефон стоя, lphone — телефон лёжа, pan — сковородка
  const FORMS = { phonelogy: 'lphone', flashlab: 'lphone', signallost: 'lphone', numerology: 'phone', mess: 'phone', techshop: 'crt', techverse: 'crt', cooking: 'pan', party: 'mon' };
  const form = id => FORMS[id] || 'mon';
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tilt(e) {
    if (calm() || document.documentElement.dataset.theme !== 'studio') return;
    const box = e.target.closest && e.target.closest('.car3,.pp-top');
    document.querySelectorAll('.car3,.pp-top').forEach(b => {
      if (b !== box) { b.style.removeProperty('--tx'); b.style.removeProperty('--ty'); return; }
      const r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      b.style.setProperty('--tx', (x * 8).toFixed(2) + 'deg'); b.style.setProperty('--ty', (-y * 5).toFixed(2) + 'deg');
    });
  }
  addEventListener('pointermove', tilt, { passive: true });
  window.STUDIO = { form };
})();
