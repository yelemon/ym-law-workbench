/* ==========================================================
   Page · 案件管理（列表 + 详情）
   ========================================================== */
Pages.cases = {
  title: '案件管理',
  sub: '诉讼 / 非诉案件、进展与期限',
  filter: { type: '全部', stage: '全部' },

  render(){
    const db = Store.db;
    const open = db.cases.filter(c => c.stage !== '已结案');
    const amount = open.reduce((s,c) => s + (c.amount || 0), 0);
    const upcoming = db.cases.filter(c => c.deadline && UI.daysUntil(c.deadline) >= 0 && UI.daysUntil(c.deadline) <= 10);
    const types = ['全部','民商事诉讼','非诉','顾问'];
    const stages = ['全部','立案准备','一审审理中','举证期限内','仲裁阶段','二审上诉期','二审审理中','再审审理中','履行中','已结案'];
    const f = this.filter;
    let list = db.cases.slice();
    if (f.type !== '全部') list = list.filter(c => c.type === f.type);
    if (f.stage !== '全部') list = list.filter(c => c.stage === f.stage);

    return `<div class="page">
      <div class="page-head">
        <div>
          <div class="eyebrow">业务模块 · 案件</div>
          <h1>案件管理</h1>
          <p class="lede">在办 <b>${open.length}</b> 件，标的合计 <b>${UI.money(amount)}</b>；10 日内有 <b>${upcoming.length}</b> 个关键期限。</p>
        </div>
        <div class="head-actions">
          <button class="btn ghost" data-act="event.add">＋ 开庭 / 期限</button>
          <button class="btn primary" data-act="case.new">＋ 新建案件</button>
        </div>
      </div>

      <div class="stat-grid" style="margin-bottom:20px">
        <div class="stat gold"><div class="s-l">在办案件</div><div class="s-v">${open.length}<small>件</small></div><div class="s-x">全部案件 ${db.cases.length} 件</div></div>
        <div class="stat"><div class="s-l">案件标的合计</div><div class="s-v">${UI.wan(amount)}</div><div class="s-x">在办案件口径</div></div>
        <div class="stat"><div class="s-l">10 日内期限</div><div class="s-v">${upcoming.length}<small>个</small></div><div class="s-x">${upcoming.length ? '最近：' + UI.relDay(upcoming[0].deadline) : '暂无'}</div></div>
        <div class="stat"><div class="s-l">已结案</div><div class="s-v">${db.cases.filter(c=>c.stage==='已结案').length}<small>件</small></div><div class="s-x">可沉淀案例复盘</div></div>
      </div>

      <div class="filter-group">
        <div class="filters">
          <span class="f-label">案件类型</span>
          ${types.map(t => `<div class="fchip ${f.type===t?'on':''}" data-act="case.filter" data-k="type" data-v="${t}">${t}</div>`).join('')}
        </div>
        <div class="filters">
          <span class="f-label">当前阶段</span>
          ${stages.map(t => `<div class="fchip ${f.stage===t?'on gold':''}" data-act="case.filter" data-k="stage" data-v="${t}">${t}</div>`).join('')}
        </div>
      </div>

      <div class="card flush" style="overflow:hidden">
        <div class="scroll-x">
        <table class="tbl">
          <thead><tr>
            <th style="width:32%">案件</th><th>案由</th><th class="right">标的额</th><th>阶段</th><th>下一步</th><th>委托人（我方）</th><th style="width:74px" class="right">操作</th>
          </tr></thead>
          <tbody>
          ${list.length ? list.map(c => {
            const n = c.deadline ? UI.daysUntil(c.deadline) : null;
            const urgent = n !== null && n >= 0 && n <= 3;
            const cl = Store.clientById(c.clientId);
            return `<tr data-act="case.open" data-id="${c.id}" style="cursor:pointer">
              <td><div class="t-name">${UI.esc(c.name)}</div><div class="t-sub">${UI.esc(c.no||'—')} · ${UI.esc(c.court||'')}</div></td>
              <td><span class="tag grey">${UI.esc(c.type)}</span><div class="t-sub">${UI.esc(c.cause)}</div></td>
              <td class="right num">${UI.money(c.amount)}</td>
              <td><span class="tag ${c.stage==='已结案'?'green':(c.stage.includes('上诉')?'purple':'gold')}">${UI.esc(c.stage)}</span></td>
              <td style="font-size:12px;${urgent?'color:#B4573F;font-weight:500':''}">${UI.esc(c.nextAction||'—')}</td>
              <td style="font-size:12px">${c.clientParty ? `${UI.esc(c.clientParty)}${c.clientRole && c.clientRole!=='—' ? `<span style="color:var(--gold-deep)"> ·${UI.esc(c.clientRole)}</span>` : ''}` : (cl ? UI.esc(cl.name) : '—')}</td>
              <td class="right" style="white-space:nowrap">
                <button class="row-act" data-act="case.open" data-id="${c.id}" title="查看详情" style="color:#C3B393">›</button>
                <button class="row-act del" data-act="case.del" data-id="${c.id}" title="删除案件" style="color:#C79A88">✕</button>
              </td>
            </tr>`;
          }).join('') : `<tr><td colspan="7"><div class="empty"><div class="e-ico">⚖️</div>没有符合条件的案件</div></td></tr>`}
          </tbody>
        </table>
        </div>
      </div>
    </div>`;
  }
};

