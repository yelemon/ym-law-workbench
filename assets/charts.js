/* ==========================================================
   Charts · 极简 SVG 图表（无外部依赖）
   ========================================================== */
const Charts = (() => {
  const P = ['#B4914E','#D8BC85','#94A98F','#7C93A6','#C08A6E','#A99B84','#B9A2BF'];
  const esc = s => String(s).replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));

  function line({ labels = [], values = [], height = 190, color = '#B4914E', prefix = '', suffix = '' }){
    const W = 620, H = height, pl = 46, pr = 14, pt = 16, pb = 28;
    const iw = W - pl - pr, ih = H - pt - pb;
    const max = Math.max(...values, 1) * 1.18;
    const min = 0;
    const x = i => values.length === 1 ? pl + iw / 2 : pl + (iw * i) / (values.length - 1);
    const y = v => pt + ih - ((v - min) / (max - min)) * ih;
    let d = '', area = '';
    values.forEach((v, i) => {
      const px = x(i), py = y(v);
      if (i === 0) { d += `M${px},${py}`; area += `M${px},${py}`; }
      else {
        const px0 = x(i-1), py0 = y(values[i-1]);
        const cx = (px0 + px) / 2;
        d += ` C${cx},${py0} ${cx},${py} ${px},${py}`;
        area += ` C${cx},${py0} ${cx},${py} ${px},${py}`;
      }
    });
    area += ` L${x(values.length-1)},${pt+ih} L${x(0)},${pt+ih} Z`;
    const grid = [0, .25, .5, .75, 1].map(t => {
      const gy = pt + ih * t;
      const val = Math.round(max * (1 - t));
      return `<line x1="${pl}" y1="${gy}" x2="${W-pr}" y2="${gy}" stroke="#F1EADC" stroke-width="1" stroke-dasharray="${t===1?'0':'3 4'}"/>
              <text x="${pl-8}" y="${gy+3.5}" text-anchor="end" font-size="9.5" fill="#B3A78F">${val}</text>`;
    }).join('');
    const dots = values.map((v,i) => `<circle cx="${x(i)}" cy="${y(v)}" r="3.2" fill="#fff" stroke="${color}" stroke-width="2"/>`).join('');
    const xl = labels.map((l,i) => `<text x="${x(i)}" y="${H-8}" text-anchor="middle" font-size="10" fill="#A89C86">${esc(l)}</text>`).join('');
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" preserveAspectRatio="xMidYMid meet" style="display:block">
      <defs><linearGradient id="lg-${(Math.random()*1e6)|0}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${color}" stop-opacity=".22"/><stop offset="100%" stop-color="${color}" stop-opacity="0"/>
      </linearGradient></defs>
      ${grid}
      <path d="${area}" fill="${color}" opacity=".10"/>
      <path d="${d}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      ${dots}${xl}
    </svg>`;
  }

  function bars({ labels = [], values = [], height = 180, color = '#B4914E', suffix = '' }){
    const W = 620, H = height, pl = 42, pr = 12, pt = 18, pb = 30;
    const iw = W - pl - pr, ih = H - pt - pb;
    const max = Math.max(...values, 1) * 1.15;
    const bw = Math.min(38, (iw / values.length) * .52);
    const items = values.map((v,i) => {
      const cx = pl + iw * (i + .5) / values.length;
      const h = Math.max(2, (v / max) * ih);
      const y0 = pt + ih - h;
      return `<rect x="${cx-bw/2}" y="${y0}" width="${bw}" height="${h}" rx="5" fill="${color}" opacity="${.35 + .65 * (v/max)}"/>
        <text x="${cx}" y="${y0-6}" text-anchor="middle" font-size="10" fill="#8A7E6B">${v ? (v>=10000? (v/10000).toFixed(1)+'万' : v) : ''}</text>
        <text x="${cx}" y="${H-9}" text-anchor="middle" font-size="10" fill="#A89C86">${esc(labels[i]||'')}</text>`;
    }).join('');
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" preserveAspectRatio="xMidYMid meet" style="display:block">
      <line x1="${pl}" y1="${pt+ih}" x2="${W-pr}" y2="${pt+ih}" stroke="#EDE4D2"/>
      ${items}
    </svg>`;
  }

  function donut({ items = [], size = 168, thickness = 18 }){
    const total = items.reduce((s,x) => s + x.value, 0) || 1;
    const r = size/2 - thickness/2, cx = size/2, cy = size/2;
    const C = 2 * Math.PI * r;
    let off = 0;
    const segs = items.map((it,i) => {
      const frac = it.value / total;
      const dash = `${Math.max(0, frac * C - 2)} ${C}`;
      const el = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${it.color || P[i%P.length]}" stroke-width="${thickness}"
        stroke-dasharray="${dash}" stroke-dashoffset="${-off}" transform="rotate(-90 ${cx} ${cy})" stroke-linecap="butt"/>`;
      off += frac * C;
      return el;
    }).join('');
    return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" style="display:block">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#F4EEE1" stroke-width="${thickness}"/>
      ${segs}
      <text x="${cx}" y="${cy-2}" text-anchor="middle" font-size="20" font-family="Georgia,serif" fill="#2B251D">${total}</text>
      <text x="${cx}" y="${cy+15}" text-anchor="middle" font-size="9.5" fill="#A89C86">合计</text>
    </svg>`;
  }

  function legend(items){
    return `<div style="display:flex;flex-direction:column;gap:8px;font-size:12px;color:var(--ink-2)">
      ${items.map((it,i)=>`<div class="row"><i style="width:8px;height:8px;border-radius:2px;background:${it.color||P[i%P.length]};display:inline-block"></i>
        <span class="grow">${esc(it.label)}</span><b class="num" style="color:var(--ink);font-weight:600">${it.value}</b></div>`).join('')}
    </div>`;
  }

  function hbars(items){
    const total = Math.max(...items.map(i => i.value), 1);
    return items.map(it => `
      <div style="margin-bottom:11px">
        <div class="row" style="font-size:12px;margin-bottom:4px"><span class="grow">${esc(it.label)}</span><b class="num" style="color:var(--ink-2);font-weight:600">${it.value}${it.unit||''}</b></div>
        <div class="bar-line"><i style="width:${Math.max(3, it.value/total*100)}%"></i></div>
      </div>`).join('');
  }

  return { line, bars, donut, legend, hbars, palette: P };
})();
