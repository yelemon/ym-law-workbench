/* ==========================================================
   Page · 内容运营 / 私域经营 / 项目管理 / 知识库 / 经验库 / 工作成果
   （统一的记录型页面框架）
   ========================================================== */

function lastModalFooter(){
  const list = document.querySelectorAll('.modal-f');
  return list.length ? list[list.length - 1] : null;
}
function attachDelete(fn){
  setTimeout(() => {
    const foot = lastModalFooter();
    if (!foot || foot.querySelector('[data-del]')) return;
    const b = document.createElement('button');
    b.className = 'btn ghost danger'; b.textContent = '删除'; b.dataset.del = '1';
    b.style.marginRight = 'auto';
    b.onclick = fn;
    foot.prepend(b);
  }, 30);
}
function confirmDelete(coll, item, closeAndRender){
  UI.confirm('删除确认', '删除后不可恢复，确定要删除这条记录吗？', '删除', true).then(ok => {
    if (!ok) return;
    Store.remove(coll, item.id);
    document.querySelectorAll('.modal-mask').forEach(m => m.remove());
    App.render(); UI.toast('已删除');
  });
}

/* ================= 内容运营 ================= */
const PLATFORM_COLOR = { '小红书':'#B4573F', '视频号':'#5F7F5B', '公众号':'#54748A', '朋友圈':'#B4914E' };

Pages.content = {
  title: '内容运营',
  sub: '小红书 · 视频号 · 公众号 · 朋友圈',
  render(){
    const list = Store.db.content;
    const published = list.filter(c => c.status === '已发布');
    const cols = ['选题','撰写中','已发布'];
    return `<div class="page">
      <div class="page-head">
        <div>
          <div class="eyebrow">增长模块 · 内容</div>
          <h1>内容运营</h1>
          <p class="lede">已发布 <b>${published.length}</b> 条，在写 <b>${list.filter(c=>c.status==='撰写中').length}</b> 条，待选题 <b>${list.filter(c=>c.status==='选题').length}</b> 条。内容是最好的免费获客。</p>
        </div>
        <div class="head-actions"><button class="btn primary" data-act="content.new">＋ 新增内容</button></div>
      </div>
      <div class="kanban">
        ${cols.map(col => `
          <div class="kcol">
            <div class="kcol-h"><span style="width:6px;height:6px;border-radius:50%;background:${col==='已发布'?'#5F7F5B':col==='撰写中'?'#B4914E':'#B3A78F'}"></span>${col}<span>${list.filter(c=>c.status===col).length}</span></div>
            ${list.filter(c=>c.status===col).map(c => `
              <div class="kcard" data-act="content.edit" data-id="${c.id}">
                <div class="kt">${UI.esc(c.title)}</div>
                <div class="km">
                  <span class="tag" style="background:${PLATFORM_COLOR[c.platform]}14;color:${PLATFORM_COLOR[c.platform]}">${c.platform}</span>
                  <span>${UI.esc(c.topic||'')}</span>
                  <span style="margin-left:auto">${UI.dateShort(c.date)}</span>
                </div>
                ${c.data ? `<div class="sub" style="margin-top:5px;font-size:10.5px">${UI.esc(c.data)}</div>` : ''}
              </div>`).join('') || `<div class="sub" style="padding:10px 4px;text-align:center">暂无</div>`}
          </div>`).join('')}
      </div>
    </div>`;
  }
};
const contentFields = [
  { key: 'title', label: '标题 / 主题', type: 'text', required: true, full: true },
  { key: 'platform', label: '平台', type: 'select', options: ['小红书','视频号','公众号','朋友圈'] },
  { key: 'status', label: '状态', type: 'select', options: ['选题','撰写中','已发布'] },
  { key: 'topic', label: '选题方向', type: 'text' },
  { key: 'date', label: '计划 / 发布日', type: 'date' },
  { key: 'data', label: '数据反馈（阅读 / 播放 / 私信）', type: 'text', full: true }
];
Actions['content.new'] = () => {
  UI.form({ title: '新增内容', fields: contentFields, values: { platform: '小红书', status: '选题', date: Store.today() } }).then(v => {
    if (!v) return;
    Store.add('content', Object.assign({ id: Store.uid('ct') }, v)); App.render(); UI.toast('已加入内容计划');
  });
};
Actions['content.edit'] = el => {
  const c = Store.db.content.find(x => x.id === el.dataset.id);
  if (!c) return;
  UI.form({ title: '编辑内容', fields: contentFields, values: c }).then(v => {
    if (!v) return;
    Object.assign(c, v); Store.save(); App.render(); UI.toast('已更新');
  });
  attachDelete(() => confirmDelete('content', c));
};