Actions['case.filter'] = el => {
  Pages.cases.filter[el.dataset.k] = el.dataset.v;
  App.render();
};
Actions['case.open'] = el => { location.hash = '#/cases/' + el.dataset.id; };
Actions['case.new'] = () => openCaseForm(null);
Actions['case.edit'] = el => { const c = Store.caseById(el.dataset.id); if (c) openCaseForm(c); };
Actions['case.del'] = el => {
  const c = Store.caseById(el.dataset.id);
  if (!c) return;
  // 统计将一并清理的关联数据
  const nReceipt = Store.db.receipts.filter(r => r.caseId === c.id).length;
  const nEvent = Store.db.events.filter(e => e.caseId === c.id).length;
  const nTask = Store.db.tasks.filter(t => t.linkType === 'case' && t.linkId === c.id).length;
  const extra = [nReceipt && `${nReceipt} 笔收款`, nEvent && `${nEvent} 条日程`, nTask && `${nTask} 条待办`].filter(Boolean).join('、');
  const msg = `确定删除案件「${c.name}」吗？此操作不可撤销。` + (extra ? `\n将一并移除关联的 ${extra}。` : '');
  UI.confirm('删除案件', msg, '确认删除', true).then(ok => {
    if (!ok) return;
    Store.remove('cases', c.id);
    Store.db.receipts = Store.db.receipts.filter(r => r.caseId !== c.id);
    Store.db.events = Store.db.events.filter(e => e.caseId !== c.id);
    Store.db.tasks = Store.db.tasks.filter(t => !(t.linkType === 'case' && t.linkId === c.id));
    Store.save();
    if (location.hash === '#/cases/' + c.id) location.hash = '#/cases';
    App.render();
    UI.toast('案件已删除');
  });
};

