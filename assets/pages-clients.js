/* ==========================================================
   Page · 客户管理
   ========================================================== */
Pages.clients = {
  title: '客户管理',
  sub: '客户档案 · 分类 · 跟进',
  filter: '全部',

  render(){
    const db = Store.db;
    const cats = ['全部','意向','在办','已结','沉睡'];
    const f = this.filter;
    const list = db.clients.filter(c => f === '全部' || c.category === f);
    const countOf = cat => db.clients.filter(c => c.category === cat).length;

    return `<div class="page">
      <div class="page-head">
        <div>
          <div class="eyebrow">业务模块 · 客户</div>
          <h1>客户管理</h1>
          <p class="lede">共 <b>${db.clients.length}</b> 位客户，在办 <b>${countOf('在办')}</b>，意向待转化 <b>${countOf('意向')}</b>，沉睡可唤醒 <b>${countOf('沉睡')}</b>。</p>
        </div>
        <div class="head-actions"><button class="btn primary" data-act="client.new">＋ 新增客户</button></div>
      </div>

      <div class="filters">
        ${cats.map(c => `<div class="fchip ${f===c?'on':''}" data-act="client.filter" data-v="${c}">${c}${c!=='全部'?` · ${countOf(c)}`:''}</div>`).join('')}
      </div>

      <div class="case-grid">
        ${list.length ? list.map(c => {
          const cases = db.cases.filter(x => x.clientId === c.id);
          const last = c.followUps && c.followUps.length ? c.followUps[0] : null;
          return `<div class="mini-card" data-act="client.open" data-id="${c.id}">
            <div class="mc-top">
              <div class="avatar" style="width:30px;height:30px;font-size:12px">${UI.initials(c.name)}</div>
              <div class="grow"><div class="mc-title" style="font-size:13.5px">${UI.esc(c.name)}</div>
                <div class="sub">${c.type} · ${UI.esc(c.industry||'—')}</div></div>
              <span class="tag ${c.category==='在办'?'gold':(c.category==='意向'?'blue':(c.category==='已结'?'green':'grey'))}">${c.category}</span>
              <button class="row-act del" data-act="client.del" data-id="${c.id}" title="删除客户" style="color:#C79A88">✕</button>
            </div>
            <div class="mc-line"></div>
            <div style="font-size:12px;color:var(--ink-2);line-height:1.6">
              ${last ? `最近跟进：${UI.esc(last.text)}` : '暂无跟进记录'}
            </div>
            <div class="mc-meta">
              <span>来源 ${UI.esc(c.source)}</span>
              <span>案件 ${cases.length}</span>
              ${c.value ? `<span class="num">${UI.wan(c.value)}</span>` : ''}
            </div>
          </div>`;
        }).join('') : `<div class="empty"><div class="e-ico">👥</div>该分类下暂无客户</div>`}
      </div>
    </div>`;
  }
};

Actions['client.filter'] = el => { Pages.clients.filter = el.dataset.v; App.render(); };
Actions['client.open'] = el => { location.hash = '#/clients/' + el.dataset.id; };
Actions['client.new'] = () => openClientForm(null);
Actions['client.edit'] = el => { const c = Store.clientById(el.dataset.id); if (c) openClientForm(c); };
Actions['client.del'] = el => {
  const c = Store.clientById(el.dataset.id);
  if (!c) return;
  // 客户与案件已解耦：删除客户只解除关联，保留案件/收款/顾问等业务数据本身
  const nCase = Store.db.cases.filter(x => x.clientId === c.id).length;
  const nReceipt = Store.db.receipts.filter(x => x.clientId === c.id).length;
  const nAdv = Store.db.advisories.filter(x => x.clientId === c.id).length;
  const nPriv = (Store.db.private || []).filter(x => x.name === c.name).length;
  const extra = [nCase && `${nCase} 个案件`, nReceipt && `${nReceipt} 笔收款`, nAdv && `${nAdv} 家顾问`, nPriv && `${nPriv} 条私域记录`].filter(Boolean).join('、');
  const msg = `确定删除客户「${c.name}」吗？此操作不可撤销。` + (extra ? `\n关联的 ${extra} 将解除与客户的关系（业务记录本身会保留）。` : '');
  UI.confirm('删除客户', msg, '确认删除', true).then(ok => {
    if (!ok) return;
    Store.remove('clients', c.id);
    Store.db.cases.forEach(x => { if (x.clientId === c.id) x.clientId = ''; });
    Store.db.receipts.forEach(x => { if (x.clientId === c.id) x.clientId = ''; });
    Store.db.advisories.forEach(x => { if (x.clientId === c.id) x.clientId = ''; });
    Store.save();
    if (location.hash === '#/clients/' + c.id) location.hash = '#/clients';
    App.render(); UI.toast('客户已删除');
  });
};

