/* ==========================================================
   Page · 数据分析
   ========================================================== */
Pages.analytics = {
  title: '数据分析',
  sub: '案件 · 客户 · 收入多维分析',
  render(){
    const db = Store.db;
    const cases = db.cases;
    const byType = {}, byStage = {}, bySource = {};
    cases.forEach(c => byType[c.type] = (byType[c.type]||0) + 1);
    cases.forEach(c => byStage[c.stage] = (byStage[c.stage]||0) + 1);
    db.clients.forEach(c => bySource[c.source] = (bySource[c.source]||0) + 1);

    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--){
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`);
    }
    const income = months.map(m => db.receipts.filter(r => (r.date||'').startsWith(m)).reduce((s,r)=>s+(r.paid||0),0));
    const newClients = months.map(m => db.clients.filter(c => (c.since||'').startsWith(m)).length);

    const renewRate = Math.round(db.advisories.filter(a => UI.daysUntil(a.end) >= 0).length / Math.max(1, db.advisories.length) * 100);
    const conversion = Math.round(db.clients.filter(c => c.category !== '意向').length / Math.max(1, db.clients.length) * 100);
    const avgCase = Math.round(cases.reduce((s,c)=>s+(c.amount||0),0) / Math.max(1, cases.length));
    const avgFee = Math.round(db.receipts.reduce((s,r)=>s+(r.paid||0),0) / Math.max(1, db.receipts.filter(r=>r.paid>0).length));

    const insights = [];
    const topSource = Object.keys(bySource).sort((a,b)=>bySource[b]-bySource[a])[0];
    if (topSource) insights.push({ t: `获客主渠道是「${topSource}」，${bySource[topSource]} 位客户`, s: '建议把该渠道的内容产出节奏固定下来，形成可预期的咨询流。' });
    if (renewRate < 100) insights.push({ t: `顾问单位续约率 ${renewRate}%，仍有 ${db.advisories.filter(a=>UI.daysUntil(a.end)<0).length} 家已到期`, s: '顾问收入是最稳定的现金流，到期前 60 天应启动续约动作。' });
    insights.push({ t: `在手案件平均标的 ${UI.wan(avgCase)}，单笔实收均值 ${UI.wan(avgFee)}`, s: '标的额大但收费偏低，可在风险代理与分阶段收费上做结构调整。' });
    if (byStage['已结案']) insights.push({ t: `已结案 ${byStage['已结案']} 件，可沉淀为案例文章`, s: '每个结案案件至少产出 1 篇内容，是零成本获客资产。' });

    return `<div class="page">
      <div class="page-head">
        <div>
          <div class="eyebrow">业务模块 · 分析</div>
          <h1>数据分析</h1>
          <p class="lede">看清业务结构：案件从哪来、钱从哪来、时间花在哪。</p>
        </div>
      </div>

      <div class="stat-grid" style="margin-bottom:18px">
        <div class="stat gold"><div class="s-l">案件总数</div><div class="s-v">${cases.length}<small>件</small></div><div class="s-x">在办 ${cases.filter(c=>c.stage!=='已结案').length} 件</div></div>
        <div class="stat"><div class="s-l">客户转化率</div><div class="s-v">${conversion}<small>%</small></div><div class="s-x">已委托 / 全部客户</div></div>
        <div class="stat"><div class="s-l">顾问续约率</div><div class="s-v">${renewRate}<small>%</small></div><div class="s-x">在服务 / 全部顾问单位</div></div>
        <div class="stat"><div class="s-l">单笔实收均值</div><div class="s-v">${UI.wan(avgFee)}</div><div class="s-x">按有效收款笔数</div></div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-h"><h3><span class="dot"></span>案件类型分布</h3></div>
          <div class="row" style="gap:26px;align-items:center">
            ${Charts.donut({ items: Object.keys(byType).map((k,i)=>({ label:k, value: byType[k], color: Charts.palette[i] })), size: 158 })}
            <div class="grow">${Charts.legend(Object.keys(byType).map((k,i)=>({ label:k, value: byType[k] + ' 件', color: Charts.palette[i] })))}</div>
          </div>
        </div>
        <div class="card">
          <div class="card-h"><h3><span class="dot"></span>案件阶段分布</h3><span class="tail">漏斗视角</span></div>
          ${Charts.hbars(Object.keys(byStage).map(k=>({ label:k, value: byStage[k], unit:' 件' })))}
        </div>
      </div>

      <div class="grid-2 mt18">
        <div class="card">
          <div class="card-h"><h3><span class="dot"></span>收入趋势（近 6 个月）</h3><span class="tail">元</span></div>
          ${Charts.line({ labels: months.map(m=>Number(m.slice(5))+'月'), values: income, height: 200 })}
        </div>
        <div class="card">
          <div class="card-h"><h3><span class="dot"></span>客户来源分析</h3><span class="tail">${db.clients.length} 位客户</span></div>
          ${Charts.hbars(Object.keys(bySource).sort((a,b)=>bySource[b]-bySource[a]).map(k=>({ label:k, value: bySource[k], unit:' 人' })))}
        </div>
      </div>

      <div class="grid-2 mt18">
        <div class="card">
          <div class="card-h"><h3><span class="dot"></span>新增客户趋势</h3><span class="tail">人 / 月</span></div>
          ${Charts.bars({ labels: months.map(m=>Number(m.slice(5))+'月'), values: newClients, height: 170 })}
        </div>
        <div class="card">
          <div class="card-h"><h3><span class="dot"></span>本月观察</h3><span class="tail">自动生成</span></div>
          ${insights.map(i => `
            <div class="rem">
              <div class="rem-ico">💡</div>
              <div class="grow"><div class="rem-t">${UI.esc(i.t)}</div><div class="rem-s" style="line-height:1.6">${UI.esc(i.s)}</div></div>
            </div>`).join('')}
        </div>
      </div>
    </div>`;
  }
};
