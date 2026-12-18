/* ==========================================================
   Page · 收款管理 + 财务统计
   ========================================================== */
Pages.receipts = {
  title: '收款管理',
  sub: '委托费 / 顾问费 / 风险代理费',
  filter: '全部',

  render(){
    const db = Store.db;
    const all = db.receipts;
    const total = all.reduce((s,r)=>s+(r.amount||0),0);
    const paid = all.reduce((s,r)=>s+(r.paid||0),0);
    const owed = total - paid;
    const monthKey = Store.today().slice(0,7);
    const monthPaid = all.filter(r=>(r.date||'').startsWith(monthKey)).reduce((s,r)=>s+(r.paid||0),0);
    const f = this.filter;
    const list = all.filter(r => f === '全部' || r.status === f).slice().sort((a,b)=>b.date.localeCompare(a.date));

    return `<div class="page">
      <div class="page-head">
        <div>
          <div class="eyebrow">业务模块 · 收款</div>
          <h1>收款管理</h1>
          <p class="lede">累计签约 <b>${UI.money(total)}</b>，已收 <b>${UI.money(paid)}</b>，未收 <b style="color:#B4573F">${UI.money(owed)}</b>。</p>
        </div>
        <div class="head-actions"><button class="btn primary" data-act="receipt.new">＋ 新增收款记录</button></div>
      </div>

      <div class="stat-grid" style="margin-bottom:20px">
        <div class="stat gold"><div class="s-l">累计已收</div><div class="s-v">${UI.wan(paid)}</div><div class="s-x">签约总额 ${UI.wan(total)}</div></div>
        <div class="stat"><div class="s-l">本月已收</div><div class="s-v">${UI.wan(monthPaid)}</div><div class="s-x">${monthKey.replace('-',' 年 ')} 月</div></div>
        <div class="stat"><div class="s-l">未收 / 应收</div><div class="s-v" style="color:#B4573F">${UI.wan(owed)}</div><div class="s-x">${all.filter(r=>r.paid<r.amount).length} 笔待收</div></div>
        <div class="stat"><div class="s-l">回款率</div><div class="s-v">${total?Math.round(paid/total*100):0}<small>%</small></div><div class="s-x">已收 / 签约总额</div></div>
      </div>

      <div class="filters">
        ${['全部','已收','部分','未收'].map(s => `<div class="fchip ${f===s?'on':''}" data-act="receipt.filter" data-v="${s}">${s}${s!=='全部'?` · ${all.filter(r=>r.status===s).length}`:''}</div>`).join('')}
      </div>

      <div class="card flush" style="overflow:hidden"><div class="scroll-x">
        <table class="tbl">
          <thead><tr><th>客户 / 案件</th><th>费用类型</th><th class="right">金额</th><th class="right">已收</th><th class="right">未收</th><th>状态</th><th>日期</th><th style="width:110px" class="right">操作</th></tr></thead>
          <tbody>
          ${list.length ? list.map(r => {
            const c = Store.clientById(r.clientId);
            const cs = r.caseId ? Store.caseById(r.caseId) : null;
            return `<tr>
              <td><div class="t-name">${UI.esc(c ? c.name : '—')}</div><div class="t-sub">${UI.esc(cs ? cs.name : '（非案件收入）')}</div></td>
              <td><span class="tag grey">${r.kind}</span></td>
              <td class="right num">${UI.money(r.amount)}</td>
              <td class="right num" style="color:#5F7F5B">${UI.money(r.paid)}</td>
              <td class="right num" style="color:${r.paid<r.amount?'#B4573F':'var(--ink-3)'}">${UI.money(Math.max(0,r.amount-r.paid))}</td>
              <td><span class="tag ${r.status==='已收'?'green':(r.status==='部分'?'gold':'red')}">${r.status}</span></td>
              <td class="sub num">${r.date}</td>
              <td class="right" style="white-space:nowrap">${r.paid<r.amount?`<button class="btn quiet sm" data-act="receipt.pay" data-id="${r.id}">收款</button>`:`<button class="btn quiet sm" data-act="receipt.edit" data-id="${r.id}">编辑</button>`}
                <button class="row-act del" data-act="receipt.del" data-id="${r.id}" title="删除收款记录" style="color:#C79A88">✕</button></td>
            </tr>`;
          }).join('') : `<tr><td colspan="8"><div class="empty">暂无记录</div></td></tr>`}
          </tbody>
        </table>
      </div></div>
    </div>`;
  }
};