function openClientForm(c){
  UI.form({
    title: c ? '编辑客户' : '新增客户',
    fields: [
      { key: 'name', label: '客户名称', type: 'text', required: true, full: true },
      { key: 'type', label: '类型', type: 'select', options: ['个人','企业'] },
      { key: 'category', label: '分类', type: 'select', options: ['意向','在办','已结','沉睡'] },
      { key: 'source', label: '来源渠道', type: 'select', options: ['老客户转介绍','同行推荐','小红书','视频号','公众号','朋友圈','商会活动','商会资源','抖音','其他'] },
      { key: 'industry', label: '行业 / 身份', type: 'text' },
      { key: 'contact', label: '联系人', type: 'text' },
      { key: 'phone', label: '电话', type: 'text' },
      { key: 'value', label: '累计创收（元）', type: 'number' },
      { key: 'note', label: '备注', type: 'textarea', rows: 2, full: true }
    ],
    values: c || { type: '个人', category: '意向', source: '老客户转介绍', since: Store.today() }
  }).then(v => {
    if (!v) return;
    if (c) { Object.assign(c, v); Store.save(); }
    else Store.add('clients', Object.assign({ id: Store.uid('cl'), since: Store.today(), followUps: [] }, v));
    App.render(); UI.toast(c ? '客户已更新' : '客户已创建');
  });
}

