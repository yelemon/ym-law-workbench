/* ==========================================================
   Page · 周报 / 月报 · 经营复盘
   ========================================================== */
function inRange(date, from, to){
  return date && date >= from && date <= to;
}
function periodData(mode){
  const today = Store.today();
  let from, label;
  if (mode === 'week'){
    from = Store.iso(-6); label = `${from} ~ ${today} · 本周`;
  } else {
    from = today.slice(0,8) + '01'; label = `${today.slice(0,7)} · 本月`;
  }
  const db = Store.db;
  const tasks = db.tasks.filter(t => t.done && inRange(t.date, from, today));
  const progress = [];
  db.cases.forEach(c => (c.progress||[]).forEach(p => { if (inRange(p.date, from, today)) progress.push({ caseName: c.name, ...p }); }));
  const newCases = db.cases.filter(c => inRange(c.filedAt, from, today));
  const receipts = db.receipts.filter(r => inRange(r.date, from, today));
  const income = receipts.reduce((s,r)=>s+(r.paid||0),0);
  const newClients = db.clients.filter(c => inRange(c.since, from, today));
  const content = db.content.filter(c => c.status === '已发布' && inRange(c.date, from, today));
  const services = [];
  db.advisories.forEach(a => a.services.forEach(s => { if (inRange(s.date, from, today)) services.push({ company: a.name, ...s }); }));
  const achievements = db.achievements.filter(a => inRange(a.date, from, today));
  const reviews = db.reviews.filter(r => inRange(r.date, from, today));
  const events = db.events.filter(e => inRange(e.date, from, today) && e.type === '开庭');
  return { from, to: today, label, tasks, progress, newCases, receipts, income, newClients, content, services, achievements, reviews, events };
}

Pages.reports = {
  title: '周报 / 月报',
  sub: '自动汇总的执业报告',
  mode: 'week',

  render(){
    const d = periodData(this.mode);
    const hours = d.services.reduce((s,x)=>s+(x.duration||0),0);

    return `<div class="page">
      <div class="page-head">
        <div>
          <div class="eyebrow">沉淀模块 · 报告</div>
          <h1>周报 / 月报</h1>
          <p class="lede">${d.label}。数据自动汇总，复盘内容自动带入，可一键复制或导出打印。</p>
        </div>
        <div class="head-actions">
          <div class="fchip ${this.mode==='week'?'on':''}" data-act="report.mode" data-v="week">本周</div>
          <div class="fchip ${this.mode==='month'?'on':''}" data-act="report.mode" data-v="month">本月</div>
          <button class="btn ghost" data-act="report.copy">复制文本</button>
          <button class="btn primary" data-act="report.print">🖨 导出</button>
        </div>
      </div>

      <div class="stat-grid" style="margin-bottom:18px">
        <div class="stat gold"><div class="s-l">完成任务</div><div class="s-v">${d.tasks.length}<small>项</small></div><div class="s-x">案件进展 ${d.progress.length} 条</div></div>
        <div class="stat"><div class="s-l">本期收款</div><div class="s-v">${UI.wan(d.income)}</div><div class="s-x">${d.receipts.length} 笔记录</div></div>
        <div class="stat"><div class="s-l">新增案件 / 客户</div><div class="s-v">${d.newCases.length}<small> / </small>${d.newClients.length}</div><div class="s-x">案件 件 · 客户 位</div></div>
        <div class="stat"><div class="s-l">顾问服务</div><div class="s-v">${d.services.length}<small>次</small></div><div class="s-x">${hours.toFixed(1)} 小时</div></div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-h"><h3><span class="dot"></span>一、本期完成事项</h3><span class="tail">${d.tasks.length} 项</span></div>
          ${d.tasks.length ? d.tasks.map(t => `<div class="row" style="padding:6px 0;font-size:12.8px;border-bottom:1px dashed var(--line-2)">
            <span style="color:#5F7F5B">✓</span><span class="grow">${UI.esc(t.title)}</span>
            <span class="sub num">${UI.dateShort(t.date)}</span></div>`).join('') : `<div class="empty">本期暂无完成记录</div>`}
        </div>

        <div class="card">
          <div class="card-h"><h3><span class="dot"></span>二、案件推进</h3><span class="tail">${d.progress.length} 条</span></div>
          ${d.progress.length ? d.progress.slice(0,8).map(p => `<div style="padding:6px 0;border-bottom:1px dashed var(--line-2)">
            <div style="font-size:12.5px;line-height:1.6">${UI.esc(p.text)}</div>
            <div class="sub">${UI.esc(p.caseName)} · ${p.date}</div></div>`).join('')
            : `<div class="empty">本期暂无案件进展记录</div>`}
        </div>
      </div>

      <div class="grid-2 mt18">
        <div class="card">
          <div class="card-h"><h3><span class="dot"></span>三、客户与获客</h3></div>
          <dl class="kv-list">
            <dt>新增客户</dt><dd>${d.newClients.length} 位 ${d.newClients.map(c=>`<span class="pill">${UI.esc(c.name)}</span>`).join(' ')}</dd>
            <dt>新签案件</dt><dd>${d.newCases.length} 件 ${d.newCases.map(c=>`<span class="pill">${UI.esc(c.cause)}</span>`).join(' ')}</dd>
            <dt>内容发布</dt><dd>${d.content.length} 条 ${d.content.map(c=>`<span class="pill">${c.platform}</span>`).join(' ')}</dd>
            <dt>开庭场次</dt><dd>${d.events.length} 场</dd>
          </dl>
        </div>
        <div class="card">
          <div class="card-h"><h3><span class="dot"></span>四、复盘摘要</h3><span class="tail">${d.reviews.length} 篇</span></div>
          ${d.reviews.length ? d.reviews.slice(0,3).map(r => `<div style="padding:8px 0;border-bottom:1px dashed var(--line-2)">
            <div class="sub">${UI.dateCN(r.date)}</div>
            <div style="font-size:12.5px;line-height:1.7">${UI.esc(r.best || r.done || '')}</div>
            ${r.lesson?`<div class="sub" style="margin-top:2px">🧠 ${UI.esc(r.lesson)}</div>`:''}</div>`).join('')
            : `<div class="empty">本期还没有复盘记录</div>`}
        </div>
      </div>

      <div class="card mt18">
        <div class="card-h"><h3><span class="dot"></span>五、下期重点</h3><span class="tail">来自今日核心工作</span></div>
        <div class="grid-3">
          ${Store.db.focus.slice(0,3).map((f,i)=>`<div class="review-q" style="margin:0">
            <div class="q">0${i+1}</div>
            <div style="font-size:13px;line-height:1.6">${UI.esc(f.text)}</div></div>`).join('')}
        </div>
      </div>
    </div>`;
  }
};