Actions['receipt.filter'] = el => { Pages.receipts.filter = el.dataset.v; App.render(); };
Actions['receipt.del'] = el => {
  const r = Store.db.receipts.find(x => x.id === el.dataset.id);
  if (!r) return;
  const who = (Store.clientById(r.clientId) || {}).name || '该客户';
  UI.confirm('删除收款记录', `确定删除「${who}」的这笔 ${UI.money(r.amount)} 收款记录吗？此操作不可撤销。\n删除后财务统计与案件已收金额会同步更新。`, '确认删除', true).then(ok => {
    if (!ok) return;
    Store.remove('receipts', r.id);
    App.render(); UI.toast('收款记录已删除');
  });
};
Actions['receipt.new'] = () => {
  const db = Store.db;
  UI.form({
    title: '新增收款记录',
    fields: [
      { key: 'clientId', label: '客户', type: 'select', options: db.clients.map(c=>({value:c.id,label:c.name})) },
      { key: 'caseId', label: '关联案件', type: 'select', options: [{value:'',label:'不关联'}].concat(db.cases.map(c=>({value:c.id,label:c.name.slice(0,22)}))) },
      { key: 'kind', label: '费用类型', type: 'select', options: ['委托费','顾问费','风险代理费','其他'] },
      { key: 'amount', label: '金额（元）', type: 'number', required: true },
      { key: 'paid', label: '已收金额（元）', type: 'number' },
      { key: 'date', label: '日期', type: 'date', required: true },
      { key: 'status', label: '状态', type: 'select', options: ['已收','部分','未收'] },
      { key: 'note', label: '备注', type: 'text', full: true }
    ],
    values: { date: Store.today(), kind: '委托费', status: '未收', paid: 0 }
  }).then(v => {
    if (!v) return;
    if (v.paid >= v.amount) v.status = '已收'; else if (v.paid > 0) v.status = '部分'; else v.status = '未收';
    Store.add('receipts', Object.assign({ id: Store.uid('r') }, v));
    App.render(); UI.toast('收款记录已添加');
  });
};
Actions['receipt.edit'] = el => {
  const r = Store.db.receipts.find(x => x.id === el.dataset.id);
  if (!r) return;
  UI.form({
    title: '编辑收款记录',
    cols: 1,
    fields: [
      { key: 'amount', label: '金额（元）', type: 'number', required: true },
      { key: 'paid', label: '已收（元）', type: 'number' },
      { key: 'note', label: '备注', type: 'text' }
    ],
    values: r
  }).then(v => {
    if (!v) return;
    Object.assign(r, v);
    r.status = r.paid >= r.amount ? '已收' : (r.paid > 0 ? '部分' : '未收');
    Store.save(); App.render(); UI.toast('已更新');
  });
};
Actions['receipt.pay'] = el => {
  const r = Store.db.receipts.find(x => x.id === el.dataset.id);
  if (!r) return;
  UI.form({
    title: '登记收款',
    cols: 1,
    fields: [{ key: 'add', label: `本次收款金额（未收 ${UI.money(r.amount - r.paid)}）`, type: 'number', required: true, value: r.amount - r.paid }]
  }).then(v => {
    if (!v) return;
    r.paid = Math.min(r.amount, r.paid + Number(v.add || 0));
    r.status = r.paid >= r.amount ? '已收' : '部分';
    Store.save(); App.render();
    Store.add('achievements', { date: Store.today(), title: `收到 ${v.add} 元（${r.kind}）`, detail: (Store.clientById(r.clientId)||{}).name || '', type: '收款' });
    UI.toast('收款已登记', '💰');
  });
};