/* ---------- 客户详情 ---------- */
Pages.clientDetail = {
  title: '客户详情',
  render(id){
    const c = Store.clientById(id);
    if (!c) return `<div class="page"><div class="empty">客户不存在</div></div>`;
    const cases = Store.db.cases.filter(x => x.clientId === c.id);
    const receipts = Store.db.receipts.filter(r => r.clientId === c.id);
    const paid = receipts.reduce((s,r) => s + (r.paid||0), 0);
    const adv = Store.db.advisories.filter(a => a.clientId === c.id);

    return `<div class="page">
      <div class="page-head">
        <div>
          <div class="eyebrow"><span data-act="client.back" style="cursor:pointer">‹ 返回客户列表</span></div>
          <h1>${UI.esc(c.name)}</h1>
          <p class="lede">${c.type} · ${UI.esc(c.industry||'—')} · 来源 <b>${UI.esc(c.source)}</b> · 合作自 ${UI.dateCN(c.since)}</p>
        </div>
        <div class="head-actions">
          <button class="btn ghost" data-act="client.follow" data-id="${c.id}">＋ 跟进记录</button>
          <button class="btn ghost" data-act="client.stage" data-id="${c.id}">切换状态</button>
          <button class="btn primary" data-act="client.edit" data-id="${c.id}">编辑</button>
        </div>
      </div>

      <div class="stat-grid" style="margin-bottom:18px">
        <div class="stat gold"><div class="s-l">客户状态</div><div class="s-v" style="font-size:20px;font-family:var(--ff)">${c.category}</div>
          <div class="s-x">${c.category==='意向'?'需尽快推进委托':'持续服务中'}</div></div>
        <div class="stat"><div class="s-l">委托案件</div><div class="s-v">${cases.length}<small>件</small></div><div class="s-x">${cases.filter(x=>x.stage!=='已结案').length} 件在办</div></div>
        <div class="stat"><div class="s-l">累计已收</div><div class="s-v">${UI.wan(paid)}</div><div class="s-x">应收 ${UI.wan(receipts.reduce((s,r)=>s+(r.amount||0),0))}</div></div>
        <div class="stat"><div class="s-l">顾问关系</div><div class="s-v" style="font-size:19px;font-family:var(--ff)">${adv.length?'常年顾问':'—'}</div>
          <div class="s-x">${adv.length?UI.esc(adv[0].demand.slice(0,14)):'暂未签约顾问'}</div></div>
      </div>

      <div class="grid-2">
        <div class="stack">
          <div class="card">
            <div class="card-h"><h3><span class="dot"></span>跟进记录</h3>
              <span class="tail"><button class="btn quiet sm" data-act="client.follow" data-id="${c.id}">＋ 新增</button></span></div>
            ${c.followUps && c.followUps.length ? `<div class="timeline">
              ${c.followUps.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(f => `
                <div class="tl-item"><div class="tl-date">${f.date} · ${UI.relDay(f.date)}</div><div class="tl-text">${UI.esc(f.text)}</div></div>`).join('')}
            </div>` : `<div class="empty">还没有跟进记录，建议今天联系一次</div>`}
          </div>

          <div class="card">
            <div class="card-h"><h3><span class="dot"></span>委托案件</h3></div>
            ${cases.length ? `<table class="tbl"><thead><tr><th>案件</th><th>阶段</th><th class="right">标的</th></tr></thead>
              <tbody>${cases.map(x=>`<tr data-act="case.open" data-id="${x.id}" style="cursor:pointer">
                <td><div class="t-name">${UI.esc(x.name)}</div><div class="t-sub">${UI.esc(x.cause)}</div></td>
                <td><span class="tag ${x.stage==='已结案'?'green':'gold'}">${x.stage}</span></td>
                <td class="right num">${UI.wan(x.amount)}</td></tr>`).join('')}</tbody></table>`
              : `<div class="empty">暂无委托案件</div>`}
          </div>
        </div>

        <div class="stack">
          <div class="card">
            <div class="card-h"><h3><span class="dot"></span>客户档案</h3></div>
            <dl class="kv-list">
              <dt>客户类型</dt><dd>${c.type}</dd>
              <dt>联系人</dt><dd>${UI.esc(c.contact||'—')}</dd>
              <dt>电话</dt><dd class="num">${UI.esc(c.phone||'—')}</dd>
              <dt>行业</dt><dd>${UI.esc(c.industry||'—')}</dd>
              <dt>来源渠道</dt><dd>${UI.esc(c.source)}</dd>
              <dt>累计创收</dt><dd class="num">${UI.money(c.value||0)}</dd>
              <dt>备注</dt><dd style="color:var(--ink-2)">${UI.esc(c.note||'—')}</dd>
            </dl>
          </div>
          <div class="card">
            <div class="card-h"><h3><span class="dot"></span>收款记录</h3><span class="tail">${receipts.length} 笔</span></div>
            ${receipts.length ? receipts.map(r=>`
              <div class="row" style="padding:7px 0;font-size:12.5px;border-bottom:1px dashed var(--line-2)">
                <span class="tag grey">${r.kind}</span>
                <span class="grow sub">${UI.dateCN(r.date)}</span>
                <b class="num">${UI.money(r.paid)}</b>
                <span class="tag ${r.status==='已收'?'green':(r.status==='部分'?'gold':'red')}">${r.status}</span>
              </div>`).join('') : `<div class="empty">暂无收款</div>`}
          </div>
          <div class="card">
            <div class="card-h"><h3><span class="dot"></span>关系经营</h3></div>
            <button class="btn ghost block" style="margin-bottom:8px" data-act="client.tocase" data-id="${c.id}">⚖️ 为该客户新建案件</button>
            <button class="btn ghost block" style="margin-bottom:8px" data-act="client.toprivate" data-id="${c.id}">💬 加入私域维护清单</button>
            <button class="btn ghost block" data-act="client.toadvisory" data-id="${c.id}">🏢 转为顾问单位</button>
          </div>
        </div>
      </div>
    </div>`;
  }
};