function openCaseForm(c){
  const clients = Store.db.clients.map(x => ({ value: x.id, label: x.name }));
  UI.form({
    title: c ? '编辑案件' : '新建案件',
    fields: [
      { key: 'name', label: '案件名称', type: 'text', required: true, full: true, placeholder: '原告 诉 被告 案由纠纷' },
      { key: 'no', label: '案号', type: 'text', placeholder: '（2026）粤0106民初XXXX号' },
      { key: 'cause', label: '案由', type: 'text', required: true },
      { key: 'type', label: '案件类型', type: 'select', options: ['民商事诉讼','非诉','顾问'] },
      { key: 'stage', label: '当前阶段', type: 'select', options: ['立案准备','一审审理中','举证期限内','仲裁阶段','二审上诉期','二审审理中','再审审理中','执行阶段','履行中','已结案'] },
      { key: 'partyA', label: '原告 / 申请人', type: 'text', placeholder: '诉讼中的原告方' },
      { key: 'partyB', label: '被告 / 被申请人', type: 'text', placeholder: '诉讼中的被告方' },
      { key: 'clientParty', label: '委托人（我方）', type: 'text', full: true, placeholder: '我所代理的一方，可能是原告也可能是被告' },
      { key: 'clientRole', label: '我方诉讼地位', type: 'select', options: ['原告','被告','申请人','被申请人','上诉人','被上诉人','第三人','委托人','—'] },
      { key: 'amount', label: '标的额（元）', type: 'number' },
      { key: 'court', label: '受理法院 / 机构', type: 'text' },
      { key: 'tribunal', label: '审判庭', type: 'text', placeholder: '如：民一庭 / 民二庭' },
      { key: 'judge', label: '承办法官', type: 'text' },
      { key: 'judgePhone', label: '法官联系电话', type: 'text', placeholder: '如：020-3862-****' },
      { key: 'clerk', label: '书记员', type: 'text' },
      { key: 'clerkPhone', label: '书记员联系电话', type: 'text' },
      { key: 'clientId', label: '关联客户', type: 'select', options: [{value:'',label:'不关联'}].concat(clients) },
      { key: 'filedAt', label: '立案时间', type: 'date' },
      { key: 'deadline', label: '下一关键期限', type: 'date' },
      { key: 'nextAction', label: '下一步动作', type: 'text', full: true, placeholder: '例如：向法院提交鉴定异议' }
    ],
    values: Object.assign({}, (c && c.trial) || {}, c || { type: '民商事诉讼', stage: '立案准备', filedAt: Store.today() })
  }).then(v => {
    if (!v) return;
    const trialKeys = ['tribunal','judge','judgePhone','clerk','clerkPhone'];
    const trialPatch = {};
    trialKeys.forEach(k => { trialPatch[k] = v[k]; delete v[k]; });
    if (c) {
      Object.assign(c, v);
      c.trial = Object.assign({}, c.trial, trialPatch, { no: v.no, court: v.court, filedAt: v.filedAt });
      Store.save();
    } else {
      const nc = Object.assign({ id: Store.uid('c'), owner: Store.profile.name, progress: [], trials: [] }, v);
      nc.trial = Object.assign({ note: '' }, trialPatch, { no: v.no, court: v.court, filedAt: v.filedAt });
      Store.add('cases', nc);
    }
    App.render(); UI.toast(c ? '案件已更新' : '案件已创建');
  });
}

/* ---------- 案件详情 ---------- */
const TrialState = { tab: 0, caseId: null };  // 当前查看的审级索引：0=一审（主审级），1..n=trials

/* 汇总一个案件的全部审级信息：主审级(trial) + 附加审级(trials[]) */
function caseStages(c){
  const t = c.trial || {};
  const list = [{
    level: '一审', no: t.no || c.no,
    court: t.court || c.court, tribunal: t.tribunal, judge: t.judge, judgePhone: t.judgePhone,
    clerk: t.clerk, clerkPhone: t.clerkPhone, filedAt: t.filedAt || c.filedAt, note: t.note
  }];
  (c.trials || []).forEach((x, i) => list.push({
    level: x.level || ('第' + (i + 2) + '审'), no: x.no, court: x.court, tribunal: x.tribunal,
    judge: x.judge, judgePhone: x.judgePhone, clerk: x.clerk, clerkPhone: x.clerkPhone,
    filedAt: x.filedAt, note: x.note, _idx: i
  }));
  return list;
}

