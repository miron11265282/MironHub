// Miron Hub 3.5 — HUD: FPS (если игра передаёт), процессор, память, видеокарта
(() => {
  const h = document.getElementById('h');
  const bar = v => `<i><s class="${v > 85 ? 'h' : v > 65 ? 'w' : ''}" style="width:${Math.max(2, Math.min(100, v || 0))}%"></s></i>`;
  const ms = t => { const s = Math.floor(t / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  window.hub.on('hud', d => {
    const en = d.lang === 'en';
    document.documentElement.style.setProperty('--a', d.alpha);
    let s = `<div class="fps"><span>${d.fps != null ? d.fps + ' FPS' : 'Miron Hub'}</span>${d.rec != null ? `<small class="rec">● REC ${ms(d.rec)}</small>` : `<small>${new Date().toLocaleTimeString(en ? 'en-GB' : 'ru-RU', { hour: '2-digit', minute: '2-digit' })}</small>`}</div>`;
    s += `<b>CPU</b>${bar(d.cpu)}<em>${d.cpu}%</em>`;
    s += `<b>RAM</b>${bar(d.ram)}<em>${d.ramGb} GB</em>`;
    if (d.gpu) s += `<b>GPU</b>${bar(d.gpu.load)}<em>${d.gpu.load}% · ${d.gpu.temp}°</em><b>VRAM</b>${bar(d.gpu.vram)}<em>${d.gpu.vram}%</em>`;
    h.innerHTML = s;
  });
})();