Actions['report.mode'] = el => { Pages.reports.mode = el.dataset.v; App.render(); };

function reportText(){
  const mode = Pages.reports.mode;
  const d = periodData(mode);
  const hours = d.services.reduce((s,x)=>s+(x.duration||0),0);
  const lines = [];
  lines.push(`【${mode === 'week' ? '周报' : '月报'}】${d.from} 至 ${d.to}`);
  lines.push('');
  lines.push(`一、完成情况：完成任务 ${d.tasks.length} 项，案件进展 ${d.progress.length} 条，开庭 ${d.events.length} 场。`);
  if (d.progress.length) d.progress.slice(0,5).forEach(p => lines.push(`  · ${UI.esc(p.caseName)}：${p.text}`));
  lines.push(`二、案件与客户：新签案件 ${d.newCases.length} 件，新增客户 ${d.newClients.length} 位${d.newClients.length?'（'+d.newClients.map(c=>c.name).join('、')+'）':''}。`);
  lines.push(`三、收入：本期收款 ${UI.money(d.income)}，共 ${d.receipts.length} 笔。`);
  lines.push(`四、顾问服务：${d.services.length} 次，累计 ${hours.toFixed(1)} 小时。`);
  lines.push(`五、内容输出：发布 ${d.content.length} 条${d.content.length?'（'+d.content.map(c=>c.platform).join('、')+'）':''}。`);
  if (d.reviews.length) {
    lines.push(`六、复盘要点：`);
    d.reviews.slice(0,3).forEach(r => { if (r.lesson) lines.push(`  · ${r.lesson}`); });
  }
  lines.push('');
  lines.push(`下期重点：${Store.db.focus.map(f=>f.text).join('；')}`);
  return lines.join('\n');
}
Actions['report.copy'] = () => {
  const txt = reportText();
  if (navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(txt).then(()=>UI.toast('报告已复制到剪贴板','📋')).catch(()=>fallbackCopy(txt));
  } else fallbackCopy(txt);
};
function fallbackCopy(txt){
  const ta = document.createElement('textarea');
  ta.value = txt; document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); UI.toast('报告已复制','📋'); } catch(e){ UI.toast('复制失败，请手动选择','!'); }
  ta.remove();
}
Actions['report.print'] = () => {
  const d = periodData(Pages.reports.mode);
  const hours = d.services.reduce((s,x)=>s+(x.duration||0),0);
  const layer = document.createElement('div');
  layer.className = 'report-layer on';
  layer.innerHTML = `
    <div class="report-actions">
      <button class="btn ghost" data-c>关闭</button>
      <button class="btn primary" data-p>🖨 打印 / 另存为 PDF</button>
    </div>
    <div class="report-sheet">
      <h1>${Pages.reports.mode === 'week' ? '执业周报' : '执业月报'}</h1>
      <div class="r-sub">${d.from} 至 ${d.to} · 叶萌</div>
      <h2>一、数据概览</h2>
      <div class="r-kv">
        <div><span>完成任务</span><b>${d.tasks.length}</b></div>
        <div><span>案件进展</span><b>${d.progress.length}</b></div>
        <div><span>本期收款</span><b>${UI.wan(d.income)}</b></div>
        <div><span>顾问服务</span><b>${d.services.length} 次</b></div>
      </div>
      <h2>二、完成事项</h2>
      <table><tbody>${d.tasks.map(t=>`<tr><td style="width:20%">${t.date}</td><td>${UI.esc(t.title)}</td></tr>`).join('') || '<tr><td>本期暂无</td></tr>'}</tbody></table>
      <h2>三、案件推进</h2>
      <table><tbody>${d.progress.map(p=>`<tr><td style="width:20%">${p.date}</td><td>${UI.esc(p.caseName)}<br><span style="color:#6B6154">${UI.esc(p.text)}</span></td></tr>`).join('') || '<tr><td>本期暂无</td></tr>'}</tbody></table>
      <h2>四、客户与收入</h2>
      <p style="font-size:12.5px;line-height:1.9">新签案件 ${d.newCases.length} 件；新增客户 ${d.newClients.length} 位；本期收款 ${UI.money(d.income)}，共 ${d.receipts.length} 笔；顾问服务 ${d.services.length} 次、${hours.toFixed(1)} 小时。</p>
      <h2>五、下期重点</h2>
      <p style="font-size:12.5px;line-height:1.9">${Store.db.focus.map((f,i)=>`${i+1}. ${UI.esc(f.text)}`).join('<br>')}</p>
      <div class="r-sign"><div>律师：叶萌</div><div>日期：${Store.today()}</div></div>
    </div>`;
  document.body.appendChild(layer);
  layer.querySelector('[data-c]').onclick = () => layer.remove();
  layer.querySelector('[data-p]').onclick = () => {
    document.body.classList.add('report-print');
    setTimeout(()=>{ window.print(); setTimeout(()=>document.body.classList.remove('report-print'),500); },60);
  };
};