function stageCardHTML(stage, idx, caseId){
  const line = (label, val, extraClass) => `<dt>${UI.esc(label)}</dt><dd class="${extraClass||''}">${val}</dd>`;
  const phone = (num) => num
    ? `<a href="tel:${UI.esc(num)}" style="color:var(--gold-deep);text-decoration:none">📞 ${UI.esc(num)}</a>`
    : '<span style="color:var(--ink-3)">—</span>';
  const txt = (v) => v ? UI.esc(v) : '<span style="color:var(--ink-3)">—</span>';
  return `<div class="stage-pane ${idx===TrialState.tab?'on':''}" data-stage="${idx}">
    <dl class="kv-list">
      ${line('审级', `<span class="tag ${idx===0?'gold':'purple'}">${UI.esc(stage.level)}</span>`)}
      ${line('案号', `<span class="mono">${txt(stage.no)}</span>`, 'mono')}
      ${line('受理法院', txt(stage.court))}
      ${line('审判庭', txt(stage.tribunal))}
      ${line('承办法官', txt(stage.judge))}
      ${line('法官电话', phone(stage.judgePhone))}
      ${line('书记员', txt(stage.clerk))}
      ${line('书记员电话', phone(stage.clerkPhone))}
      ${line('立案 / 受理', stage.filedAt ? UI.fullDate(stage.filedAt) : '<span style="color:var(--ink-3)">—</span>')}
      ${line('备注', txt(stage.note))}
    </dl>
  </div>`;
}