/* ================= 私域经营 ================= */
Pages.private = {
  title: '私域经营',
  sub: '社群 · 私聊 · 转介绍 · 老客户维护',
  render(){
    const list = Store.db.private.slice().sort((a,b)=>b.date.localeCompare(a.date));
    const refer = list.filter(x => x.type === '转介绍').length;
    const due = list.filter(x => x.next && UI.daysUntil(x.next) <= 3);
    const typeColor = { '社群':'#54748A', '私聊':'#5F7F5B', '转介绍':'#B4573F', '老客户':'#B4914E' };
    return `<div class="page">
      <div class="page-head">
        <div>
          <div class="eyebrow">增长模块 · 私域</div>
          <h1>私域经营</h1>
          <p class="lede">维护中的关系 <b>${list.length}</b> 条，转介绍线索 <b>${refer}</b> 条，3 日内需跟进 <b>${due.length}</b> 条。</p>
        </div>
        <div class="head-actions"><button class="btn primary" data-act="private.new">＋ 新增维护记录</button></div>
      </div>
      <div class="case-grid">
        ${list.map(p => `<div class="mini-card" data-act="private.edit" data-id="${p.id}">
          <div class="mc-top">
            <span class="tag" style="background:${typeColor[p.type]}14;color:${typeColor[p.type]}">${p.type}</span>
            <span class="sub" style="margin-left:auto">${UI.dateCN(p.date)}</span>
          </div>
          <div class="mc-title" style="font-size:13.5px">${UI.esc(p.name)}</div>
          <div style="font-size:12px;color:var(--ink-2);line-height:1.65;margin-top:6px">${UI.esc(p.note)}</div>
          <div class="mc-line"></div>
          <div class="mc-foot">
            <span>下次跟进</span>
            <span class="tag ${p.next && UI.daysUntil(p.next)<=3?'red':'grey'}">${p.next?UI.relDay(p.next):'未设置'}</span>
          </div>
        </div>`).join('')}
      </div>
    </div>`;
  }
};
const privateFields = [
  { key: 'name', label: '对象（社群 / 客户）', type: 'text', required: true, full: true },
  { key: 'type', label: '类型', type: 'select', options: ['社群','私聊','转介绍','老客户'] },
  { key: 'date', label: '沟通日期', type: 'date' },
  { key: 'next', label: '下次跟进', type: 'date' },
  { key: 'note', label: '沟通内容 / 经营动作', type: 'textarea', rows: 3, full: true }
];
Actions['private.new'] = () => {
  UI.form({ title: '新增私域记录', fields: privateFields, values: { type: '私聊', date: Store.today(), next: Store.iso(7) } }).then(v => {
    if (!v) return;
    Store.add('private', Object.assign({ id: Store.uid('p') }, v)); App.render(); UI.toast('已记录');
  });
};
Actions['private.edit'] = el => {
  const p = Store.db.private.find(x => x.id === el.dataset.id);
  if (!p) return;
  UI.form({ title: '编辑私域记录', fields: privateFields, values: p }).then(v => {
    if (!v) return;
    Object.assign(p, v); Store.save(); App.render(); UI.toast('已更新');
  });
  attachDelete(() => confirmDelete('private', p));
};

