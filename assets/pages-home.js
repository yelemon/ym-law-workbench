/* ==========================================================
   Page · 首页 今日工作驾驶舱
   ========================================================== */
const Pages = window.Pages || (window.Pages = {});
const Actions = window.Actions || (window.Actions = {});

/* ---------- 公共：日历构建 ---------- */
function ymdOf(d){
  const p = n => String(n).padStart(2,'0');
  return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`;
}
const EV_TYPES = ['开庭','保全','举证','上诉','会议','其他'];
const EV_COLOR = { '开庭':'#B4573F', '保全':'#54748A', '举证':'#B4914E', '上诉':'#7E6A8E', '会议':'#5F7F5B', '其他':'#9E9281' };
const EV_ICON = { '开庭':'⚖️', '保全':'🔒', '举证':'📎', '上诉':'📤', '会议':'👥', '其他':'•' };

function buildCalendar(y, m, full, key){
  const todayStr = Store.today();
  const startDow = (new Date(y, m, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const total = Math.ceil((startDow + daysInMonth) / 7) * 7;
  const start = new Date(y, m, 1 - startDow);
  const rows = [];
  for (let i = 0; i < total; i++){
    const d = new Date(start); d.setDate(start.getDate() + i);
    const ds = ymdOf(d);
    const out = d.getMonth() !== m;
    const evs = Store.eventsByDate(ds);
    const n = UI.daysUntil(ds);
    const risk = evs.some(e => e.type !== '会议' && n !== null && n >= 0 && n <= 3);
    const shown = full ? evs.slice(0, 3) : evs.slice(0, 2);
    rows.push(`<div class="cal-day ${out?'out':''} ${ds===todayStr?'today':''} ${risk?'risk':''}" data-act="cal.day" data-date="${ds}">
      <div class="row" style="justify-content:space-between"><span class="cal-num">${d.getDate()}</span>${evs.length>2?`<span class="cal-num" style="font-size:9px;color:#C0B49E">${evs.length}</span>`:''}</div>
      ${shown.map(e => `<span class="cal-ev ev-${e.type}" title="${UI.esc(e.title)}">${full ? e.type + (e.time ? ' ' + e.time : '') : e.type}</span>`).join('')}
      ${!full && evs.length > 2 ? `<span class="cal-ev" style="background:transparent;color:#BFB29A">+${evs.length-2}</span>` : ''}
    </div>`);
  }
  const monthLabel = `${y} 年 ${m+1} 月`;
  return `<div class="cal-wrap ${full?'cal-full':''}">
    <div class="cal-head">
      <div class="cal-month">${monthLabel}</div>
      <div class="sub" style="margin-left:8px">${Store.db.events.filter(e=>e.date.startsWith(`${y}-${String(m+1).padStart(2,'0')}`)).length} 个事项</div>
      <div class="cal-nav">
        <button data-act="cal.prev" data-cal="${key}">‹</button>
        <button data-act="cal.today" data-cal="${key}">今</button>
        <button data-act="cal.next" data-cal="${key}">›</button>
      </div>
    </div>
    <div class="cal-grid">
      ${['一','二','三','四','五','六','日'].map(d=>`<div class="cal-dow">${d}</div>`).join('')}
      ${rows.join('')}
    </div>
    <div class="cal-legend">
      ${EV_TYPES.map(t=>`<span><i style="background:${EV_COLOR[t]}"></i>${t}</span>`).join('')}
      <span style="margin-left:auto;color:#B4573F">浅红底 = 3 日内期限</span>
    </div>
  </div>`;
}

/* ---------- 公共：提醒生成 ---------- */
function buildReminders(){
  const db = Store.db, out = [], today = Store.today();
  db.events.forEach(e => {
    const n = UI.daysUntil(e.date);
    if (n === null || n < 0 || n > 3) return;
    const late = n === 0 && e.type !== '会议';
    out.push({
      rank: e.type === '会议' ? 40 : (n * 10),
      cls: n === 0 ? 'red' : (e.type === '保全' ? 'blue' : ''),
      icon: EV_ICON[e.type] || '📌',
      t: `${e.title}`,
      s: `${UI.relDay(e.date)} ${e.time || ''} · ${e.place || ''}`,
      act: 'cal.day', date: e.date
    });
  });
  db.tasks.filter(t => !t.done && t.date < today).forEach(t => {
    out.push({ rank: -5, cls: 'red', icon: '⚠️', t: `逾期任务：${t.title}`, s: `${UI.relDay(t.date)}应完成 · 优先级${t.priority === 'high' ? '高' : t.priority === 'mid' ? '中' : '低'}`, act: 'go.home' });
  });
  db.receipts.filter(r => (r.amount - r.paid) > 0 && UI.daysUntil(r.date) < -20).forEach(r => {
    const c = Store.clientById(r.clientId);
    out.push({ rank: 55, cls: '', icon: '💰', t: `${c ? c.name : '客户'} 尾款未收 ${UI.money(r.amount - r.paid)}`, s: `${r.kind} · 签约于 ${UI.relDay(r.date)}`, act: 'go.receipts' });
  });
  db.clients.filter(c => c.category === '意向').forEach(c => {
    const last = c.followUps && c.followUps.length ? c.followUps[0].date : c.since;
    const n = UI.daysUntil(last);
    if (n !== null && n <= -3) out.push({ rank: 60, cls: 'green', icon: '🤝', t: `意向客户 ${c.name} 需跟进`, s: `上次沟通 ${UI.relDay(last)} · 来源 ${c.source}`, act: 'client.open', id: c.id });
  });
  db.advisories.forEach(a => {
    const n = UI.daysUntil(a.end);
    if (n !== null && n >= 0 && n <= 60) out.push({ rank: 30, cls: 'blue', icon: '🏢', t: `${a.name} 顾问合同 ${UI.relDay(a.end)}到期`, s: `剩余 ${n} 天 · 年费 ${UI.money(a.fee)}`, act: 'advisory.open', id: a.id });
  });
  const hours = db.advisories.reduce((s,a)=>s+a.services.filter(x=>x.date.startsWith(today.slice(0,7))).reduce((t,x)=>t+x.duration,0),0);
  if (hours > 0) out.push({ rank: 90, cls: '', icon: '⏱', t: `本月顾问服务累计 ${hours.toFixed(1)} 小时`, s: '可在顾问单位页一键导出年度报告', act: 'go.advisory' });

  out.forEach(r => { r.key = r.act + '|' + (r.id || '') + '|' + r.date + '|' + r.t; });
  const dismissed = Store.db.dismissedReminders || [];
  return out.sort((a,b) => a.rank - b.rank).filter(r => dismissed.indexOf(r.key) < 0).slice(0, 6);
}

/* ---------- 首页 ---------- */
Pages.home = {
  title: '今日驾驶舱',
  sub: '每天知道做什么，随时知道每个案子走到哪一步',
  state: { y: new Date().getFullYear(), m: new Date().getMonth() },

  render(){
    const db = Store.db, s = Store.stats(), today = Store.today();
    const hour = new Date().getHours();
    const greet = hour < 6 ? '凌晨好' : hour < 11 ? '早上好' : hour < 14 ? '中午好' : hour < 18 ? '下午好' : '晚上好';
    const tasks = db.tasks.filter(t => t.date === today).sort((a,b)=> (a.time||'').localeCompare(b.time||''));
    const doneCount = tasks.filter(t => t.done).length;
    const reminders = buildReminders();
    const ach = db.achievements.filter(a => a.date === today);
    const nextEvent = db.events.filter(e => UI.daysUntil(e.date) >= 0).sort((a,b)=>a.date.localeCompare(b.date))[0];
    const reviewed = db.reviews.some(r => r.date === today);

    return `<div class="page">
      <div class="page-head">
        <div>
          <div class="eyebrow">${UI.fullDate(today)}</div>
          <h1>${greet}，叶萌</h1>
          <p class="lede">${nextEvent ? `下一件事：<b>${UI.esc(nextEvent.title)}</b>，${UI.relDay(nextEvent.date)} ${nextEvent.time} · ${UI.esc(nextEvent.place||'')}。` : '今天没有硬性排期，适合推进沉淀与获客。'}
            今日待办 <b>${doneCount}/${tasks.length}</b>，核心工作完成 <b>${s.focusDone}/3</b>。</p>
        </div>
        <div class="head-actions">
          <button class="btn ghost" data-act="home.focus.add">＋ 核心工作</button>
          <button class="btn primary" data-act="home.task.add">＋ 新建待办</button>
        </div>
      </div>

      <div class="card-h" style="margin-bottom:12px">
        <h3><span class="dot"></span>⭐ 今日三项核心工作</h3>
        <span class="tail">先做这三件，其余都可以往后排</span>
      </div>
      <div class="focus-grid">
        ${db.focus.slice(0,3).map((f,i)=>`
          <div class="focus-card ${i===0?'lead':''} ${f.done?'done':''}" data-act="home.focus.edit" data-id="${f.id}">
            <div class="row">
              <span class="fc-no">0${i+1}</span>
              ${f.tag ? `<span class="tag" style="margin-left:2px">${UI.esc(f.tag)}</span>` : ''}
              <div class="tick ${f.done?'on':''}" style="margin-left:auto" data-act="home.focus.toggle" data-id="${f.id}">✓</div>
              <button class="row-act del" data-act="home.focus.del" data-id="${f.id}" title="删除核心工作" style="color:#C79A88;flex:0 0 auto">✕</button>
            </div>
            <div class="fc-text">${UI.esc(f.text)}</div>
            <div class="fc-foot">${f.note ? '📌 ' + UI.esc(f.note) : '点击补充备注 / 修改'}</div>
            <div class="watermark">0${i+1}</div>
          </div>`).join('')}
        ${db.focus.length === 0 ? `<div class="focus-card focus-empty" data-act="home.focus.add" style="grid-column:1/-1">＋ 添加今天最重要的三件事</div>` : ''}
        ${db.focus.length > 0 && db.focus.length < 3 ? Array.from({length: 3 - db.focus.length}).map((_,i)=>`<div class="focus-card focus-empty" data-act="home.focus.add">＋ 补充第 ${db.focus.length + i + 1} 项</div>`).join('') : ''}
      </div>

      <div class="home-grid">
        <div class="stack">
          <div class="card">
            <div class="card-h">
              <h3><span class="dot"></span>今日任务与待办</h3>
              <span class="tail">${doneCount}/${tasks.length} 完成 · 点击任意事项可修改</span>
            </div>
            ${tasks.length ? tasks.map(t => `
              <div class="task-row ${t.done?'done':''}" data-act="home.task.edit" data-id="${t.id}">
                <div class="prio ${t.priority}"></div>
                <span class="task-time">${t.time || '—'}</span>
                <div class="tick ${t.done?'on':''}" data-act="home.task.toggle" data-id="${t.id}">✓</div>
                <div class="task-main">
                  <div class="task-title">${UI.esc(t.title)}</div>
                  <div class="task-meta">
                    ${t.linkName ? `<span class="tag line">${UI.esc(t.linkName)}</span>` : ''}
                    ${t.note ? `<span>📝 ${UI.esc(t.note)}</span>` : ''}
                    ${t.priority === 'high' ? '<span class="tag red">重要</span>' : ''}
                  </div>
                </div>
                <button class="row-act del" data-act="home.task.del" data-id="${t.id}" title="删除待办" style="color:#C79A88;flex:0 0 auto">✕</button>
              </div>`).join('') : `<div class="empty"><div class="e-ico">☕</div>今天还没有安排待办</div>`}
            <button class="btn quiet sm mt8" data-act="home.task.add">＋ 添加待办</button>
          </div>

          <div class="card">
            <div class="card-h">
              <h3><span class="dot"></span>开庭 · 保全日历</h3>
              <span class="tail">点击日期查看 / 添加事项</span>
            </div>
            ${buildCalendar(this.state.y, this.state.m, false, 'home')}
          </div>
        </div>

        <div class="stack">
          <div class="card">
            <div class="card-h"><h3><span class="dot"></span>今日提醒</h3><span class="tail">自动生成</span></div>
            ${reminders.length ? reminders.map(r => `
              <div class="rem" data-act="${r.act}" ${r.id?`data-id="${r.id}"`:''} ${r.date?`data-date="${r.date}"`:''} style="cursor:pointer">
                <div class="rem-ico ${r.cls}">${r.icon}</div>
                <div class="grow"><div class="rem-t">${UI.esc(r.t)}</div><div class="rem-s">${UI.esc(r.s)}</div></div>
                <button class="row-act del" data-act="home.remind.dismiss" data-key="${UI.esc(r.key)}" title="忽略此提醒（可在设置恢复）" style="color:#C79A88;flex:0 0 auto">✕</button>
              </div>`).join('') : `<div class="empty">暂无提醒，安心办案</div>`}
          </div>

          <div class="card">
            <div class="card-h"><h3><span class="dot"></span>今日工作成果</h3>
              <span class="tail">${ach.length} 项</span></div>
            ${ach.length ? ach.map(a => `
              <div class="rem">
                <div class="rem-ico green">✓</div>
                <div class="grow"><div class="rem-t">${UI.esc(a.title)}</div><div class="rem-s">${UI.esc(a.detail||'')}</div></div>
                <button class="row-act del" data-act="home.ach.del" data-id="${a.id}" title="删除此成果" style="color:#C79A88;flex:0 0 auto">✕</button>
              </div>`).join('') : `
              <div class="rem"><div class="rem-ico">✓</div><div class="grow">
                <div class="rem-t">完成任务 ${doneCount} 项</div><div class="rem-s">核心工作 ${s.focusDone}/3 已完成</div></div></div>
              <div class="rem"><div class="rem-ico blue">⚖️</div><div class="grow">
                <div class="rem-t">在办案件 ${s.openCases} 件，本月已收 ${UI.money(s.monthRevenue)}</div>
                <div class="rem-s">完成复盘后可自动沉淀到工作成果</div></div></div>`}
            <div class="divider"></div>
            <div class="row" style="font-size:12px;color:var(--ink-3);justify-content:space-between">
              <span>今日完成率</span>
              <b class="num" style="color:var(--gold-deep);font-size:14px">${tasks.length ? Math.round(doneCount/tasks.length*100) : 0}%</b>
            </div>
            <div class="progress mt8"><i style="width:${tasks.length ? doneCount/tasks.length*100 : 0}%"></i></div>
          </div>

          <div class="card">
            <div class="card-h"><h3><span class="dot"></span>今日复盘</h3>
              <span class="tail">${reviewed ? '今日已复盘 ✓' : '3 分钟写完'}</span></div>
            ${reviewed ? `
              <div style="font-size:12.5px;line-height:1.8;color:var(--ink-2)">
                ${db.reviews.filter(r=>r.date===today).map(r=>`
                  <p><b style="color:var(--gold-deep)">最大成果</b>：${UI.esc(r.best||'—')}</p>
                  <p class="mt8"><b style="color:var(--gold-deep)">经验沉淀</b>：${UI.esc(r.lesson||'—')}</p>`).join('')}
              </div>
              <button class="btn ghost sm mt14" data-act="home.review.open">查看 / 重新填写</button>
            ` : `
              <p class="sub" style="margin-bottom:10px">三句话就够：做完了什么、最大的成果、明天最重要的三件事。</p>
              <button class="btn primary block" data-act="home.review.open">✅ 完成今日复盘</button>
            `}
          </div>
        </div>
      </div>
    </div>`;
  },

  mount(){}
};

/* ---------- 首页动作 ---------- */
Actions['cal.prev'] = el => {
  const k = el.dataset.cal;
  if (k === 'home') { const st = Pages.home.state; st.m--; if (st.m < 0) { st.m = 11; st.y--; } App.render(); }
  else if (Pages.calendar) { const st = Pages.calendar.state; st.m--; if (st.m < 0) { st.m = 11; st.y--; } App.render(); }
};
Actions['cal.next'] = el => {
  const k = el.dataset.cal;
  if (k === 'home') { const st = Pages.home.state; st.m++; if (st.m > 11) { st.m = 0; st.y++; } App.render(); }
  else if (Pages.calendar) { const st = Pages.calendar.state; st.m++; if (st.m > 11) { st.m = 0; st.y++; } App.render(); }
};
Actions['cal.today'] = el => {
  const k = el.dataset.cal;
  const now = new Date();
  if (k === 'home') Pages.home.state = { y: now.getFullYear(), m: now.getMonth() };
  else if (Pages.calendar) Pages.calendar.state = { y: now.getFullYear(), m: now.getMonth() };
  App.render();
};

Actions['cal.day'] = el => {
  const date = el.dataset.date;
  const evs = Store.eventsByDate(date);
  const tasks = Store.db.tasks.filter(t => t.date === date);
  const body = `
    <div class="sub" style="margin-bottom:12px">${UI.fullDate(date)}</div>
    ${evs.length ? evs.map(e => `
      <div class="rem" data-act="event.edit" data-id="${e.id}" style="cursor:pointer">
        <div class="rem-ico" style="background:${EV_COLOR[e.type]}18;color:${EV_COLOR[e.type]}">${EV_ICON[e.type]}</div>
        <div class="grow"><div class="rem-t">${UI.esc(e.title)}</div>
          <div class="rem-s">${e.type} · ${e.time||''} · ${UI.esc(e.place||'')}</div></div>
        <button class="row-act del" data-act="event.del" data-id="${e.id}" title="删除此事项" style="color:#C79A88;flex:0 0 auto">✕</button>
      </div>`).join('') : '<div class="empty" style="padding:18px">当日无开庭 / 保全 / 期限事项</div>'}
    ${tasks.length ? `<div class="divider"></div><div class="sub" style="margin-bottom:8px">当日待办</div>
      ${tasks.map(t=>`<div class="row" style="font-size:12.5px;padding:5px 0"><span class="tick ${t.done?'on':''}" data-act="home.task.toggle" data-id="${t.id}">✓</span><span class="${t.done?'muted':''}" style="${t.done?'text-decoration:line-through':''}">${UI.esc(t.title)}</span></div>`).join('')}` : ''}
  `;
  const m = UI.overlay({
    title: '☑︎ 日程详情',
    body,
    footer: `<button class="btn ghost" data-addtask>＋ 添加待办</button><button class="btn primary" data-addevent>＋ 添加开庭 / 期限</button>`
  });
  m.el.querySelector('[data-addevent]').onclick = () => { m.close(); openEventForm(null, date); };
  m.el.querySelector('[data-addtask]').onclick = () => { m.close(); openTaskForm(null, date); };
};

/* ---------- 核心工作 ---------- */
Actions['home.focus.toggle'] = el => {
  const f = Store.db.focus.find(x => x.id === el.dataset.id);
  if (f) { f.done = !f.done; Store.save(); App.render(); if (f.done) UI.toast('核心工作完成，记一笔', '✓'); }
};
Actions['home.focus.edit'] = el => {
  const f = Store.db.focus.find(x => x.id === el.dataset.id);
  if (!f) return;
  openFocusForm(f);
};
Actions['home.focus.add'] = () => openFocusForm(null);
Actions['home.focus.del'] = el => {
  const f = Store.db.focus.find(x => x.id === el.dataset.id);
  if (!f) return;
  UI.confirm('删除核心工作', `确定删除核心工作「${UI.esc(f.text)}」吗？此操作不可撤销。`, '确认删除', true).then(ok => {
    if (!ok) return;
    Store.remove('focus', f.id);
    App.render(); UI.toast('核心工作已删除');
  });
};

Actions['home.remind.dismiss'] = el => {
  if (!Store.db.dismissedReminders) Store.db.dismissedReminders = [];
  const key = el.dataset.key;
  if (key && Store.db.dismissedReminders.indexOf(key) < 0) Store.db.dismissedReminders.push(key);
  Store.save(); App.render(); UI.toast('已忽略这条提醒，可在设置中心恢复');
};
Actions['home.ach.del'] = el => {
  const a = Store.db.achievements.find(x => x.id === el.dataset.id);
  if (!a) return;
  UI.confirm('删除工作成果', `确定删除成果「${UI.esc(a.title)}」吗？此操作不可撤销。`, '确认删除', true).then(ok => {
    if (!ok) return;
    Store.remove('achievements', a.id);
    App.render(); UI.toast('成果已删除');
  });
};

function openFocusForm(f){
  UI.form({
    title: f ? '编辑核心工作' : '添加核心工作',
    cols: 1,
    fields: [
      { key: 'text', label: '要做的事', type: 'textarea', rows: 2, required: true, placeholder: '具体、可执行，例如：定稿励展案代理意见' },
      { key: 'tag', label: '标签', type: 'text', placeholder: '开庭 / 顾问 / 沉淀' },
      { key: 'note', label: '备注', type: 'text', placeholder: '时间、地点、注意事项' }
    ],
    values: f || {}
  }).then(v => {
    if (!v) return;
    if (f) { Object.assign(f, v); Store.save(); }
    else {
      if (Store.db.focus.length >= 3) { UI.toast('核心工作建议只保留 3 项', '!'); return; }
      Store.db.focus.push(Object.assign({ id: Store.uid('f'), done: false }, v)); Store.save();
    }
    App.render(); UI.toast('已保存');
  });
}

/* ---------- 待办 ---------- */
function openTaskForm(t, date){
  const db = Store.db;
  const links = [{ value: '', label: '不关联' }]
    .concat(db.cases.map(c => ({ value: 'case::' + c.id, label: '案件 · ' + c.name })))
    .concat(db.advisories.map(a => ({ value: 'advisory::' + a.id, label: '顾问 · ' + a.name })))
    .concat(db.clients.map(c => ({ value: 'client::' + c.id, label: '客户 · ' + c.name })));
  const cur = t && t.linkId ? `${t.linkType}::${t.linkId}` : '';
  UI.form({
    title: t ? '编辑待办' : '新增待办',
    fields: [
      { key: 'title', label: '事项', type: 'text', required: true, full: true, placeholder: '例如：核对励展案证据目录' },
      { key: 'date', label: '日期', type: 'date', required: true },
      { key: 'time', label: '时间', type: 'time' },
      { key: 'priority', label: '优先级', type: 'select', options: [{value:'high',label:'高'},{value:'mid',label:'中'},{value:'low',label:'低'}] },
      { key: 'linkKey', label: '关联案件 / 客户 / 顾问', type: 'select', options: links },
      { key: 'note', label: '备注', type: 'textarea', rows: 2, full: true }
    ],
    values: Object.assign({ date: date || Store.today(), time: '09:00', priority: 'mid' }, t || {}, { linkKey: cur })
  }).then(v => {
    if (!v) return;
    const [linkType, linkId] = (v.linkKey || '').split('::');
    let linkName = '';
    if (linkType === 'case') linkName = (Store.caseById(linkId)||{}).name || '';
    if (linkType === 'advisory') linkName = (Store.advisoryById(linkId)||{}).name || '';
    if (linkType === 'client') linkName = (Store.clientById(linkId)||{}).name || '';
    const payload = { title: v.title, date: v.date, time: v.time, priority: v.priority, note: v.note, linkType: linkType || '', linkId: linkId || '', linkName };
    if (t) { Object.assign(t, payload); Store.save(); }
    else Store.add('tasks', Object.assign({ done: false }, payload));
    App.render(); UI.toast(t ? '待办已更新' : '待办已添加');
  });
}
Actions['home.task.add'] = () => openTaskForm(null);
Actions['home.task.edit'] = el => {
  const t = Store.db.tasks.find(x => x.id === el.dataset.id);
  if (t) openTaskForm(t);
};
Actions['home.task.toggle'] = el => {
  const t = Store.db.tasks.find(x => x.id === el.dataset.id);
  if (!t) return;
  t.done = !t.done; Store.save();
  if (t.done) {
    Store.add('achievements', { date: Store.today(), title: '完成：' + t.title, detail: t.linkName || '今日待办', type: '任务' });
    UI.toast('完成一件事，已记入成果', '✓');
  }
  App.render();
};
Actions['home.task.del'] = el => {
  const t = Store.db.tasks.find(x => x.id === el.dataset.id);
  if (!t) return;
  UI.confirm('删除待办', `确定删除待办「${UI.esc(t.title)}」吗？此操作不可撤销。`, '确认删除', true).then(ok => {
    if (!ok) return;
    Store.remove('tasks', t.id);
    App.render(); UI.toast('待办已删除');
  });
};

/* ---------- 复盘 ---------- */
Actions['home.review.open'] = () => {
  const today = Store.today();
  const exist = Store.db.reviews.find(r => r.date === today);
  const body = `
    <div class="review-box" style="grid-template-columns:1fr">
      <div class="review-q"><div class="q">✅ 今天完成了什么</div>
        <textarea id="rv-done" placeholder="列出 2–3 件实际推进的事">${UI.esc(exist ? exist.done : '')}</textarea></div>
      <div class="review-q"><div class="q">🏆 最大的成果</div>
        <textarea id="rv-best" placeholder="哪一个结果最值钱 / 最让客户满意">${UI.esc(exist ? exist.best : '')}</textarea></div>
      <div class="review-q"><div class="q">🧠 值得沉淀的经验 / 话术 / 方法</div>
        <textarea id="rv-lesson" placeholder="写下来才叫资产">${UI.esc(exist ? exist.lesson : '')}</textarea></div>
    </div>
    <div style="margin-top:14px">
      <div class="q" style="font-size:12px;color:var(--gold-deep);font-weight:600;margin-bottom:8px">📌 明天最重要的三件事</div>
      <div class="tomorrow-list">
        ${[0,1,2].map(i => `<div class="ti"><b>0${i+1}</b><input id="rv-t${i}" placeholder="明天最重要的事" value="${UI.esc(exist && exist.tomorrow ? (exist.tomorrow[i]||'') : '')}"></div>`).join('')}
      </div>
    </div>
    <p class="sub" style="margin-top:14px">完成后将自动沉淀到「工作成果」「周报 / 月报」「经营复盘」。</p>
  `;
  const m = UI.overlay({
    title: '今日复盘 · ' + UI.dateCN(today),
    body, wide: true,
    footer: `<button class="btn ghost" data-cancel>稍后再说</button><button class="btn primary" data-save>✅ 完成今日复盘</button>`
  });
  m.el.querySelector('[data-cancel]').onclick = () => m.close();
  m.el.querySelector('[data-save]').onclick = () => {
    const done = m.el.querySelector('#rv-done').value.trim();
    const best = m.el.querySelector('#rv-best').value.trim();
    const lesson = m.el.querySelector('#rv-lesson').value.trim();
    const tomorrow = [0,1,2].map(i => m.el.querySelector('#rv-t' + i).value.trim()).filter(Boolean);
    if (!done && !best) { UI.toast('至少写一句今天完成了什么', '!'); return; }
    const rec = { date: today, done, best, lesson, tomorrow };
    if (exist) Object.assign(exist, rec); else Store.add('reviews', Object.assign({ id: Store.uid('rv') }, rec));
    // 沉淀
    if (best) Store.add('achievements', { date: today, title: best.slice(0, 40), detail: done.slice(0, 80), type: '复盘成果' });
    if (lesson) Store.add('experience', { type: '办案经验', title: lesson.slice(0, 30), content: lesson, tags: '复盘', date: today });
    // 明日三件事 → 明日核心工作
    if (tomorrow.length) {
      Store.db.focus = tomorrow.slice(0,3).map((txt, i) => ({ id: Store.uid('f'), text: txt, done: false, tag: '明日重点', note: '' }));
    }
    Store.save(); m.close(); App.render();
    UI.toast('复盘已沉淀：工作成果 + 经验素材库 + 周报', '✓');
  };
};

Actions['go.home'] = () => { if (location.hash !== '#/home') location.hash = '#/home'; else App.render(); };
Actions['go.receipts'] = () => { location.hash = '#/receipts'; };
Actions['go.advisory'] = () => { location.hash = '#/advisory'; };