Pages.caseDetail = {
  title: '案件详情',
  render(id){
    if (TrialState.caseId !== id) { TrialState.tab = 0; TrialState.caseId = id; }
    const c = Store.caseById(id);
    if (!c) return `<div class="page"><div class="empty">案件不存在</div></div>`;
    const cl = Store.clientById(c.clientId);
    const receipts = Store.db.receipts.filter(r => r.caseId === c.id);
    const paid = receipts.reduce((s,r) => s + (r.paid||0), 0);
    const events = Store.db.events.filter(e => e.caseId === c.id).sort((a,b)=>a.date.localeCompare(b.date));
    const n = c.deadline ? UI.daysUntil(c.deadline) : null;
    const stages = caseStages(c);
    if (TrialState.tab >= stages.length) TrialState.tab = 0;

    return `<div class="page">
      <div class="page-head" style="align-items:flex-start">
        <div>
          <div class="eyebrow"><span data-act="case.back" style="cursor:pointer">‹ 返回案件列表</span></div>
          <h1 style="font-size:22px;max-width:760px">${UI.esc(c.name)}</h1>
          <p class="lede">${UI.esc(c.no||'—')} · ${UI.esc(c.court||'')} · 承办人 ${UI.esc(c.owner)}</p>
        </div>
        <div class="head-actions">
          <button class="btn ghost" data-act="case.progress.add" data-id="${c.id}">＋ 记录进展</button>
          <button class="btn ghost" data-act="case.edit" data-id="${c.id}">编辑</button>
        </div>
      </div>

      <div class="stat-grid" style="margin-bottom:18px">
        <div class="stat gold"><div class="s-l">标的额</div><div class="s-v">${UI.wan(c.amount)}</div><div class="s-x">${UI.esc(c.cause)}</div></div>
        <div class="stat"><div class="s-l">已收律师费</div><div class="s-v">${UI.wan(paid)}</div><div class="s-x">共 ${receipts.length} 笔收款记录</div></div>
        <div class="stat"><div class="s-l">当前阶段</div><div class="s-v" style="font-size:19px;font-family:var(--ff)">${UI.esc(c.stage)}</div><div class="s-x">立案于 ${UI.dateCN(c.filedAt)}</div></div>
        <div class="stat"><div class="s-l">下一期限</div><div class="s-v" style="font-size:19px;font-family:var(--ff);color:${n!==null&&n<=3?'#B4573F':'inherit'}">${c.deadline?UI.relDay(c.deadline):'—'}</div><div class="s-x">${UI.esc(c.nextAction||'')}</div></div>
      </div>

      <div class="grid-2">
        <div class="stack">
          <div class="card">
            <div class="card-h"><h3><span class="dot"></span>案件进展</h3>
              <span class="tail"><button class="btn quiet sm" data-act="case.progress.add" data-id="${c.id}">＋ 新增</button></span></div>
            ${c.progress && c.progress.length ? `<div class="timeline">
              ${c.progress.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(p => `
                <div class="tl-item"><div class="tl-date">${p.date} · ${UI.relDay(p.date)}</div><div class="tl-text">${UI.esc(p.text)}</div></div>`).join('')}
            </div>` : `<div class="empty">还没有进展记录</div>`}
          </div>

          <div class="card">
            <div class="card-h"><h3><span class="dot"></span>收款记录</h3><span class="tail">已收 ${UI.money(paid)}</span></div>
            ${receipts.length ? `<table class="tbl">
              <thead><tr><th>类型</th><th class="right">金额</th><th class="right">已收</th><th>状态</th><th>日期</th></tr></thead>
              <tbody>${receipts.map(r=>`<tr><td>${r.kind}</td><td class="right num">${UI.money(r.amount)}</td><td class="right num">${UI.money(r.paid)}</td>
                <td><span class="tag ${r.status==='已收'?'green':(r.status==='部分'?'gold':'red')}">${r.status}</span></td><td class="sub">${r.date}</td></tr>`).join('')}</tbody>
            </table>` : `<div class="empty">暂无收款记录</div>`}
          </div>
        </div>

        <div class="stack">
          <div class="card">
            <div class="card-h">
              <h3><span class="dot"></span>基本信息</h3>
              <span class="tail"><button class="btn quiet sm" data-act="stage.edit" data-idx="${TrialState.tab}" data-id="${c.id}">编辑本页</button></span>
            </div>
            <dl class="kv-list" style="margin-bottom:12px">
              <dt>案件类型</dt><dd>${UI.esc(c.type)}</dd>
              <dt>案由</dt><dd>${UI.esc(c.cause)}</dd>
              <dt>原告 / 申请人</dt><dd>${UI.esc(c.partyA||'—')}</dd>
              <dt>被告 / 被申请人</dt><dd>${UI.esc(c.partyB||'—')}</dd>
              <dt>委托人（我方）</dt><dd>${c.clientParty ? `${UI.esc(c.clientParty)}${c.clientRole && c.clientRole!=='—' ? ` <span class="tag gold" style="margin-left:4px">${UI.esc(c.clientRole)}</span>` : ''}` : '<span style="color:var(--ink-3)">—</span>'}</dd>
              <dt>承办人</dt><dd>${UI.esc(c.owner)}</dd>
            </dl>
            <div class="divider"></div>
            <div class="stage-tabs">
              ${stages.map((s,i) => `<div class="stage-tab ${i===TrialState.tab?'on':''}" data-act="stage.tab" data-idx="${i}" data-id="${c.id}">
                ${UI.esc(s.level)}${s.no && s.no!=='—' ? `<span class="st-no">${UI.esc(s.no)}</span>` : ''}
              </div>`).join('')}
              <button class="stage-add" data-act="stage.add" data-id="${c.id}" title="添加二审 / 再审等审级">＋ 审级</button>
            </div>
            ${stages.map((s,i) => stageCardHTML(s, i, c.id)).join('')}
            ${TrialState.tab > 0 ? `<div class="stage-ops">
              <button class="btn ghost sm" data-act="stage.edit" data-idx="${TrialState.tab}" data-id="${c.id}">✎ 编辑本审级</button>
              <button class="btn ghost sm danger-text" data-act="stage.del" data-idx="${TrialState.tab}" data-id="${c.id}">🗑 删除本审级</button>
            </div>` : ''}
            ${cl ? `<div class="divider"></div>
              <div class="row" style="cursor:pointer" data-act="client.open" data-id="${cl.id}">
                <div class="avatar">${UI.initials(cl.name)}</div>
                <div class="grow"><div style="font-size:13px;font-weight:500">${UI.esc(cl.name)}</div><div class="sub">${cl.category} · ${cl.source}</div></div>
                <span style="color:#C3B393">›</span>
              </div>` : ''}
          </div>

          <div class="card">
            <div class="card-h"><h3><span class="dot"></span>相关日程</h3><span class="tail"><button class="btn quiet sm" data-act="event.add" data-case="${c.id}">＋</button></span></div>
            ${events.length ? events.map(e => `
              <div class="rem" data-act="event.edit" data-id="${e.id}" style="cursor:pointer">
                <div class="rem-ico" style="background:${EV_COLOR[e.type]}18;color:${EV_COLOR[e.type]}">${EV_ICON[e.type]}</div>
                <div class="grow"><div class="rem-t">${UI.esc(e.title)}</div>
                  <div class="rem-s">${UI.dateCN(e.date)} ${e.time||''} · ${UI.relDay(e.date)}</div></div>
              </div>`).join('') : `<div class="empty">暂无开庭 / 期限安排</div>`}
          </div>

          <div class="card">
            <div class="card-h"><h3><span class="dot"></span>可做的下一步</h3></div>
            <button class="btn ghost block" style="margin-bottom:8px" data-act="case.toevent" data-id="${c.id}">📅 生成一个期限提醒</button>
            <button class="btn ghost block" style="margin-bottom:8px" data-act="case.toexperience" data-id="${c.id}">🧠 沉淀办案经验</button>
            <button class="btn ghost block" data-act="case.toachievement" data-id="${c.id}">🏆 记一条工作成果</button>
          </div>
        </div>
      </div>
    </div>`;
  },
  mount(){}
};