/* ================= 项目管理 ================= */
Pages.projects = {
  title: '项目管理',
  sub: '团队协作 · 专项服务 · 个人 IP',
  render(){
    const list = Store.db.projects;
    return `<div class="page">
      <div class="page-head">
        <div>
          <div class="eyebrow">增长模块 · 项目</div>
          <h1>项目管理</h1>
          <p class="lede">进行中 <b>${list.filter(p=>p.progress<100).length}</b> 个项目，平均进度 <b>${Math.round(list.reduce((s,p)=>s+p.progress,0)/Math.max(1,list.length))}%</b>。</p>
        </div>
        <div class="head-actions"><button class="btn primary" data-act="project.new">＋ 新建项目</button></div>
      </div>
      <div class="case-grid">
        ${list.map(p => `<div class="mini-card" data-act="project.edit" data-id="${p.id}">
          <div class="mc-top">
            <span class="tag ${p.type==='个人IP'?'purple':(p.type==='专项服务'?'blue':'green')}">${p.type}</span>
            <span class="sub" style="margin-left:auto">${UI.esc(p.owner)}</span>
          </div>
          <div class="mc-title" style="font-size:14px">${UI.esc(p.name)}</div>
          <div style="font-size:12px;color:var(--ink-2);line-height:1.65;margin-top:6px;min-height:38px">${UI.esc(p.note)}</div>
          <div class="row" style="gap:8px;margin-top:10px">
            <div class="progress ${p.progress>=100?'green':''}"><i style="width:${p.progress}%"></i></div>
            <b class="num" style="font-size:12px;color:var(--gold-deep)">${p.progress}%</b>
          </div>
          <div class="mc-meta" style="margin-top:8px"><span>截止 ${UI.dateCN(p.due)}</span><span>${UI.relDay(p.due)}</span></div>
        </div>`).join('')}
      </div>
    </div>`;
  }
};
const projectFields = [
  { key: 'name', label: '项目名称', type: 'text', required: true, full: true },
  { key: 'type', label: '类型', type: 'select', options: ['团队协作','专项服务','个人IP'] },
  { key: 'owner', label: '负责人', type: 'text' },
  { key: 'progress', label: '进度（0-100）', type: 'number' },
  { key: 'due', label: '截止日期', type: 'date' },
  { key: 'note', label: '说明', type: 'textarea', rows: 2, full: true }
];
Actions['project.new'] = () => {
  UI.form({ title: '新建项目', fields: projectFields, values: { type: '专项服务', owner: Store.profile.name, progress: 0, due: Store.iso(30) } }).then(v => {
    if (!v) return;
    Store.add('projects', Object.assign({ id: Store.uid('pj') }, v)); App.render(); UI.toast('项目已创建');
  });
};
Actions['project.edit'] = el => {
  const p = Store.db.projects.find(x => x.id === el.dataset.id);
  if (!p) return;
  UI.form({ title: '编辑项目', fields: projectFields, values: p }).then(v => {
    if (!v) return;
    Object.assign(p, v); Store.save(); App.render(); UI.toast('已更新');
  });
  attachDelete(() => confirmDelete('projects', p));
};

/* ================= 法律知识库 ================= */
Pages.knowledge = {
  title: '法律知识库',
  sub: '法律法规 · 裁判观点 · 案例 · 行业动态',
  filter: '全部',
  render(){
    const all = Store.db.knowledge.slice().sort((a,b)=>b.date.localeCompare(a.date));
    const f = this.filter;
    const list = all.filter(k => f === '全部' || k.type === f);
    const types = ['全部','法律法规','裁判观点','案例','行业动态'];
    return `<div class="page">
      <div class="page-head">
        <div>
          <div class="eyebrow">沉淀模块 · 知识输入</div>
          <h1>法律知识库</h1>
          <p class="lede">已收录 <b>${all.length}</b> 条，其中裁判观点 <b>${all.filter(k=>k.type==='裁判观点').length}</b> 条、案例 <b>${all.filter(k=>k.type==='案例').length}</b> 条。这里是我的专业弹药库。</p>
        </div>
        <div class="head-actions"><button class="btn primary" data-act="knowledge.new">＋ 收录一条</button></div>
      </div>
      <div class="filters">
        ${types.map(t=>`<div class="fchip ${f===t?'on':''}" data-act="knowledge.filter" data-v="${t}">${t}</div>`).join('')}
      </div>
      <div class="stack">
        ${list.map(k => `<div class="card tight" style="cursor:pointer" data-act="knowledge.edit" data-id="${k.id}">
          <div class="row" style="gap:10px;margin-bottom:6px">
            <span class="tag ${k.type==='法律法规'?'blue':(k.type==='裁判观点'?'gold':(k.type==='案例'?'green':'purple'))}">${k.type}</span>
            <div class="grow" style="font-size:13.5px;font-weight:600;line-height:1.5">${UI.esc(k.title)}</div>
            <span class="sub num">${k.date}</span>
          </div>
          <div style="font-size:12.5px;color:var(--ink-2);line-height:1.7">${UI.esc(k.summary)}</div>
          <div class="row" style="gap:8px;margin-top:7px">
            <span class="sub">来源：${UI.esc(k.source)}</span>
            ${(k.tags||'').split(',').filter(Boolean).map(t=>`<span class="pill">${UI.esc(t)}</span>`).join('')}
          </div>
        </div>`).join('') || `<div class="empty">暂无内容</div>`}
      </div>
    </div>`;
  }
};
const knowledgeFields = [
  { key: 'type', label: '类型', type: 'select', options: ['法律法规','裁判观点','案例','行业动态'] },
  { key: 'date', label: '收录日期', type: 'date' },
  { key: 'title', label: '标题', type: 'text', required: true, full: true },
  { key: 'source', label: '来源（法条 / 案号 / 出处）', type: 'text', full: true },
  { key: 'summary', label: '要点摘要', type: 'textarea', rows: 3, full: true },
  { key: 'tags', label: '标签（逗号分隔）', type: 'text', full: true }
];
Actions['knowledge.filter'] = el => { Pages.knowledge.filter = el.dataset.v; App.render(); };
Actions['knowledge.new'] = () => {
  UI.form({ title: '收录知识', fields: knowledgeFields, values: { type: '裁判观点', date: Store.today() } }).then(v => {
    if (!v) return;
    Store.add('knowledge', Object.assign({ id: Store.uid('k') }, v)); App.render(); UI.toast('已收录');
  });
};
Actions['knowledge.edit'] = el => {
  const k = Store.db.knowledge.find(x => x.id === el.dataset.id);
  if (!k) return;
  UI.form({ title: '编辑知识条目', fields: knowledgeFields, values: k }).then(v => {
    if (!v) return;
    Object.assign(k, v); Store.save(); App.render(); UI.toast('已更新');
  });
  attachDelete(() => confirmDelete('knowledge', k));
};