Actions['client.back'] = () => { location.hash = '#/clients'; };
Actions['client.follow'] = el => {
  const c = Store.clientById(el.dataset.id);
  if (!c) return;
  UI.form({
    title: '记录跟进',
    cols: 1,
    fields: [
      { key: 'date', label: '日期', type: 'date', required: true },
      { key: 'text', label: '沟通内容', type: 'textarea', rows: 3, required: true, placeholder: '客户说了什么、你判断什么、下一步做什么' }
    ],
    values: { date: Store.today() }
  }).then(v => {
    if (!v) return;
    c.followUps = c.followUps || [];
    c.followUps.unshift(v); Store.save(); App.render(); UI.toast('跟进已记录');
  });
};
Actions['client.stage'] = el => {
  const c = Store.clientById(el.dataset.id);
  if (!c) return;
  UI.form({
    title: '切换客户状态',
    cols: 1,
    fields: [{ key: 'category', label: '状态', type: 'select', options: ['意向','在办','已结','沉睡'] }],
    values: { category: c.category }
  }).then(v => {
    if (!v) return;
    c.category = v.category; Store.save(); App.render(); UI.toast('状态已更新为「' + v.category + '」');
  });
};
Actions['client.tocase'] = el => {
  const c = Store.clientById(el.dataset.id);
  UI.form({
    title: '为该客户新建案件',
    cols: 1,
    fields: [
      { key: 'name', label: '案件名称', type: 'text', required: true, value: (c ? c.name : '') + ' ' },
      { key: 'cause', label: '案由', type: 'text', required: true },
      { key: 'amount', label: '标的额（元）', type: 'number' }
    ]
  }).then(v => {
    if (!v) return;
    Store.add('cases', { id: Store.uid('c'), no: '', name: v.name, type: '民商事诉讼', cause: v.cause, partyA: c.name, partyB: '', amount: v.amount || 0, court: '', filedAt: Store.today(), stage: '立案准备', clientId: c.id, owner: Store.profile.name, nextAction: '', deadline: '', progress: [] });
    UI.toast('案件已创建'); location.hash = '#/cases';
  });
};
Actions['client.toprivate'] = el => {
  const c = Store.clientById(el.dataset.id);
  Store.add('private', { date: Store.today(), name: c.name, type: '老客户', note: '加入常态化维护：每月一次问候 + 季度一次风险提示', next: Store.iso(30) });
  UI.toast('已加入私域维护清单', '💬');
};
Actions['client.toadvisory'] = el => {
  const c = Store.clientById(el.dataset.id);
  UI.form({
    title: '转为顾问单位',
    cols: 1,
    fields: [
      { key: 'name', label: '单位名称', type: 'text', required: true, value: c.name },
      { key: 'industry', label: '行业', type: 'text', value: c.industry || '' },
      { key: 'demand', label: '法律服务需求', type: 'textarea', rows: 2, placeholder: '合同审查、劳动用工、应收账款等' },
      { key: 'fee', label: '年度顾问费（元）', type: 'number', value: 36000 },
      { key: 'end', label: '服务到期日', type: 'date', value: Store.iso(365) }
    ]
  }).then(v => {
    if (!v) return;
    Store.add('advisories', Object.assign({ id: Store.uid('a'), clientId: c.id, start: Store.today(), contact: c.contact || '', phone: c.phone || '', services: [] }, v));
    UI.toast('已建立顾问单位档案', '🏢'); location.hash = '#/advisory';
  });
};