/* ---------- 审级信息：切换 / 编辑 / 新增 / 删除 ---------- */
Actions['stage.tab'] = el => {
  TrialState.tab = Number(el.dataset.idx);
  App.render();
};
Actions['stage.edit'] = el => {
  const c = Store.caseById(el.dataset.id);
  if (!c) return;
  const idx = Number(el.dataset.idx);
  const stages = caseStages(c);
  const s = stages[idx];
  if (!s) return;
  UI.form({
    title: `编辑基本信息 · ${s.level}`,
    wide: true,
    fields: [
      { key: 'level', label: '审级', type: 'select', options: ['一审','二审','再审','执行','仲裁','其他'] },
      { key: 'no', label: '案号', type: 'text', full: true, placeholder: '（2026）粤01民终XXXX号' },
      { key: 'court', label: '受理法院 / 机构', type: 'text' },
      { key: 'tribunal', label: '审判庭', type: 'text', placeholder: '如：民二庭' },
      { key: 'judge', label: '承办法官', type: 'text' },
      { key: 'judgePhone', label: '法官联系电话', type: 'text', placeholder: '如：020-8321-****' },
      { key: 'clerk', label: '书记员', type: 'text' },
      { key: 'clerkPhone', label: '书记员联系电话', type: 'text' },
      { key: 'filedAt', label: '立案 / 受理时间', type: 'date' },
      { key: 'note', label: '备注 / 要点', type: 'textarea', rows: 2, full: true }
    ],
    values: {
      level: s.level === '一审' ? s.level : (s.level || '二审'),
      no: s.no === '—' ? '' : s.no,
      court: s.court, tribunal: s.tribunal, judge: s.judge, judgePhone: s.judgePhone,
      clerk: s.clerk, clerkPhone: s.clerkPhone, filedAt: s.filedAt, note: s.note
    }
  }).then(v => {
    if (!v) return;
    if (idx === 0) {
      // 一审（主审级）：案号写回案件主字段，其余写入 trial
      c.no = v.no || c.no;
      c.trial = Object.assign({}, c.trial, v);
    } else {
      c.trials[idx - 1] = Object.assign({}, c.trials[idx - 1], v);
    }
    Store.save(); App.render(); UI.toast('基本信息已更新');
  });
};
Actions['stage.add'] = el => {
  const c = Store.caseById(el.dataset.id);
  if (!c) return;
  UI.form({
    title: '添加审级信息',
    wide: true,
    fields: [
      { key: 'level', label: '审级', type: 'select', options: ['二审','再审','执行','仲裁','其他'] },
      { key: 'no', label: '案号', type: 'text', full: true, placeholder: '（2026）粤01民终XXXX号' },
      { key: 'court', label: '受理法院 / 机构', type: 'text' },
      { key: 'tribunal', label: '审判庭', type: 'text', placeholder: '如：民二庭' },
      { key: 'judge', label: '承办法官', type: 'text' },
      { key: 'judgePhone', label: '法官联系电话', type: 'text' },
      { key: 'clerk', label: '书记员', type: 'text' },
      { key: 'clerkPhone', label: '书记员联系电话', type: 'text' },
      { key: 'filedAt', label: '立案 / 受理时间', type: 'date' },
      { key: 'note', label: '备注 / 要点', type: 'textarea', rows: 2, full: true }
    ],
    values: { level: '二审', filedAt: Store.today() }
  }).then(v => {
    if (!v) return;
    c.trials = c.trials || [];
    v.id = Store.uid('st');
    c.trials.push(v);
    TrialState.tab = c.trials.length; // 切到新增的审级
    Store.save(); App.render(); UI.toast('已添加「' + (v.level || '新审级') + '」信息');
  });
};
Actions['stage.del'] = el => {
  const c = Store.caseById(el.dataset.id);
  if (!c) return;
  const idx = Number(el.dataset.idx);
  if (idx <= 0) return;
  const s = caseStages(c)[idx];
  UI.confirm('删除审级信息', `确定删除「${s ? s.level : '该审级'}」的全部基本信息吗？此操作不可撤销。`, '确认删除', true).then(ok => {
    if (!ok) return;
    c.trials.splice(idx - 1, 1);
    TrialState.tab = 0;
    Store.save(); App.render(); UI.toast('已删除该审级信息');
  });
};

