/* ==========================================================
   Page · 日程与日历（开庭 / 保全 / 期限）
   ========================================================== */
Pages.calendar = {
  title: '日程与日历',
  sub: '开庭 · 保全 · 举证 · 上诉期限',
  state: { y: new Date().getFullYear(), m: new Date().getMonth() },
  filter: '全部',

  render(){
    const db = Store.db;
    const st = this.state;
    const f = this.filter;
    const upcoming = db.events
      .filter(e => { const n = UI.daysUntil(e.date); return n !== null && n >= -3; })
      .filter(e => f === '全部' || e.type === f)
      .sort((a,b)=> a.date.localeCompare(b.date));
    const risk = db.events.filter(e => { const n = UI.daysUntil(e.date); return n !== null && n >= 0 && n <= 3 && e.type !== '会议'; });

    return `<div class="page">
      <div class="page-head">
        <div>
          <div class="eyebrow">业务模块 · 日程</div>
          <h1>日程与日历</h1>
          <p class="lede">本月共 <b>${db.events.filter(e=>e.date.startsWith(Store.today().slice(0,7))).length}</b> 个事项，3 日内有 <b style="color:#B4573F">${risk.length}</b> 个关键期限需要盯住。</p>
        </div>
        <div class="head-actions">
          <button class="btn ghost" data-act="event.add">＋ 新增事项</button>
        </div>
      </div>

      ${risk.length ? `<div class="card" style="border-color:#F0D9CE;background:linear-gradient(120deg,#FDF5F0,#FDFAF6);margin-bottom:18px">
        <div class="card-h" style="margin-bottom:8px"><h3><span class="dot" style="background:#B4573F;box-shadow:0 0 0 3px #FBEDE8"></span>临近期限提醒</h3></div>
        <div class="row" style="gap:14px;flex-wrap:wrap">
          ${risk.map(e=>`<div class="row" style="gap:8px;font-size:12.5px">
            <span class="tag red">${UI.relDay(e.date)}</span>
            <span>${UI.esc(e.title)}</span>
            <span class="sub">${e.time||''}</span></div>`).join('')}
        </div>
      </div>` : ''}

      <div class="card">
        <div class="card-h"><h3><span class="dot"></span>月历</h3><span class="tail">点击日期查看 / 添加事项</span></div>
        ${buildCalendar(st.y, st.m, true, 'full')}
      </div>

      <div class="card mt18">
        <div class="card-h"><h3><span class="dot"></span>即将到来</h3>
          <span class="tail">${upcoming.length} 项</span></div>
        <div class="filters" style="margin-bottom:12px">
          ${['全部'].concat(EV_TYPES).map(t=>`<div class="fchip ${f===t?'on':''}" data-act="cal.filter" data-v="${t}" style="font-size:11px;padding:3px 9px">${t}</div>`).join('')}
        </div>
        <div class="grid-2" style="gap:0 26px">
        ${upcoming.length ? upcoming.map(e => {
          const n = UI.daysUntil(e.date);
          return `<div class="rem" data-act="event.edit" data-id="${e.id}" style="cursor:pointer">
            <div class="rem-ico" style="background:${EV_COLOR[e.type]}18;color:${EV_COLOR[e.type]}">${EV_ICON[e.type]}</div>
            <div class="grow">
              <div class="rem-t">${UI.esc(e.title)}</div>
              <div class="rem-s">${UI.dateCN(e.date)} ${UI.weekday(e.date)} ${e.time||''} · ${UI.esc(e.place||'')}</div>
            </div>
            <span class="tag ${n<=3?'red':(n<=10?'gold':'grey')}" style="align-self:center">${UI.relDay(e.date)}</span>
            <button class="row-act del" data-act="event.del" data-id="${e.id}" title="删除此事项" style="color:#C79A88;flex:0 0 auto">✕</button>
          </div>`;
        }).join('') : `<div class="empty">该类型下暂无事项</div>`}
        </div>
      </div>
    </div>`;
  }
};

Actions['cal.filter'] = el => { Pages.calendar.filter = el.dataset.v; App.render(); };
Actions['event.add'] = el => openEventForm(null, '', el.dataset.case || '');
Actions['event.del'] = el => {
  const ev = Store.db.events.find(x => x.id === el.dataset.id);
  if (!ev) return;
  UI.confirm('删除日程事项', `确定删除「${UI.esc(ev.title)}」吗？此操作不可撤销。`, '确认删除', true).then(ok => {
    if (!ok) return;
    Store.remove('events', ev.id);
    document.querySelectorAll('.modal-mask').forEach(m => m.remove());
    App.render(); UI.toast('日程事项已删除');
  });
};

function openEventForm(ev, date, caseId){
  const db = Store.db;
  UI.form({
    title: ev ? '编辑事项' : '新增日程事项',
    fields: [
      { key: 'title', label: '事项标题', type: 'text', required: true, full: true, placeholder: '例如：励展案一审第二次开庭' },
      { key: 'type', label: '类型', type: 'select', options: EV_TYPES },
      { key: 'date', label: '日期', type: 'date', required: true },
      { key: 'time', label: '时间', type: 'time' },
      { key: 'caseId', label: '关联案件', type: 'select', options: [{value:'',label:'不关联'}].concat(db.cases.map(c=>({value:c.id,label:c.name.slice(0,26)}))) },
      { key: 'place', label: '地点', type: 'text', full: true },
      { key: 'note', label: '备注 / 需要准备的东西', type: 'textarea', rows: 2, full: true }
    ],
    values: ev || { date: date || Store.today(), type: '开庭', time: '09:30', caseId: caseId || '' }
  }).then(v => {
    if (!v) return;
    if (ev) { Object.assign(ev, v); Store.save(); App.render(); UI.toast('事项已更新'); return; }
    Store.add('events', Object.assign({ id: Store.uid('v') }, v));
    // 同步案件下一期限
    if (v.caseId) {
      const c = Store.caseById(v.caseId);
      if (c && (!c.deadline || v.date < c.deadline)) { c.deadline = v.date; c.nextAction = v.title; }
    }
    Store.save(); App.render(); UI.toast('已加入日历');
  });

  if (ev) {
    // 提供删除入口
    setTimeout(() => {
      const foot = document.querySelector('.modal-f');
      if (!foot || foot.querySelector('[data-del]')) return;
      const b = document.createElement('button');
      b.className = 'btn ghost danger'; b.textContent = '删除'; b.setAttribute('data-del', '1');
      b.style.marginRight = 'auto';
      b.onclick = () => {
        Store.remove('events', ev.id);
        document.querySelector('.modal-mask').remove();
        App.render(); UI.toast('已删除');
      };
      foot.prepend(b);
    }, 30);
  }
}
Actions['event.edit'] = el => {
  const ev = Store.db.events.find(x => x.id === el.dataset.id);
  if (ev) openEventForm(ev);
};
