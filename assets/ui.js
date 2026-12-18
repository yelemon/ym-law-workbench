/* ==========================================================
   UI · 通用交互组件（弹窗 / 表单 / Toast / 格式化）
   ========================================================== */
const UI = (() => {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const root = () => document.getElementById('modal-root');

  /* ---------- Toast ---------- */
  function toast(msg, icon){
    const box = document.getElementById('toast-root');
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `<span>${icon || '✓'}</span><span>${esc(msg)}</span>`;
    box.appendChild(el);
    setTimeout(() => { el.style.transition = 'opacity .3s, transform .3s'; el.style.opacity = 0; el.style.transform = 'translateY(8px)'; }, 2100);
    setTimeout(() => el.remove(), 2500);
  }

  /* ---------- Overlay ---------- */
  function overlay({ title, body, footer, wide }){
    const mask = document.createElement('div');
    mask.className = 'modal-mask';
    mask.innerHTML = `
      <div class="modal ${wide ? 'wide' : ''}" role="dialog">
        <div class="modal-h"><h3>${esc(title || '')}</h3><div class="x" data-close>✕</div></div>
        <div class="modal-b">${body || ''}</div>
        ${footer ? `<div class="modal-f">${footer}</div>` : ''}
      </div>`;
    root().appendChild(mask);
    const close = () => { mask.style.transition = 'opacity .18s'; mask.style.opacity = 0; setTimeout(() => mask.remove(), 180); };
    // 只有在遮罩上按下且在遮罩上松开（真正点击遮罩）才关闭；
    // 从弹窗内容里开始框选文字、松手滑到遮罩上的，不误关。
    let downOnMask = false;
    mask.addEventListener('mousedown', e => { downOnMask = (e.target === mask); });
    mask.addEventListener('click', e => {
      const closeBtn = e.target.closest && e.target.closest('[data-close]');
      if (closeBtn) { close(); return; }               // 右上角 ✕ 始终可关闭
      if (downOnMask && e.target === mask) close();    // 点遮罩关闭
      downOnMask = false;                              // 重置，避免残留状态
    });
    document.addEventListener('keydown', function onKey(e){
      if (e.key === 'Escape') { close(); document.removeEventListener('keydown', onKey); }
    });
    return { el: mask, box: mask.querySelector('.modal'), close };
  }

  /* ---------- Confirm ---------- */
  function confirm(title, msg, okText, danger){
    return new Promise(resolve => {
      const m = overlay({
        title,
        body: `<p style="font-size:13.5px;line-height:1.75;color:var(--ink-2)">${esc(msg)}</p>`,
        footer: `<button class="btn ghost" data-no>取消</button><button class="btn primary ${danger ? 'danger' : ''}" data-yes>${esc(okText || '确认')}</button>`
      });
      m.el.querySelector('[data-no]').onclick = () => { m.close(); resolve(false); };
      m.el.querySelector('[data-yes]').onclick = () => { m.close(); resolve(true); };
    });
  }

  /* ---------- 通用表单 ---------- */
  function fieldHTML(f, value){
    const v = value == null ? (f.value == null ? '' : f.value) : value;
    const cls = f.full ? 'field full' : 'field';
    let input = '';
    if (f.type === 'textarea') {
      input = `<textarea data-k="${f.key}" rows="${f.rows || 3}" placeholder="${esc(f.placeholder || '')}">${esc(v)}</textarea>`;
    } else if (f.type === 'select') {
      input = `<select data-k="${f.key}">${(f.options || []).map(o => {
        const val = typeof o === 'string' ? o : o.value;
        const lab = typeof o === 'string' ? o : o.label;
        return `<option value="${esc(val)}" ${String(val) === String(v) ? 'selected' : ''}>${esc(lab)}</option>`;
      }).join('')}</select>`;
    } else if (f.type === 'number') {
      input = `<input type="number" step="${f.step || 'any'}" data-k="${f.key}" value="${esc(v)}" placeholder="${esc(f.placeholder || '')}">`;
    } else if (f.type === 'date') {
      input = `<input type="date" data-k="${f.key}" value="${esc(v)}">`;
    } else if (f.type === 'time') {
      input = `<input type="time" data-k="${f.key}" value="${esc(v)}">`;
    } else {
      input = `<input type="text" data-k="${f.key}" value="${esc(v)}" placeholder="${esc(f.placeholder || '')}">`;
    }
    return `<div class="${cls}"><label>${esc(f.label)}${f.required ? ' <span style="color:#C08A6E">*</span>' : ''}</label>${input}${f.hint ? `<div class="hint">${esc(f.hint)}</div>` : ''}</div>`;
  }

  function form({ title, fields, values, submitText, wide, cols }){
    return new Promise(resolve => {
      const body = `<div class="form-grid" style="${cols === 1 ? 'grid-template-columns:1fr' : ''}">${fields.map(f => fieldHTML(f, values ? values[f.key] : undefined)).join('')}</div>`;
      const m = overlay({ title, body, wide, footer: `<button class="btn ghost" data-cancel>取消</button><button class="btn primary" data-ok>${esc(submitText || '保存')}</button>` });
      m.el.querySelector('[data-cancel]').onclick = () => { m.close(); resolve(null); };
      m.el.querySelector('[data-ok]').onclick = () => {
        const out = {};
        let ok = true, firstBad = null;
        fields.forEach(f => {
          const el = m.el.querySelector(`[data-k="${f.key}"]`);
          if (!el) return;
          let v = el.value;
          if (f.type === 'number') v = v === '' ? 0 : Number(v);
          out[f.key] = v;
          if (f.required && !String(v).trim()) { ok = false; firstBad = firstBad || el; el.style.borderColor = '#D89B7E'; }
        });
        if (!ok) { firstBad.focus(); toast('请填写必填项', '!'); return; }
        m.close(); resolve(out);
      };
      const first = m.el.querySelector('input,select,textarea');
      if (first) setTimeout(() => first.focus(), 60);
    });
  }

  /* ---------- 格式化 ---------- */
  const pad = n => String(n).padStart(2, '0');
  function money(n){
    n = Number(n) || 0;
    return '¥' + n.toLocaleString('zh-CN');
  }
  function wan(n){
    n = Number(n) || 0;
    const sign = n < 0 ? '−' : '';
    n = Math.abs(n);
    if (n >= 10000) return sign + '¥' + (n / 10000).toFixed(n % 10000 === 0 ? 0 : 1) + ' 万';
    return sign + '¥' + n.toLocaleString('zh-CN');
  }
  function dateCN(iso){
    if (!iso) return '—';
    const [y,m,d] = iso.split('-');
    return `${Number(m)} 月 ${Number(d)} 日`;
  }
  function dateShort(iso){
    if (!iso) return '—';
    const [y,m,d] = iso.split('-');
    return `${m}/${d}`;
  }
  function weekday(iso){
    if (!iso) return '';
    const w = ['周日','周一','周二','周三','周四','周五','周六'][new Date(iso + 'T12:00:00').getDay()];
    return w;
  }
  function fullDate(iso){
    if (!iso) return '—';
    const [y,m,d] = iso.split('-');
    return `${y} 年 ${Number(m)} 月 ${Number(d)} 日 · ${weekday(iso)}`;
  }
  function daysUntil(iso){
    if (!iso) return null;
    const a = new Date(iso + 'T12:00:00'), b = new Date(); b.setHours(12,0,0,0);
    return Math.round((a - b) / 86400000);
  }
  function relDay(iso){
    const n = daysUntil(iso);
    if (n === null) return '';
    if (n === 0) return '今天';
    if (n === 1) return '明天';
    if (n === 2) return '后天';
    if (n === -1) return '昨天';
    if (n > 0) return `${n} 天后`;
    return `${-n} 天前`;
  }
  const initials = name => (name || '叶').slice(0, 1);

  return { esc, toast, overlay, confirm, form, money, wan, dateCN, dateShort, weekday, fullDate, daysUntil, relDay, initials, pad };
})();
