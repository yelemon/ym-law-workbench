/* ==========================================================
   Page · 设置中心
   ========================================================== */
const ACCENTS = {
  gold:  { name: '香槟金', gold: '#B4914E', deep: '#A07E3D', light: '#DCC08A', soft: '#FAF1DE' },
  brown: { name: '暖棕',   gold: '#A9764B', deep: '#8E5F38', light: '#D6B294', soft: '#FAEFE4' },
  green: { name: '沉静绿', gold: '#6E8B62', deep: '#567249', light: '#B9CBAE', soft: '#F0F4EB' },
  blue:  { name: '远山蓝', gold: '#5C7C93', deep: '#456175', light: '#B3C6D2', soft: '#EFF4F7' }
};
function applyAccent(key){
  const a = ACCENTS[key] || ACCENTS.gold;
  const r = document.documentElement.style;
  r.setProperty('--gold', a.gold);
  r.setProperty('--gold-deep', a.deep);
  r.setProperty('--gold-2', a.light);
  r.setProperty('--gold-soft', a.soft);
}

Pages.settings = {
  title: '设置中心',
  sub: '工作台个性化设置',
  render(){
    const p = Store.profile;
    const s = Store.db.settings || {};
    const db = Store.db;
    return `<div class="page">
      <div class="page-head">
        <div>
          <div class="eyebrow">系统 · 设置</div>
          <h1>设置中心</h1>
          <p class="lede">工作台的数据保存在本机浏览器，换设备前请先导出备份。</p>
        </div>
      </div>

      <div class="grid-2">
        <div class="stack">
          <div class="card">
            <div class="card-h"><h3><span class="dot"></span>个人资料</h3></div>
            <div class="form-grid">
              <div class="field"><label>姓名</label><input id="st-name" value="${UI.esc(p.name)}"></div>
              <div class="field"><label>职务</label><input id="st-title" value="${UI.esc(p.title)}"></div>
              <div class="field full"><label>执业机构</label><input id="st-firm" value="${UI.esc(p.firm)}"></div>
              <div class="field"><label>城市</label><input id="st-city" value="${UI.esc(p.city)}"></div>
              <div class="field"><label>执业方向</label><input id="st-focus" value="${UI.esc(p.focus)}"></div>
            </div>
            <div class="row" style="justify-content:flex-end;margin-top:14px">
              <button class="btn primary" data-act="settings.save">保存资料</button>
            </div>
          </div>

          <div class="card">
            <div class="card-h"><h3><span class="dot"></span>工作台外观</h3></div>
            <p class="sub" style="margin-bottom:10px">主色只影响按钮、强调线与标记，整体保持奶油白基调。</p>
            <div class="row" style="gap:10px;flex-wrap:wrap">
              ${Object.keys(ACCENTS).map(k => `
                <div data-act="settings.accent" data-v="${k}" style="cursor:pointer;text-align:center">
                  <div style="width:44px;height:32px;border-radius:9px;background:linear-gradient(145deg,${ACCENTS[k].light},${ACCENTS[k].gold});border:${(s.accent||'gold')===k?'2px solid #2B251D':'1px solid rgba(0,0,0,.05)'};box-shadow:0 4px 10px rgba(120,95,50,.16)"></div>
                  <div class="sub" style="margin-top:5px;font-size:11px">${ACCENTS[k].name}</div>
                </div>`).join('')}
            </div>
            <div class="divider"></div>
            <div class="row">
              <div class="grow"><div style="font-size:13px">提醒提前天数</div><div class="sub">开庭 / 期限在首页提醒的提前量</div></div>
              <select id="st-remind" style="border:1px solid var(--line);border-radius:9px;padding:7px 10px;background:#FDFBF6">
                ${[1,2,3,5,7].map(n=>`<option value="${n}" ${(s.homeRemindDays||3)===n?'selected':''}>${n} 天</option>`).join('')}
              </select>
            </div>
          </div>
        </div>

        <div class="stack">
          <div class="card">
            <div class="card-h"><h3><span class="dot"></span>数据概览</h3><span class="tail">本机存储</span></div>
            <dl class="kv-list">
              <dt>案件</dt><dd>${db.cases.length} 件</dd>
              <dt>客户</dt><dd>${db.clients.length} 位</dd>
              <dt>顾问单位</dt><dd>${db.advisories.length} 家 · ${db.advisories.reduce((t,a)=>t+a.services.length,0)} 条服务记录</dd>
              <dt>收款记录</dt><dd>${db.receipts.length} 笔</dd>
              <dt>日程事项</dt><dd>${db.events.length} 个</dd>
              <dt>知识 / 经验</dt><dd>${db.knowledge.length} / ${db.experience.length} 条</dd>
              <dt>复盘</dt><dd>${db.reviews.length} 篇</dd>
            </dl>
            <div class="divider"></div>
            <button class="btn ghost block" style="margin-bottom:8px" data-act="settings.export">⬇ 导出全部数据（JSON 备份）</button>
            <button class="btn ghost block" style="margin-bottom:8px" data-act="settings.import">⬆ 导入数据备份</button>
            ${(db.dismissedReminders && db.dismissedReminders.length) ? `<button class="btn ghost block" style="margin-bottom:8px" data-act="settings.restoreReminders">↩ 恢复已忽略的提醒（${db.dismissedReminders.length}）</button>` : ''}
            <button class="btn ghost block danger" data-act="settings.reset">重置为示例数据</button>
          </div>

          <div class="card">
            <div class="card-h"><h3><span class="dot"></span>关于这个工作台</h3></div>
            <p class="sub" style="line-height:1.8">叶萌律师工作台 · 我的案件经营与执业第二大脑。<br>
            每天打开：知道今天做什么；每天关掉：知道留下了什么。<br>
            数据存放于浏览器 localStorage，不上传任何服务器。</p>
            <div class="divider"></div>
            <div class="row" style="gap:8px">
              <span class="tag gold">v1.0</span>
              <span class="tag grey">${Store.db.createdAt || ''} 创建</span>
            </div>
          </div>
        </div>
      </div>
    </div>`;
  }
};