Actions['case.back'] = () => { location.hash = '#/cases'; };
Actions['case.progress.add'] = el => {
  const c = Store.caseById(el.dataset.id);
  if (!c) return;
  UI.form({
    title: '记录案件进展',
    cols: 1,
    fields: [
      { key: 'date', label: '日期', type: 'date', required: true },
      { key: 'text', label: '进展内容', type: 'textarea', rows: 3, required: true, placeholder: '例如：收到鉴定初稿，工程款核减至 172 万' }
    ],
    values: { date: Store.today() }
  }).then(v => {
    if (!v) return;
    c.progress = c.progress || [];
    c.progress.push(v);
    Store.save(); App.render(); UI.toast('进展已记录');
  });
};
Actions['case.toevent'] = el => { const c = Store.caseById(el.dataset.id); openEventForm(null, '', c ? c.id : ''); };
Actions['case.toexperience'] = el => {
  const c = Store.caseById(el.dataset.id);
  UI.form({
    title: '沉淀办案经验',
    cols: 1,
    fields: [
      { key: 'title', label: '经验标题', type: 'text', required: true, value: (c ? c.cause : '') + ' 办案要点' },
      { key: 'content', label: '内容', type: 'textarea', rows: 4, required: true },
      { key: 'tags', label: '标签（逗号分隔）', type: 'text' }
    ],
    values: { tags: c ? c.cause : '' }
  }).then(v => {
    if (!v) return;
    Store.add('experience', Object.assign({ type: '办案经验', date: Store.today() }, v));
    UI.toast('已存入经验素材库', '🧠');
  });
};
Actions['case.toachievement'] = el => {
  const c = Store.caseById(el.dataset.id);
  UI.form({
    title: '记录工作成果',
    cols: 1,
    fields: [
      { key: 'title', label: '成果', type: 'text', required: true, value: c ? c.name.slice(0, 30) : '' },
      { key: 'detail', label: '说明', type: 'textarea', rows: 2 }
    ]
  }).then(v => {
    if (!v) return;
    Store.add('achievements', Object.assign({ date: Store.today(), type: '案件推进' }, v));
    UI.toast('已记入工作成果', '🏆');
  });
};