/* ================= 财务统计 ================= */
Pages.finance = {
  title: '财务统计',
  sub: '收入 · 支出 · 毛利',
  render(){
    const db = Store.db;
    const income = db.receipts.reduce((s,r)=>s+(r.paid||0),0);
    const expense = db.expenses.reduce((s,x)=>s+(x.amount||0),0);
    const profit = income - expense;
    const margin = income ? Math.round(profit / income * 100) : 0;

    // 近 6 个月
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--){
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`);
    }
    const incomeByMonth = months.map(m => db.receipts.filter(r => (r.date||'').startsWith(m)).reduce((s,r)=>s+(r.paid||0),0));
    const expenseByMonth = months.map(m => db.expenses.filter(x => (x.date||'').startsWith(m)).reduce((s,x)=>s+(x.amount||0),0));

    const byKind = {};
    db.receipts.forEach(r => { byKind[r.kind] = (byKind[r.kind]||0) + (r.paid||0); });
    const byCat = {};
    db.expenses.forEach(x => { byCat[x.category] = (byCat[x.category]||0) + x.amount; });
    const byClient = {};
    db.receipts.forEach(r => {
      const n = (Store.clientById(r.clientId) || {}).name || '其他';
      byClient[n] = (byClient[n] || 0) + (r.paid || 0);
    });

    const entries = db.receipts.filter(r=>r.paid>0).map(r => ({ date: r.date, type: '收入', item: (Store.clientById(r.clientId)||{}).name || '—', cat: r.kind, amount: r.paid, sign: 1 }))
      .concat(db.expenses.map(x => ({ date: x.date, type: '支出', item: x.item, cat: x.category, amount: x.amount, sign: -1 })))
      .sort((a,b)=>b.date.localeCompare(a.date)).slice(0, 14);

    return `<div class="page">
      <div class="page-head">
        <div>
          <div class="eyebrow">业务模块 · 财务</div>
          <h1>财务统计</h1>
          <p class="lede">累计收入 <b>${UI.money(income)}</b>，支出 <b>${UI.money(expense)}</b>，毛利 <b>${UI.money(profit)}</b>（毛利率 ${margin}%）。</p>
        </div>
        <div class="head-actions"><button class="btn primary" data-act="expense.new">＋ 记录支出</button></div>
      </div>

      <div class="stat-grid" style="margin-bottom:18px">
        <div class="stat gold"><div class="s-l">总收入</div><div class="s-v">${UI.wan(income)}</div><div class="s-x">按已收金额统计</div></div>
        <div class="stat"><div class="s-l">总支出</div><div class="s-v">${UI.wan(expense)}</div><div class="s-x">管理费 / 人力 / 办公</div></div>
        <div class="stat"><div class="s-l">毛利</div><div class="s-v" style="color:#5F7F5B">${UI.wan(profit)}</div><div class="s-x">收入 − 支出</div></div>
        <div class="stat"><div class="s-l">毛利率</div><div class="s-v">${margin}<small>%</small></div><div class="s-x">${margin>=60?'结构健康':'关注成本占比'}</div></div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-h"><h3><span class="dot"></span>近 6 个月收入</h3><span class="tail">元</span></div>
          ${Charts.bars({ labels: months.map(m=>Number(m.slice(5))+'月'), values: incomeByMonth, height: 180 })}
        </div>
        <div class="card">
          <div class="card-h"><h3><span class="dot"></span>近 6 个月支出</h3><span class="tail">元</span></div>
          ${Charts.bars({ labels: months.map(m=>Number(m.slice(5))+'月'), values: expenseByMonth, height: 180, color: '#B7A78C' })}
        </div>
      </div>

      <div class="grid-2 mt18">
        <div class="card">
          <div class="card-h"><h3><span class="dot"></span>收入构成</h3></div>
          <div class="row" style="gap:26px;align-items:center">
            ${Charts.donut({ items: Object.keys(byKind).map((k,i)=>({ label:k, value: byKind[k], color: Charts.palette[i] })), size: 158 })}
            <div class="grow">${Charts.legend(Object.keys(byKind).map((k,i)=>({ label:k, value: UI.wan(byKind[k]), color: Charts.palette[i] })))}</div>
          </div>
        </div>
        <div class="card">
          <div class="card-h"><h3><span class="dot"></span>支出结构</h3></div>
          ${Charts.hbars(Object.keys(byCat).sort((a,b)=>byCat[b]-byCat[a]).map(k=>({ label:k, value: Math.round(byCat[k]), unit:' 元' })))}
        </div>
      </div>

      <div class="card mt18">
        <div class="card-h"><h3><span class="dot"></span>按客户收入 Top 6</h3><span class="tail">授权委托 + 顾问费</span></div>
        ${Charts.hbars(Object.keys(byClient).filter(k=>byClient[k]>0).sort((a,b)=>byClient[b]-byClient[a]).slice(0,6).map(k=>({ label:k, value: Math.round(byClient[k]/1000), unit:' 千元' })))}
      </div>

      <div class="card mt18">
        <div class="card-h"><h3><span class="dot"></span>最近收支明细</h3><span class="tail">近 ${entries.length} 条</span></div>
        <table class="tbl">
          <thead><tr><th>日期</th><th>类型</th><th>摘要</th><th>分类</th><th class="right">金额</th></tr></thead>
          <tbody>
          ${entries.map(e => `<tr>
            <td class="sub num">${e.date}</td>
            <td><span class="tag ${e.sign>0?'green':'grey'}">${e.type}</span></td>
            <td>${UI.esc(e.item)}</td>
            <td class="sub">${UI.esc(e.cat)}</td>
            <td class="right num" style="color:${e.sign>0?'#5F7F5B':'#B4573F'}">${e.sign>0?'+':'−'}${UI.money(e.amount)}</td>
          </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
  }
};

Actions['expense.new'] = () => {
  UI.form({
    title: '记录支出',
    fields: [
      { key: 'date', label: '日期', type: 'date', required: true },
      { key: 'item', label: '摘要', type: 'text', required: true },
      { key: 'amount', label: '金额（元）', type: 'number', required: true },
      { key: 'category', label: '分类', type: 'select', options: ['管理费','人力','办公','差旅','会务','工具','其他'] }
    ],
    values: { date: Store.today(), category: '办公' }
  }).then(v => {
    if (!v) return;
    Store.add('expenses', Object.assign({ id: Store.uid('e') }, v));
    App.render(); UI.toast('支出已记录');
  });
};