/* ================= 经验素材库 ================= */
Pages.experience = {
  title: '经验素材库',
  sub: '办案经验 · 话术 · 文书模板 · AI 分身素材',
  filter: '全部',
  render(){
    const all = Store.db.experience.slice().sort((a,b)=>(b.date||'').localeCompare(a.date||''));
    const f = this.filter;
    const list = all.filter(x => f === '全部' || x.type === f);
    const types = ['全部','办案经验','话术','文书模板','AI分身素材'];
    return `<div class="page">
      <div class="page-head">
        <div>
          <div class="eyebrow">沉淀模块 · 经验资产</div>
          <h1>经验素材库</h1>
          <p class="lede">共 <b>${all.length}</b> 条可复用素材。写下来的经验才是资产，也是 AI 分身的养料。</p>
        </div>
        <div class="head-actions"><button class="btn primary" data-act="experience.new">＋ 沉淀一条</button></div>
      </div>
      <div class="filters">
        ${types.map(t=>`<div class="fchip ${f===t?'on':''}" data-act="experience.filter" data-v="${t}">${t}</div>`).join('')}
      </div>
      <div class="grid-2">
        ${list.map(x => `<div class="card" style="cursor:pointer" data-act="experience.edit" data-id="${x.id}">
          <div class="row" style="gap:8px;margin-bottom:8px">
            <span class="tag ${x.type==='AI分身素材'?'purple':(x.type==='话术'?'gold':(x.type==='文书模板'?'blue':'green'))}">${x.type}</span>
            <span class="sub num" style="margin-left:auto">${x.date||''}</span>
          </div>
          <div style="font-size:14px;font-weight:600;line-height:1.5;margin-bottom:7px">${UI.esc(x.title)}</div>
          <div style="font-size:12.5px;color:var(--ink-2);line-height:1.75;max-height:88px;overflow:hidden">${UI.esc(x.content)}</div>
          <div class="row" style="gap:6px;margin-top:10px">
            ${(x.tags||'').split(',').filter(Boolean).map(t=>`<span class="pill">${UI.esc(t)}</span>`).join('')}
          </div>
        </div>`).join('') || `<div class="empty">暂无素材</div>`}
      </div>
    </div>`;
  }
};
const expFields = [
  { key: 'type', label: '类型', type: 'select', options: ['办案经验','话术','文书模板','AI分身素材'] },
  { key: 'date', label: '日期', type: 'date' },
  { key: 'title', label: '标题', type: 'text', required: true, full: true },
  { key: 'content', label: '内容', type: 'textarea', rows: 6, required: true, full: true },
  { key: 'tags', label: '标签（逗号分隔）', type: 'text', full: true }
];
Actions['experience.filter'] = el => { Pages.experience.filter = el.dataset.v; App.render(); };
Actions['experience.new'] = () => {
  UI.form({ title: '沉淀经验', fields: expFields, values: { type: '办案经验', date: Store.today() } }).then(v => {
    if (!v) return;
    Store.add('experience', Object.assign({ id: Store.uid('x') }, v)); App.render(); UI.toast('已沉淀');
  });
};
Actions['experience.edit'] = el => {
  const x = Store.db.experience.find(y => y.id === el.dataset.id);
  if (!x) return;
  UI.form({ title: '编辑素材', fields: expFields, values: x, wide: true }).then(v => {
    if (!v) return;
    Object.assign(x, v); Store.save(); App.render(); UI.toast('已更新');
  });
  attachDelete(() => confirmDelete('experience', x));
};

