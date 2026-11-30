// Звуки интерфейса: синтез WebAudio, без файлов
(function () {
  let ctx = null, on = true, vol = 0.5, lastHover = 0, pack = 'classic';
  const ac = () => (ctx || (ctx = new (window.AudioContext || window.webkitAudioContext)()));
  function tone(f, t, d, type = 'sine', g = 0.15, f2) {
    if (pack === 'soft') { type = 'sine'; g *= 0.55; f *= 0.8; if (f2) f2 *= 0.8; d *= 1.3; }
    if (pack === 'retro') { type = 'square'; g *= 0.5; d = Math.min(d, 0.18); f2 = null; }
    const c = ac(), o = c.createOscillator(), a = c.createGain(), at = c.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f, at);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, at + d);
    a.gain.setValueAtTime(0.0001, at);
    a.gain.exponentialRampToValueAtTime(g * vol, at + 0.008);
    a.gain.exponentialRampToValueAtTime(0.0001, at + d);
    o.connect(a).connect(c.destination); o.start(at); o.stop(at + d + 0.02);
  }
  function noise(t, d, g = 0.08, hp = 2000) {
    const c = ac(), n = c.sampleRate * d, b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0);
    for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain();
    f.type = 'highpass'; f.frequency.value = hp; a.gain.value = g * vol;
    s.buffer = b; s.connect(f).connect(a).connect(c.destination); s.start(c.currentTime + t);
  }
  const S = {
    hover() { const n = performance.now(); if (n - lastHover < 60) return; lastHover = n; tone(1850, 0, 0.03, 'sine', 0.035); },
    click() { tone(620, 0, 0.06, 'triangle', 0.12, 420); noise(0, 0.02, 0.04, 3000); },
    nav() { tone(380, 0, 0.12, 'sine', 0.08, 760); },
    toggle() { tone(900, 0, 0.05, 'square', 0.04); tone(1350, 0.05, 0.05, 'square', 0.04); },
    done() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.08, 0.35, 'triangle', 0.11)); },
    launch() { tone(110, 0, 0.5, 'sawtooth', 0.06, 440); tone(220, 0.05, 0.55, 'sine', 0.1, 880); noise(0.1, 0.4, 0.05, 1200); tone(1320, 0.45, 0.4, 'triangle', 0.08); },
    err() { tone(300, 0, 0.12, 'square', 0.06); tone(200, 0.12, 0.2, 'square', 0.06); },
    msg() { tone(988, 0, 0.09, 'sine', 0.12); tone(1319, 0.09, 0.16, 'sine', 0.12); },
    boot() { [196, 294, 392, 587].forEach((f, i) => tone(f, i * 0.11, 0.6, 'triangle', 0.07)); tone(1175, 0.5, 0.7, 'sine', 0.05); }
  };
  window.sfx = new Proxy(S, { get: (o, k) => (k === 'set' ? (a, v) => { on = a; if (v != null) vol = v; } : k === 'pack' ? p => { pack = p; } : () => { if (!on) return; if (pack === 'click' && !['click', 'toggle', 'err'].includes(k)) return; try { o[k](); } catch {} }) });
})();
