/* ==========================================================
   App · 导航 / 路由 / 全局动作
   ========================================================== */
const NAV = [
  { group: '每日', items: [ { id: 'home', icon: '🏠', label: '今日驾驶舱' } ] },
  { group: '业务经营', items: [
    { id: 'cases', icon: '⚖️', label: '案件管理' },
    { id: 'clients', icon: '👥', label: '客户管理' },
    { id: 'advisory', icon: '🏢', label: '顾问单位' },
    { id: 'receipts', icon: '💰', label: '收款管理' },
    { id: 'finance', icon: '📊', label: '财务统计' },
    { id: 'analytics', icon: '📈', label: '数据分析' },
    { id: 'calendar', icon: '📅', label: '日程与日历' }
  ]},
  { group: '增长', items: [
    { id: 'content', icon: '✍️', label: '内容运营' },
    { id: 'private', icon: '💬', label: '私域经营' },
    { id: 'projects', icon: '📁', label: '项目管理' }
  ]},
  { group: '沉淀', items: [
    { id: 'knowledge', icon: '📚', label: '法律知识库' },
    { id: 'experience', icon: '🧠', label: '经验素材库' },
    { id: 'achievements', icon: '🏆', label: '工作成果' },
    { id: 'reports', icon: '📋', label: '周报 / 月报' },
    { id: 'review', icon: '🔍', label: '经营复盘' }
  ]},
  { group: '系统', items: [ { id: 'settings', icon: '⚙️', label: '设置中心' } ] }
];

const ROUTE_PAGE = {
  home: 'home', cases: 'cases', clients: 'clients', advisory: 'advisory',
  receipts: 'receipts', finance: 'finance', analytics: 'analytics', calendar: 'calendar',
  content: 'content', private: 'private', projects: 'projects',
  knowledge: 'knowledge', experience: 'experience', achievements: 'achievements',
  reports: 'reports', review: 'review', settings: 'settings'
};
const DETAIL_PAGE = { cases: 'caseDetail', clients: 'clientDetail', advisory: 'advisoryDetail' };
const DETAIL_TITLE = { cases: '案件详情', clients: '客户详情', advisory: '顾问单位详情' };