Actions['settings.save'] = () => {
  const g = id => document.getElementById(id).value.trim();
  Object.assign(Store.profile, { name: g('st-name'), title: g('st-title'), firm: g('st-firm'), city: g('st-city'), focus: g('st-focus') });
  Store.db.settings.homeRemindDays = Number(document.getElementById('st-remind').value) || 3;
  Store.save(); App.renderSidebar(); App.render();
  UI.toast('设置已保存');
};
Actions['settings.accent'] = el => {
  Store.db.settings.accent = el.dataset.v;
  Store.save(); applyAccent(el.dataset.v); App.render(); UI.toast('已切换主色');
};
Actions['settings.export'] = () => {
  const blob = new Blob([Store.exportJSON()], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `叶萌律师工作台-备份-${Store.today()}.json`;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href), 2000);
  UI.toast('备份文件已下载');
};
Actions['settings.import'] = () => {
  const input = document.createElement('input');
  input.type = 'file'; input.accept = '.json,application/json';
  input.onchange = () => {
    const file = input.files[0];
    if (!file) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        Store.importJSON(r.result);
        UI.toast('导入成功'); App.renderSidebar(); App.render();
      } catch (e) { UI.toast('导入失败：文件格式不正确', '!'); }
    };
    r.readAsText(file);
  };
  input.click();
};
Actions['settings.restoreReminders'] = () => {
  const n = (Store.db.dismissedReminders || []).length;
  Store.db.dismissedReminders = [];
  Store.save(); App.render(); UI.toast(`已恢复 ${n} 条提醒`);
};
Actions['settings.reset'] = () => {
  UI.confirm('重置数据', '这会清空当前所有记录并恢复示例数据，确定继续吗？建议先导出备份。', '确认重置', true).then(ok => {
    if (!ok) return;
    Store.reset();
    applyAccent(Store.db.settings.accent || 'gold');
    App.renderSidebar(); App.render();
    UI.toast('已重置为示例数据');
  });
};