/* ================= 经营复盘 ================= */
Pages.review = {
  title: '经营复盘',
  sub: '多维度定期复盘',
  render(){
    const db = Store.db;
    db.retro = db.retro || {};
    const d = periodData('month');
    const s = Store.stats();
    const margin = s.revenue ? Math.round(s.profit / s.revenue * 100) : 0;
    const conversion = Math.round(db.clients.filter(c=>c.category!=='意向').length / Math.max(1, db.clients.length) * 100);
    const renew = Math.round(db.advisories.filter(a=>UI.daysUntil(a.end)>=0).length / Math.max(1, db.advisories.length) * 100);
    const activeRate = Math.round(db.cases.filter(c=>c.stage!=='已结案').length / Math.max(1, db.cases.length) * 100);

    const dims = [
      { k: '财务', v: '毛利率 ' + margin + '%', score: margin >= 65 ? 'A' : margin >= 50 ? 'B' : 'C', note: '收入 ' + UI.wan(s.revenue) + ' / 支出 ' + UI.wan(s.expense) },
      { k: '客户', v: '转化率 ' + conversion + '%', score: conversion >= 80 ? 'A' : conversion >= 60 ? 'B' : 'C', note: '客户 ' + db.clients.length + ' 位，意向 ' + db.clients.filter(c=>c.category==='意向').length + ' 位' },
      { k: '顾问', v: '续约率 ' + renew + '%', score: renew >= 90 ? 'A' : renew >= 70 ? 'B' : 'C', note: db.advisories.length + ' 家顾问单位，年费 ' + UI.wan(db.advisories.reduce((t,a)=>t+a.fee,0)) },
      { k: '案件', v: '在办率 ' + activeRate + '%', score: activeRate >= 85 ? 'A' : activeRate >= 60 ? 'B' : 'C', note: db.cases.filter(c=>c.stage!=='已结案').length + ' 件在办 / 共 ' + db.cases.length + ' 件' }
    ];
    const scoreColor = { A:'#5F7F5B', B:'#B4914E', C:'#B4573F' };
    const retro = db.retro[Store.today().slice(0,7)] || { good:'', bad:'', next:'' };

    return `<div class="page">
      <div class="page-head">
        <div>
          <div class="eyebrow">沉淀模块 · 复盘</div>
          <h1>经营复盘</h1>
          <p class="lede">${Store.today().slice(0,7)} · 每周知道自己哪里增长。四个维度打分，再写三句话。</p>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:18px">
        <div class="card">
          <div class="card-h"><h3><span class="dot"></span>四维度评分</h3><span class="tail">自动计算</span></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            ${dims.map(x=>`<div class="review-q" style="padding:14px">
              <div class="row"><span class="sub">${x.k}</span><b style="margin-left:auto;color:${scoreColor[x.score]};font-family:var(--num);font-size:18px">${x.score}</b></div>
              <div style="font-size:14px;font-weight:600;margin-top:3px">${x.v}</div>
              <div class="sub" style="font-size:11px;margin-top:2px">${x.note}</div>
            </div>`).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-h"><h3><span class="dot"></span>本期关键数据</h3><span class="tail">${d.from} 起</span></div>
          <dl class="kv-list">
            <dt>完成任务</dt><dd>${d.tasks.length} 项</dd>
            <dt>案件进展</dt><dd>${d.progress.length} 条</dd>
            <dt>本期收款</dt><dd class="num">${UI.money(d.income)}</dd>
            <dt>新增客户</dt><dd>${d.newClients.length} 位</dd>
            <dt>内容发布</dt><dd>${d.content.length} 条</dd>
            <dt>顾问服务</dt><dd>${d.services.length} 次 / ${d.services.reduce((t,x)=>t+x.duration,0).toFixed(1)} h</dd>
            <dt>复盘篇数</dt><dd>${d.reviews.length} 篇</dd>
          </dl>
        </div>
      </div>

      <div class="card">
        <div class="card-h"><h3><span class="dot"></span>本期复盘结论</h3><span class="tail">写完会自动保存在本月</span></div>
        <div class="review-box" style="grid-template-columns:1fr 1fr">
          <div class="review-q"><div class="q">✅ 做得好的（可复制的动作）</div>
            <textarea id="rt-good" placeholder="例如：把商会讲座做成固定栏目，单场带来 3 个咨询">${UI.esc(retro.good)}</textarea></div>
          <div class="review-q"><div class="q">⚠️ 要改的（漏点 / 低效环节）</div>
            <textarea id="rt-bad" placeholder="例如：顾问单位续约总是拖到最后一周">${UI.esc(retro.bad)}</textarea></div>
        </div>
        <div class="review-q" style="margin-top:12px"><div class="q">🎯 下个月只做一件事</div>
          <textarea id="rt-next" placeholder="只写一件，写完就去做">${UI.esc(retro.next)}</textarea></div>
        <div class="divider"></div>
        <div class="row" style="margin-bottom:10px"><span class="sub">自动汇入 · 近期复盘要点</span>
          <span class="tail" style="margin-left:auto"></span></div>
        ${db.reviews.slice(0,4).map(r => `<div class="rem">
          <div class="rem-ico">🧠</div>
          <div class="grow"><div class="rem-t">${UI.esc(r.lesson || r.best || '')}</div>
            <div class="rem-s">${UI.dateCN(r.date)} 复盘 · ${UI.esc((r.done||'').slice(0,26))}</div></div>
        </div>`).join('') || '<div class="sub">还没有复盘记录</div>'}
        <div class="row" style="justify-content:flex-end;margin-top:14px">
          <button class="btn primary" data-act="retro.save">保存复盘</button>
        </div>
      </div>
    </div>`;
  }
};
Actions['retro.save'] = () => {
  const db = Store.db;
  db.retro = db.retro || {};
  const key = Store.today().slice(0,7);
  db.retro[key] = {
    good: document.getElementById('rt-good').value.trim(),
    bad: document.getElementById('rt-bad').value.trim(),
    next: document.getElementById('rt-next').value.trim()
  };
  Store.save();
  if (db.retro[key].next) Store.add('achievements', { date: Store.today(), title: '经营复盘：' + db.retro[key].next.slice(0,30), detail: '下月唯一重点', type: '复盘成果' });
  UI.toast('复盘已保存', '🔍');
};
