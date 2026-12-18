/* ==========================================================
   Page · 顾问单位管理（含年度服务报告一键导出）
   ========================================================== */
const SVC_TYPES = ['咨询','合同审查','合同起草','法律培训','专项咨询','律师函','会议','其他'];
const SVC_COLOR = { '咨询':'#B4914E','合同审查':'#54748A','合同起草':'#5F7F5B','法律培训':'#7E6A8E','专项咨询':'#C08A6E','律师函':'#8C7A5B','会议':'#94A98F','其他':'#9E9281' };

Pages.advisory = {
  title: '顾问单位管理',
  sub: '常年顾问客户 · 服务记录 · 年度报告',
  render(){
    const list = Store.db.advisories.slice();
    const year = new Date().getFullYear();
    const totalFee = list.reduce((s,a)=>s+(a.fee||0),0);
    const totalSvc = list.reduce((s,a)=>s+a.services.length,0);
    const totalHours = list.reduce((s,a)=>s+a.services.reduce((t,x)=>t+(x.duration||0),0),0);

    return `<div class="page">
      <div class="page-head">
        <div>
          <div class="eyebrow">业务模块 · 常年顾问</div>
          <h1>顾问单位管理</h1>
          <p class="lede">在服务 <b>${list.filter(a=>UI.daysUntil(a.end)>=0).length}</b> 家，年度顾问费合计 <b>${UI.money(totalFee)}</b>，累计服务 <b>${totalSvc}</b> 次 / <b>${totalHours.toFixed(1)}</b> 小时。</p>
        </div>
        <div class="head-actions"><button class="btn primary" data-act="advisory.new">＋ 新增顾问单位</button></div>
      </div>

      <div class="stat-grid" style="margin-bottom:20px">
        <div class="stat gold"><div class="s-l">顾问单位</div><div class="s-v">${list.length}<small>家</small></div><div class="s-x">年度费 ${UI.wan(totalFee)}</div></div>
        <div class="stat"><div class="s-l">服务总次数</div><div class="s-v">${totalSvc}<small>次</small></div><div class="s-x">含咨询 / 合同 / 培训</div></div>
        <div class="stat"><div class="s-l">累计服务时长</div><div class="s-v">${totalHours.toFixed(1)}<small>小时</small></div><div class="s-x">平均每家 ${(totalHours/Math.max(1,list.length)).toFixed(1)} 小时</div></div>
        <div class="stat"><div class="s-l">60 日内到期</div><div class="s-v">${list.filter(a=>{const n=UI.daysUntil(a.end);return n>=0&&n<=60;}).length}<small>家</small></div><div class="s-x">需提前启动续约</div></div>
      </div>

      <div class="case-grid">
        ${list.map(a => {
          const n = UI.daysUntil(a.end);
          const hours = a.services.reduce((t,x)=>t+(x.duration||0),0);
          const thisYear = a.services.filter(s => s.date.startsWith(String(year))).length;
          return `<div class="mini-card" data-act="advisory.open" data-id="${a.id}">
            <div class="mc-top">
              <div class="avatar" style="width:30px;height:30px;font-size:12px;background:linear-gradient(145deg,#E3EADF,#CBD9C6);color:#4D6749">${UI.initials(a.name)}</div>
              <div class="grow"><div class="mc-title" style="font-size:13.5px">${UI.esc(a.name)}</div>
                <div class="sub">${UI.esc(a.industry)}</div></div>
              <span class="tag ${n<0?'red':(n<=60?'gold':'green')}">${n<0?'已到期':(n<=60?n+' 天后到期':'服务中')}</span>
            </div>
            <div class="mc-line"></div>
            <div style="font-size:12px;color:var(--ink-2);line-height:1.6;height:38px;overflow:hidden">${UI.esc(a.demand)}</div>
            <div class="mc-meta">
              <span>本年度 ${thisYear} 次</span>
              <span>累计 ${a.services.length} 次 / ${hours.toFixed(1)}h</span>
              <span class="num">${UI.wan(a.fee)}/年</span>
            </div>
            <div class="row mt8" style="gap:6px">
              <div class="progress"><i style="width:${Math.min(100, (a.services.length/20)*100)}%"></i></div>
              <button class="btn quiet sm" data-act="advisory.report" data-id="${a.id}">导出年报</button>
              <button class="row-act del" data-act="advisory.del" data-id="${a.id}" title="删除顾问单位" style="color:#C79A88">✕</button>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>`;
  }
};

Actions['advisory.open'] = el => { location.hash = '#/advisory/' + el.dataset.id; };
Actions['advisory.del'] = el => {
  const a = Store.advisoryById(el.dataset.id);
  if (!a) return;
  const nSvc = a.services ? a.services.length : 0;
  const msg = `确定删除顾问单位「${a.name}」吗？此操作不可撤销。` + (nSvc ? `\n其 ${nSvc} 条服务记录将一并删除。` : '');
  UI.confirm('删除顾问单位', msg, '确认删除', true).then(ok => {
    if (!ok) return;
    Store.remove('advisories', a.id);
    if (location.hash === '#/advisory/' + a.id) location.hash = '#/advisory';
    App.render(); UI.toast('顾问单位已删除');
  });
};
Actions['advisory.new'] = () => {
  const clients = Store.db.clients.map(x => ({ value: x.id, label: x.name }));
  UI.form({
    title: '新增顾问单位',
    fields: [
      { key: 'name', label: '单位名称', type: 'text', required: true, full: true },
      { key: 'industry', label: '行业', type: 'text' },
      { key: 'fee', label: '年度顾问费（元）', type: 'number' },
      { key: 'start', label: '服务起始日', type: 'date' },
      { key: 'end', label: '服务到期日', type: 'date' },
      { key: 'contact', label: '对接人', type: 'text' },
      { key: 'phone', label: '电话', type: 'text' },
      { key: 'clientId', label: '关联客户档案', type: 'select', options: [{value:'',label:'不关联'}].concat(clients) },
      { key: 'demand', label: '法律服务需求', type: 'textarea', rows: 2, full: true }
    ],
    values: { start: Store.today(), end: Store.iso(365), fee: 36000 }
  }).then(v => {
    if (!v) return;
    Store.add('advisories', Object.assign({ id: Store.uid('a'), services: [] }, v));
    App.render(); UI.toast('顾问单位已建立');
  });
};

/* ---------- 顾问单位详情 ---------- */
Pages.advisoryDetail = {
  title: '顾问单位详情',
  render(id){
    const a = Store.advisoryById(id);
    if (!a) return `<div class="page"><div class="empty">顾问单位不存在</div></div>`;
    const year = new Date().getFullYear();
    const yearSvc = a.services.filter(s => s.date.startsWith(String(year)));
    const hours = a.services.reduce((t,x)=>t+(x.duration||0),0);
    const yearHours = yearSvc.reduce((t,x)=>t+(x.duration||0),0);
    const n = UI.daysUntil(a.end);
    const byType = {};
    a.services.forEach(s => { byType[s.type] = (byType[s.type]||0) + 1; });
    const months = Array.from({length:12}, (_,i) => String(i+1).padStart(2,'0'));
    const monthVals = months.map(m => a.services.filter(s => s.date.slice(5,7) === m).reduce((t,x)=>t+(x.duration||0),0));

    return `<div class="page">
      <div class="page-head">
        <div>
          <div class="eyebrow"><span data-act="advisory.back" style="cursor:pointer">‹ 返回顾问单位</span></div>
          <h1>${UI.esc(a.name)}</h1>
          <p class="lede">${UI.esc(a.industry)} · 顾问期 ${a.start} 至 ${a.end} ${n<0?'（已到期）':`（剩余 ${n} 天）`}</p>
        </div>
        <div class="head-actions">
          <button class="btn ghost" data-act="advisory.svc.add" data-id="${a.id}">＋ 服务记录</button>
          <button class="btn ghost" data-act="advisory.edit" data-id="${a.id}">编辑资料</button>
          <button class="btn primary" data-act="advisory.report" data-id="${a.id}">📄 导出年度报告</button>
        </div>
      </div>

      <div class="adv-hero" style="margin-bottom:18px">
        <div style="min-width:220px">
          <div class="sub">常年法律顾问</div>
          <h2 style="margin-top:4px">${UI.esc(a.contact||'—')}</h2>
          <div class="sub">${UI.esc(a.phone||'')}</div>
          <div class="row mt8" style="gap:6px">
            <span class="tag ${n<0?'red':'green'}">${n<0?'合同已到期':'服务中'}</span>
            <span class="tag">年费 ${UI.money(a.fee)}</span>
          </div>
        </div>
        <div class="adv-kpis">
          <div class="adv-kpi"><div class="k-l">服务总次数</div><div class="k-v">${a.services.length}<small> 次</small></div></div>
          <div class="adv-kpi"><div class="k-l">本年度次数</div><div class="k-v">${yearSvc.length}<small> 次</small></div></div>
          <div class="adv-kpi"><div class="k-l">累计时长</div><div class="k-v">${hours.toFixed(1)}<small> h</small></div></div>
          <div class="adv-kpi"><div class="k-l">服务价值/小时</div><div class="k-v">${hours ? UI.wan(Math.round(a.fee/hours)) : '—'}</div></div>
        </div>
      </div>

      <div class="grid-2">
        <div class="stack">
          <div class="card">
            <div class="card-h"><h3><span class="dot"></span>客户服务记录</h3>
              <span class="tail">时长可直接点击修改 · 共 ${a.services.length} 条</span></div>
            ${a.services.length ? a.services.slice().sort((x,y)=>y.date.localeCompare(x.date)).map(s => `
              <div class="svc-row">
                <span class="tag" style="background:${(SVC_COLOR[s.type]||'#9E9281')}18;color:${SVC_COLOR[s.type]||'#9E9281'}">${s.type}</span>
                <div class="grow"><div style="font-size:12.8px;line-height:1.55">${UI.esc(s.content)}</div>
                  <div class="sub">${s.date} · ${UI.relDay(s.date)} · 承办 ${UI.esc(s.by||'叶萌')}</div></div>
                <div class="dur-edit" data-act="advisory.svc.dur" data-id="${a.id}" data-sid="${s.id}">${(s.duration||0).toFixed(1)} h</div>
                <button class="btn quiet sm" data-act="advisory.svc.del" data-id="${a.id}" data-sid="${s.id}">删除</button>
              </div>`).join('')
              : `<div class="empty">还没有服务记录，点右上角添加一条</div>`}
          </div>

          <div class="card">
            <div class="card-h"><h3><span class="dot"></span>服务类型分布</h3></div>
            <div class="grid-2" style="gap:18px">
              <div>${Charts.hbars(Object.keys(byType).map(k => ({ label: k, value: byType[k], unit: ' 次' })))}</div>
              <div class="row" style="justify-content:center">${Charts.donut({ items: Object.keys(byType).map((k,i)=>({ label:k, value:byType[k], color: Object.values(SVC_COLOR)[i%8] })), size:150 })}</div>
            </div>
          </div>
        </div>

        <div class="stack">
          <div class="card">
            <div class="card-h"><h3><span class="dot"></span>顾问资料</h3></div>
            <dl class="kv-list">
              <dt>单位名称</dt><dd>${UI.esc(a.name)}</dd>
              <dt>行业</dt><dd>${UI.esc(a.industry)}</dd>
              <dt>服务期限</dt><dd>${a.start} — ${a.end}</dd>
              <dt>年度顾问费</dt><dd class="num">${UI.money(a.fee)}</dd>
              <dt>对接人</dt><dd>${UI.esc(a.contact||'—')}</dd>
              <dt>电话</dt><dd class="num">${UI.esc(a.phone||'—')}</dd>
              <dt>服务需求</dt><dd style="color:var(--ink-2);line-height:1.7">${UI.esc(a.demand)}</dd>
            </dl>
          </div>

          <div class="card">
            <div class="card-h"><h3><span class="dot"></span>${year} 年服务时长分布</h3><span class="tail">小时</span></div>
            ${Charts.bars({ labels: months.map(m=>Number(m)+'月'), values: monthVals, height: 150 })}
          </div>

          <div class="card">
            <div class="card-h"><h3><span class="dot"></span>年度报告</h3></div>
            <p class="sub" style="line-height:1.7;margin-bottom:12px">一键生成《${year} 年度法律服务工作报告》，含服务次数、累计时长、服务内容汇总，可直接打印或另存为 PDF 发给客户。</p>
            <button class="btn primary block" data-act="advisory.report" data-id="${a.id}">📄 生成并导出年度报告</button>
          </div>
        </div>
      </div>
    </div>`;
  }
};

Actions['advisory.back'] = () => { location.hash = '#/advisory'; };
Actions['advisory.edit'] = el => {
  const a = Store.advisoryById(el.dataset.id);
  if (!a) return;
  UI.form({
    title: '编辑顾问单位资料',
    fields: [
      { key: 'name', label: '单位名称', type: 'text', required: true, full: true },
      { key: 'industry', label: '行业', type: 'text' },
      { key: 'fee', label: '年度顾问费（元）', type: 'number' },
      { key: 'start', label: '服务起始日', type: 'date' },
      { key: 'end', label: '服务到期日', type: 'date' },
      { key: 'contact', label: '对接人', type: 'text' },
      { key: 'phone', label: '电话', type: 'text' },
      { key: 'demand', label: '法律服务需求', type: 'textarea', rows: 2, full: true }
    ],
    values: a
  }).then(v => {
    if (!v) return;
    Object.assign(a, v); Store.save(); App.render(); UI.toast('资料已更新');
  });
};
Actions['advisory.svc.add'] = el => {
  const a = Store.advisoryById(el.dataset.id);
  if (!a) return;
  UI.form({
    title: '添加服务记录',
    fields: [
      { key: 'date', label: '服务日期', type: 'date', required: true },
      { key: 'type', label: '服务类型', type: 'select', options: SVC_TYPES },
      { key: 'duration', label: '服务时长（小时）', type: 'number', step: '0.5', required: true },
      { key: 'by', label: '承办人', type: 'text' },
      { key: 'content', label: '服务内容', type: 'textarea', rows: 3, required: true, full: true, placeholder: '例如：审查《技术服务合同》，修改数据合规与违约责任条款' }
    ],
    values: { date: Store.today(), type: '合同审查', duration: 1.5, by: Store.profile.name }
  }).then(v => {
    if (!v) return;
    a.services.push(Object.assign({ id: Store.uid('s') }, v));
    Store.save(); App.render(); UI.toast('服务记录已添加');
  });
};
Actions['advisory.svc.dur'] = el => {
  const a = Store.advisoryById(el.dataset.id);
  const s = a && a.services.find(x => x.id === el.dataset.sid);
  if (!s) return;
  UI.form({
    title: '修改服务时长',
    cols: 1,
    fields: [{ key: 'duration', label: '时长（小时）', type: 'number', step: '0.5', required: true }],
    values: { duration: s.duration }
  }).then(v => {
    if (!v) return;
    s.duration = v.duration; Store.save(); App.render(); UI.toast('时长已更新');
  });
};
Actions['advisory.svc.del'] = el => {
  const a = Store.advisoryById(el.dataset.id);
  if (!a) return;
  UI.remove = null;
  const i = a.services.findIndex(x => x.id === el.dataset.sid);
  if (i > -1) { a.services.splice(i, 1); Store.save(); App.render(); UI.toast('已删除'); }
};

/* ---------- 年度服务报告 ---------- */
Actions['advisory.report'] = el => {
  const a = Store.advisoryById(el.dataset.id);
  if (!a) return;
  const year = new Date().getFullYear();
  const list = a.services.slice().sort((x,y)=>x.date.localeCompare(y.date));
  const yearList = list.filter(s => s.date.startsWith(String(year)));
  const hours = list.reduce((t,x)=>t+(x.duration||0),0);
  const yearHours = yearList.reduce((t,x)=>t+(x.duration||0),0);
  const byType = {};
  yearList.forEach(s => {
    byType[s.type] = byType[s.type] || { n: 0, h: 0 };
    byType[s.type].n++; byType[s.type].h += (s.duration || 0);
  });
  const top = Object.keys(byType).sort((x,y)=>byType[y].n-byType[x].n).slice(0,3).map(k=>k).join('、');

  const sheet = `
    <div class="report-actions">
      <button class="btn ghost" data-act="report.close">关闭</button>
      <button class="btn primary" data-act="report.print">🖨 打印 / 另存为 PDF</button>
    </div>
    <div class="report-sheet">
      <h1>${year} 年度法律服务工作报告</h1>
      <div class="r-sub">${UI.esc(a.name)} · 常年法律顾问服务</div>

      <h2>一、服务概况</h2>
      <div class="r-kv">
        <div><span>服务总次数</span><b>${list.length} 次</b></div>
        <div><span>本年度次数</span><b>${yearList.length} 次</b></div>
        <div><span>累计服务时长</span><b>${hours.toFixed(1)} h</b></div>
        <div><span>本年度时长</span><b>${yearHours.toFixed(1)} h</b></div>
      </div>
      <p style="font-size:12.5px;line-height:1.9;color:#4A4137;margin-top:10px">
        贵司与本人于 ${a.start} 建立常年法律顾问关系，服务范围包括：${UI.esc(a.demand)}。
        ${year} 年度本人共为贵司提供法律服务 ${yearList.length} 次，累计投入 ${yearHours.toFixed(1)} 小时${top?`，其中以${top}为主`:''}。
      </p>

      <h2>二、服务类型统计</h2>
      <table>
        <thead><tr><th style="width:30%">服务类型</th><th style="width:20%">次数</th><th style="width:20%">时长（h）</th><th>占比</th></tr></thead>
        <tbody>
        ${Object.keys(byType).length ? Object.keys(byType).map(k => `<tr>
          <td>${k}</td><td>${byType[k].n}</td><td>${byType[k].h.toFixed(1)}</td>
          <td>${Math.round(byType[k].n / Math.max(1, yearList.length) * 100)}%</td></tr>`).join('')
          : `<tr><td colspan="4">本年度暂无服务记录</td></tr>`}
        </tbody>
      </table>

      <h2>三、服务内容明细</h2>
      <table>
        <thead><tr><th style="width:14%">日期</th><th style="width:14%">类型</th><th>服务内容</th><th style="width:10%">时长</th></tr></thead>
        <tbody>
        ${list.length ? list.map(s => `<tr><td>${s.date}</td><td>${s.type}</td><td>${UI.esc(s.content)}</td><td>${(s.duration||0).toFixed(1)} h</td></tr>`).join('')
          : `<tr><td colspan="4">暂无记录</td></tr>`}
        </tbody>
      </table>

      <h2>四、下一年度服务建议</h2>
      <p style="font-size:12.5px;line-height:1.9;color:#4A4137">
        1. 继续完善合同模板库，将高频合同标准化，缩短审查周期；<br>
        2. 每季度开展一次面向业务部门的合规培训，降低前端签约风险；<br>
        3. 建立应收账款台账与催收机制，重点客户按月对账；<br>
        4. 如涉及新业务模式，建议在业务落地前完成合规评估。
      </p>

      <div class="r-sign">
        <div>服务律师：叶萌</div>
        <div>日期：${year} 年 &nbsp;&nbsp; 月 &nbsp;&nbsp; 日</div>
      </div>
    </div>`;

  const layer = document.createElement('div');
  layer.className = 'report-layer on';
  layer.innerHTML = sheet;
  document.body.appendChild(layer);
  const close = () => { layer.remove(); document.body.classList.remove('report-print'); };
  layer.querySelector('[data-act="report.close"]').onclick = close;
  layer.querySelector('[data-act="report.print"]').onclick = () => {
    document.body.classList.add('report-print');
    setTimeout(() => { window.print(); setTimeout(() => document.body.classList.remove('report-print'), 500); }, 60);
  };
};