/* ================= 工作成果 ================= */
Pages.achievements = {
  title: '工作成果',
  sub: '已完成事项与数据资产',
  render(){
    const list = Store.db.achievements.slice().sort((a,b)=>b.date.localeCompare(a.date));
    const groups = {};
    list.forEach(a => { (groups[a.date] = groups[a.date] || []).push(a); });
    const today = Store.today();
    const monthKey = today.slice(0,7);
    return `<div class="page">
      <div class="page-head">
        <div>
          <div class="eyebrow">沉淀模块 · 成果</div>
          <h1>工作成果</h1>
          <p class="lede">累计记录 <b>${list.length}</b> 条成果，本月 <b>${list.filter(a=>a.date.startsWith(monthKey)).length}</b> 条。做完的事要看得见。</p>
        </div>
        <div class="head-actions"><button class="btn primary" data-act="achievement.new">＋ 记一条成果</button></div>
      </div>
      <div class="stat-grid" style="margin-bottom:20px">
        <div class="stat gold"><div class="s-l">累计成果</div><div class="s-v">${list.length}<small>条</small></div><div class="s-x">自动 + 手动记录</div></div>
        <div class="stat"><div class="s-l">本月成果</div><div class="s-v">${list.filter(a=>a.date.startsWith(monthKey)).length}<small>条</small></div><div class="s-x">${today}</div></div>
        <div class="stat"><div class="s-l">案件推进</div><div class="s-v">${list.filter(a=>a.type==='案件推进').length}<small>条</small></div><div class="s-x">可用于客户汇报</div></div>
        <div class="stat"><div class="s-l">内容获客</div><div class="s-v">${list.filter(a=>a.type==='内容获客').length}<small>条</small></div><div class="s-x">可复盘转化路径</div></div>
      </div>
      ${Object.keys(groups).length ? Object.keys(groups).sort((a,b)=>b.localeCompare(a)).map(date => `
        <div class="card" style="margin-bottom:12px">
          <div class="card-h"><h3><span class="dot"></span>${UI.fullDate(date)}</h3><span class="tail">${UI.relDay(date)}</span></div>
          ${groups[date].map(a => `<div class="rem" data-act="achievement.edit" data-id="${a.id}" style="cursor:pointer">
            <div class="rem-ico">${a.type==='收款'?'💰':(a.type==='内容获客'?'📣':'✓')}</div>
            <div class="grow"><div class="rem-t">${UI.esc(a.title)}</div><div class="rem-s">${UI.esc(a.detail||'')}</div></div>
            <span class="tag grey" style="align-self:center">${UI.esc(a.type||'成果')}</span>
          </div>`).join('')}
        </div>`).join('') : `<div class="empty">还没有成果记录</div>`}
    </div>`;
  }
};
const achFields = [
  { key: 'date', label: '日期', type: 'date', required: true },
  { key: 'title', label: '成果', type: 'text', required: true, full: true },
  { key: 'type', label: '类型', type: 'select', options: ['案件推进','顾问经营','内容获客','收款','复盘成果','任务','其他'] },
  { key: 'detail', label: '说明', type: 'textarea', rows: 2, full: true }
];
Actions['achievement.new'] = () => {
  UI.form({ title: '记录成果', fields: achFields, values: { date: Store.today(), type: '案件推进' } }).then(v => {
    if (!v) return;
    Store.add('achievements', Object.assign({ id: Store.uid('a') }, v)); App.render(); UI.toast('已记录', '🏆');
  });
};
Actions['achievement.edit'] = el => {
  const a = Store.db.achievements.find(x => x.id === el.dataset.id);
  if (!a) return;
  UI.form({ title: '编辑成果', fields: achFields, values: a }).then(v => {
    if (!v) return;
    Object.assign(a, v); Store.save(); App.render(); UI.toast('已更新');
  });
  attachDelete(() => confirmDelete('achievements', a));
};
