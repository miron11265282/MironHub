// Маленький Markdown + безопасный HTML для описаний релизов GitHub
(function () {
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  function inline(s) {
    return s
      .replace(/`([^`]+)`/g, (_, c) => '<code>' + c.replace(/</g, '&lt;') + '</code>')
      .replace(/!\[([^\]]*)\]\((https:[^)\s]+)\)/g, '<img alt="$1" src="$2">')
      .replace(/\[([^\]]+)\]\((https:[^)\s]+)\)/g, '<a href="$2">$1</a>')
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
      .replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, '$1<i>$2</i>')
      .replace(/(^|\s)(https:\/\/[^\s<]+)/g, '$1<a href="$2">$2</a>');
  }
  function md(src) {
    const L = String(src || '').replace(/\r/g, '').split('\n');
    const out = []; let list = null, para = [];
    const flushP = () => { if (para.length) { out.push('<p>' + inline(para.join(' ')) + '</p>'); para = []; } };
    const flushL = () => { if (list) { out.push('</' + list + '>'); list = null; } };
    for (let i = 0; i < L.length; i++) {
      const l = L[i], t = l.trim();
      if (!t) { flushP(); flushL(); continue; }
      let m;
      if (/^<\/?[a-z]/i.test(t)) { flushP(); flushL(); out.push(t); continue; }
      if ((m = t.match(/^(#{1,6})\s+(.*)$/))) { flushP(); flushL(); const n = Math.min(6, m[1].length + 1); out.push(`<h${n}>${inline(m[2])}</h${n}>`); continue; }
      if (/^(-{3,}|\*{3,})$/.test(t)) { flushP(); flushL(); out.push('<hr>'); continue; }
      if (t.startsWith('|') && L[i + 1] && /^\|?\s*:?-{2,}/.test(L[i + 1].trim())) {
        flushP(); flushL();
        const row = r => r.trim().replace(/^\||\|$/g, '').split('|').map(c => inline(c.trim()));
        let h = '<table><tr>' + row(t).map(c => '<th>' + c + '</th>').join('') + '</tr>';
        i += 2;
        while (i < L.length && L[i].trim().startsWith('|')) { h += '<tr>' + row(L[i]).map(c => '<td>' + c + '</td>').join('') + '</tr>'; i++; }
        i--; out.push(h + '</table>'); continue;
      }
      if ((m = t.match(/^([-*+]|\d+[.)])\s+(.*)$/))) {
        flushP();
        const want = /\d/.test(m[1]) ? 'ol' : 'ul';
        if (list !== want) { flushL(); out.push('<' + want + '>'); list = want; }
        out.push('<li>' + inline(m[2]) + '</li>'); continue;
      }
      if (/^>\s?/.test(t)) { flushP(); flushL(); out.push('<blockquote>' + inline(t.replace(/^>\s?/, '')) + '</blockquote>'); continue; }
      if (list && /^\s{2,}/.test(l)) { out[out.length - 1] = out[out.length - 1].replace(/<\/li>$/, ' ' + inline(t) + '</li>'); continue; }
      para.push(t);
    }
    flushP(); flushL();
    return out.join('\n');
  }
  const OK = new Set('P H1 H2 H3 H4 H5 H6 IMG A B STRONG I EM BR CODE PRE UL OL LI TABLE THEAD TBODY TR TH TD HR BLOCKQUOTE DETAILS SUMMARY DIV SPAN SUP SUB KBD'.split(' '));
  const DROP = new Set('SCRIPT STYLE IFRAME OBJECT EMBED FORM INPUT BUTTON TEXTAREA SELECT LINK META SVG MATH VIDEO AUDIO'.split(' '));
  function clean(node) {
    for (const el of [...node.children]) {
      if (DROP.has(el.tagName)) { el.remove(); continue; }
      clean(el);
      if (!OK.has(el.tagName)) { el.replaceWith(...el.childNodes); continue; }
      for (const a of [...el.attributes]) {
        const n = a.name.toLowerCase(), v = a.value.trim();
        if (n === 'href' && /^https:\/\//i.test(v)) continue;
        if (n === 'src' && el.tagName === 'IMG' && /^https:\/\//i.test(v)) continue;
        if (n === 'alt' || n === 'open') continue;
        el.removeAttribute(a.name);
      }
      if (el.tagName === 'IMG') { el.loading = 'lazy'; el.onerror = () => el.remove(); }
    }
  }
  window.renderMD = function (src) {
    const doc = new DOMParser().parseFromString('<div>' + md(src) + '</div>', 'text/html');
    const root = doc.body.firstElementChild;
    clean(root);
    // бейджи shields.io в ряд, не на всю ширину
    root.querySelectorAll('img').forEach(i => { if (/shields\.io/.test(i.src)) i.classList.add('badge'); });
    return root;
  };
  window.escHTML = esc;
})();