const App = {
  lastHash: '',

  navLabel(id){
    for (const g of NAV) for (const it of g.items) if (it.id === id) return it.label;
    return '今日驾驶舱';
  },

  renderSidebar(){
    const s = Store.stats();
    const badges = {
      home: (s.tasksToday - s.tasksDone) > 0 ? String(s.tasksToday - s.tasksDone) : '',
      cases: s.openCases > 0 ? String(s.openCases) : '',
      advisory: String(Store.db.advisories.length)
    };
    const active = this.currentSeg();
    document.getElementById('nav').innerHTML = NAV.map(g => `
      <div class="nav-group">${g.group}</div>
      ${g.items.map(it => `
        <div class="nav-item ${active === it.id ? 'active' : ''}" data-act="nav" data-id="${it.id}">
          <span class="nav-ico">${it.icon}</span>
          <span class="nav-label">${it.label}</span>
          ${badges[it.id] ? `<span class="nav-badge ${it.id !== 'home' ? 'gold' : ''}">${badges[it.id]}</span>` : ''}
        </div>`).join('')}
    `).join('');
    const p = Store.profile;
    document.getElementById('side-user').innerHTML = `
      <div class="avatar">${UI.initials(p.name)}</div>
      <span>${UI.esc(p.name)} · ${UI.esc(p.title)}</span>`;
  },

  currentSeg(){
    const h = (location.hash || '#/home').replace(/^#\/?/, '');
    return (h.split('/')[0] || 'home');
  },

  render(){
    const hash = location.hash || '#/home';
    const raw = hash.replace(/^#\/?/, '');
    const [segRaw, id] = raw.split('/');
    const seg = ROUTE_PAGE[segRaw] ? segRaw : 'home';
    const page = Pages[ROUTE_PAGE[seg]];

    const view = document.getElementById('view');
    let html = '';
    if (id && DETAIL_PAGE[seg] && Pages[DETAIL_PAGE[seg]]){
      html = Pages[DETAIL_PAGE[seg]].render(id);
    } else {
      html = page.render();
    }
    view.innerHTML = html;

    // 顶栏
    const s = Store.stats();
    document.getElementById('tb-title').textContent = id && DETAIL_TITLE[seg] ? DETAIL_TITLE[seg] : (page.title || '');
    document.getElementById('tb-sub').textContent = page.sub || '';
    document.getElementById('tb-todo').innerHTML = s.tasksToday
      ? `今日待办 <b>${s.tasksDone}/${s.tasksToday}</b>`
      : `核心工作 <b>${s.focusDone}/3</b>`;

    this.renderSidebar();

    if (hash !== this.lastHash){
      view.scrollTop = 0;
      this.lastHash = hash;
      document.querySelectorAll('.nav-item').forEach(n => {
        if (n.dataset.id === seg) n.classList.add('active');
      });
    }
  },

  init(){
    applyAccent((Store.db.settings && Store.db.settings.accent) || 'gold');
    document.addEventListener('click', e => {
      const el = e.target.closest('[data-act]');
      if (!el) return;
      const fn = Actions[el.dataset.act];
      if (typeof fn === 'function'){
        e.preventDefault();
        fn(el, e);
      }
    });
    window.addEventListener('hashchange', () => this.render());
    if (!location.hash) location.hash = '#/home';
    this.render();
  }
};

/* ---------- 导航 ---------- */
Actions['nav'] = el => {
  const id = el.dataset.id;
  const target = '#/' + id;
  if (location.hash === target) { App.render(); document.getElementById('view').scrollTop = 0; }
  else location.hash = target;
};

/* ---------- 全局搜索 ---------- */
Actions['global.search'] = () => {
  const db = Store.db;
  const m = UI.overlay({
    title: '🔍 搜索工作台',
    body: `<div class="search-box" style="margin-bottom:12px"><span style="color:#B3A78F">⌕</span>
      <input id="gs-input" placeholder="搜案件、客户、顾问单位、知识、经验…" autocomplete="off"></div>
      <div id="gs-result" style="max-height:52vh;overflow-y:auto"></div>`,
    wide: true
  });
  const input = m.el.querySelector('#gs-input');
  const box = m.el.querySelector('#gs-result');
  const pool = []
    .concat(db.cases.map(c => ({ t: '案件', n: c.name, s: (c.cause||'') + ' · ' + (c.stage||''), h: '#/cases/' + c.id })))
    .concat(db.clients.map(c => ({ t: '客户', n: c.name, s: c.category + ' · ' + (c.source||''), h: '#/clients/' + c.id })))
    .concat(db.advisories.map(a => ({ t: '顾问', n: a.name, s: a.industry || '', h: '#/advisory/' + a.id })))
    .concat(db.knowledge.map(k => ({ t: '知识', n: k.title, s: k.summary || '', h: '#/knowledge' })))
    .concat(db.experience.map(x => ({ t: '经验', n: x.title, s: x.content || '', h: '#/experience' })))
    .concat(db.receipts.map(r => ({ t: '收款', n: (Store.clientById(r.clientId)||{}).name + ' · ' + r.kind, s: UI.money(r.amount) + ' · ' + r.status, h: '#/receipts' })));

  function paint(kw){
    const list = kw ? pool.filter(x => (x.n + x.s).toLowerCase().includes(kw.toLowerCase())) : pool.slice(0, 8);
    box.innerHTML = list.length ? list.slice(0, 20).map(x => `
      <div class="hit" data-h="${x.h}">
        <span class="tag ${x.t==='案件'?'gold':(x.t==='客户'?'blue':(x.t==='顾问'?'green':'grey'))}" style="align-self:flex-start;margin-top:2px">${x.t}</span>
        <div class="grow"><div style="font-size:13px;line-height:1.5">${UI.esc(x.n)}</div>
          <div class="sub" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${UI.esc(x.s)}</div></div>
      </div>`).join('') : `<div class="empty">没有找到相关内容</div>`;
    box.querySelectorAll('.hit').forEach(h => h.onclick = () => { m.close(); location.hash = h.dataset.h; });
  }
  paint('');
  input.oninput = () => paint(input.value.trim());
  setTimeout(() => input.focus(), 60);
};

/* ---------- 快速记录 ---------- */
Actions['global.quickadd'] = () => {
  const items = [
    { k: '待办', d: '今天要做的一件事', a: 'home.task.add' },
    { k: '开庭 / 期限', d: '开庭、保全、举证、上诉期', a: 'event.add' },
    { k: '案件', d: '新建一个诉讼 / 非诉案件', a: 'case.new' },
    { k: '客户', d: '新增意向或在办客户', a: 'client.new' },
    { k: '服务记录', d: '顾问单位的服务时长', a: 'advisory.quick' },
    { k: '成果', d: '记录今天做成的事', a: 'achievement.new' },
    { k: '经验', d: '沉淀一条办案经验 / 话术', a: 'experience.new' }
  ];
  const m = UI.overlay({
    title: '快速记录',
    body: `<div style="display:grid;grid-template-columns:1fr 1fr;gap:9px">
      ${items.map(i => `<div class="hit" style="border:1px solid var(--line);background:#FDFBF6;padding:12px" data-go="${i.a}">
        <div class="grow"><div style="font-size:13px;font-weight:600">${i.k}</div><div class="sub">${i.d}</div></div>
      </div>`).join('')}
    </div>`
  });
  m.el.querySelectorAll('[data-go]').forEach(b => b.onclick = () => {
    m.close();
    const fn = Actions[b.dataset.go];
    if (fn) fn({ dataset: {} });
  });
};

/* 顾问服务记录快捷入口 */
Actions['advisory.quick'] = () => {
  const list = Store.db.advisories;
  if (!list.length) { UI.toast('先去添加顾问单位', '!'); return; }
  UI.form({
    title: '记录顾问服务',
    cols: 1,
    fields: [{ key: 'aId', label: '顾问单位', type: 'select', options: list.map(a => ({ value: a.id, label: a.name })) }],
    values: { aId: list[0].id }
  }).then(v => {
    if (!v) return;
    const a = Store.advisoryById(v.aId);
    location.hash = '#/advisory/' + a.id;
    setTimeout(() => Actions['advisory.svc.add']({ dataset: { id: a.id } }), 220);
  });
};

/* ---------- 启动 ---------- */
document.addEventListener('DOMContentLoaded', () => App.init());
