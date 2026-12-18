/* ==========================================================
   Store · 本地数据层（localStorage 持久化）
   ========================================================== */
const Store = (() => {
  const KEY = 'ym-law-workbench-v1';

  const today = () => {
    const d = new Date();
    return ymd(d);
  };
  function ymd(d){
    const p = n => String(n).padStart(2,'0');
    return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`;
  }
  function addDays(n, base){
    const d = base ? new Date(base + 'T12:00:00') : new Date();
    d.setDate(d.getDate() + n);
    return ymd(d);
  }
  const uid = p => p + '-' + Date.now().toString(36).slice(-4) + Math.random().toString(36).slice(2,5);
  const iso = addDays;

  function seed(){
    const data = {
      version: 4,
      createdAt: today(),
      profile: {
        name: '叶萌',
        firm: '广东正大联合律师事务所',
        city: '广州',
        title: '执业律师',
        focus: '民商事诉讼 · 常年法律顾问',
        since: '2015'
      },
      settings: { accent: 'gold', weekStart: 1, homeRemindDays: 3 },

      focus: [
        { id: uid('f'), text: '明日 09:30 励展装饰工程款案开庭 —— 定稿代理意见，核对第 5 组补充证据原件', done: false, tag: '开庭', note: '天河中院第十法庭，需提前 40 分钟到' },
        { id: uid('f'), text: '云启科技顾问合同续签：发出续约函并附年度服务清单', done: false, tag: '顾问', note: '顾问期至 12-31，本月必须锁定' },
        { id: uid('f'), text: '把上周 3 场工程款咨询沉淀成「优先受偿权 18 个月」话术，喂给 AI 分身', done: false, tag: '沉淀', note: '经验库 → 话术模板' }
      ],

      tasks: [
        { id: uid('t'), date: iso(0), time: '08:40', title: '核对励展案第 5 组补充证据原件与复印件一致性', priority: 'high', done: true, linkType: 'case', linkId: 'c-1', linkName: '励展装饰 · 工程款纠纷', note: '已核对 12 页，缺施工签证单 2 张' },
        { id: uid('t'), date: iso(0), time: '10:00', title: '与陈慕华电话沟通调解底线（42.6 万，可让至 38 万）', priority: 'high', done: false, linkType: 'case', linkId: 'c-2', linkName: '陈慕华 · 买卖合同纠纷', note: '' },
        { id: uid('t'), date: iso(0), time: '11:30', title: '审查云启科技《技术服务合同》，重点看数据合规与违约金条款', priority: 'high', done: false, linkType: 'advisory', linkId: 'a-1', linkName: '广州云启科技', note: '顾问单位，2 小时内回' },
        { id: uid('t'), date: iso(0), time: '14:00', title: '恒汇贸易案举证材料整理 + 微信记录公证预约', priority: 'mid', done: false, linkType: 'case', linkId: 'c-3', linkName: '恒汇贸易 · 货款纠纷', note: '' },
        { id: uid('t'), date: iso(0), time: '16:00', title: '回复张伟强劳动仲裁开庭时间，提示补充考勤证据', priority: 'mid', done: false, linkType: 'case', linkId: 'c-4', linkName: '张伟强 · 劳动争议', note: '' },
        { id: uid('t'), date: iso(0), time: '17:30', title: '更新本月收款台账，催收陈慕华剩余 1.5 万', priority: 'low', done: false, linkType: '', linkId: '', linkName: '', note: '' },
        { id: uid('t'), date: iso(1), time: '08:30', title: '开庭前最后一次证据目录串讲（助理 + 当事人）', priority: 'high', done: false, linkType: 'case', linkId: 'c-1', linkName: '励展装饰 · 工程款纠纷', note: '' },
        { id: uid('t'), date: iso(1), time: '15:00', title: '李文博股权转让案上诉状定稿（上诉期倒计时）', priority: 'high', done: false, linkType: 'case', linkId: 'c-5', linkName: '李文博 · 股权转让', note: '' },
        { id: uid('t'), date: iso(2), time: '09:30', title: '恒汇贸易账户续封申请递交执行局', priority: 'high', done: false, linkType: 'case', linkId: 'c-3', linkName: '恒汇贸易 · 货款纠纷', note: '保全到期前 3 天' },
        { id: uid('t'), date: iso(4), time: '10:00', title: '公众号《2026 建设工程司法解释新变化》初稿', priority: 'low', done: false, linkType: 'content', linkId: '', linkName: '内容运营', note: '' }
      ],

      clients: [
        { id: 'cl-1', name: '广州励展装饰工程有限公司', type: '企业', category: '在办', source: '老客户转介绍', contact: '周总', phone: '138-0208-****', industry: '建筑装饰', since: iso(-420), value: 286000,
          followUps: [ {date: iso(-2), text: '开庭前沟通：确认工程签证单原件已找到 2 张'}, {date: iso(-16), text: '提交代理意见初稿，客户补充付款流水'} ], note: '重点客户，介绍过 2 位同行客户' },
        { id: 'cl-2', name: '陈慕华', type: '个人', category: '在办', source: '小红书', contact: '陈女士', phone: '139-2244-****', industry: '建材批发', since: iso(-70), value: 426000,
          followUps: [ {date: iso(-3), text: '客户愿意调解，底线 38 万'} ], note: '标的 42.6 万货款，已收 1.5 万' },
        { id: 'cl-3', name: '广州恒汇贸易有限公司', type: '企业', category: '在办', source: '同行推荐', contact: '财务总监 李敏', phone: '020-3821-****', industry: '批发零售', since: iso(-320), value: 180000,
          followUps: [ {date: iso(-5), text: '确认保全续封材料已盖章'} ], note: '顾问到期前 3 个月，续约意向待确认' },
        { id: 'cl-4', name: '张伟强', type: '个人', category: '在办', source: '朋友圈', contact: '张先生', phone: '136-6021-****', industry: '物流司机', since: iso(-38), value: 280000,
          followUps: [ {date: iso(-8), text: '仲裁受理，等待开庭通知'} ], note: '劳动争议，违法解除 + 加班费' },
        { id: 'cl-5', name: '李文博', type: '个人', category: '在办', source: '商會活动', contact: '李先生', phone: '135-1190-****', industry: '制造业', since: iso(-150), value: 1200000,
          followUps: [ {date: iso(-4), text: '一审败诉，评估上诉可行性'} ], note: '股权转让纠纷，二审上诉期倒计时' },
        { id: 'cl-6', name: '广州云启科技有限公司', type: '企业', category: '在办', source: '商会资源', contact: 'CEO 吴迪', phone: '020-8963-****', industry: '互联网软件', since: iso(-700), value: 480000,
          followUps: [ {date: iso(-1), text: '续约函已起草，待发送'} ], note: '常年顾问，服务第 3 年' },
        { id: 'cl-7', name: '刘嘉怡', type: '个人', category: '已结', source: '视频号', contact: '刘女士', phone: '137-8842-****', industry: '教育', since: iso(-260), value: 250000,
          followUps: [ {date: iso(-30), text: '结案回访，客户满意，承诺转介绍'} ], note: '离婚纠纷，已结案归档' },
        { id: 'cl-8', name: '黄志明', type: '个人', category: '意向', source: '公众号', contact: '黄先生', phone: '186-2077-****', industry: '工程承包', since: iso(-6), value: 0,
          followUps: [ {date: iso(-6), text: '首次咨询：工程款 60 万被拖欠，问诉讼周期'} ], note: '待发委托方案与报价' },
        { id: 'cl-9', name: '广东和顺物流有限公司', type: '企业', category: '沉睡', source: '老客户', contact: '行政总监', phone: '020-3766-****', industry: '物流运输', since: iso(-880), value: 90000,
          followUps: [ {date: iso(-400), text: '合同期满未续，保持节日问候'} ], note: '可做年度合规体检唤醒' }
      ],

      cases: [
        { id: 'c-1', no: '（2026）粤0106民初3821号', name: '励展装饰 诉 泓景置业 建设工程施工合同纠纷', type: '民商事诉讼', cause: '建设工程施工合同纠纷',
          partyA: '广州励展装饰工程有限公司', partyB: '广东泓景置业有限公司', amount: 1860000, court: '广州市天河区人民法院',
          filedAt: iso(-96), stage: '一审审理中', clientId: 'cl-1', owner: '叶萌', nextAction: '明日 09:30 开庭', deadline: iso(1),
          trial: { court: '广州市天河区人民法院', tribunal: '民一庭', judge: '陈志明', judgePhone: '020-3862-****', clerk: '林嘉雯', clerkPhone: '020-3862-****', filedAt: iso(-96), note: '鉴定人出庭，质询重点为核减依据' },
          trials: [],
          progress: [
            {date: iso(-96), text: '立案受理，缴纳诉讼费 21,540 元'},
            {date: iso(-70), text: '完成证据交换，对方对 3 份签证单真实性提出异议'},
            {date: iso(-32), text: '申请工程造价鉴定，法院同意并摇号确定机构'},
            {date: iso(-9), text: '收到鉴定初稿：工程款核减至 172 万'},
            {date: iso(-2), text: '提交代理意见与补充证据（第 5 组）'}
          ] },
        { id: 'c-2', no: '（2026）粤0105民初2290号', name: '陈慕华 诉 恒汇贸易 买卖合同纠纷', type: '民商事诉讼', cause: '买卖合同纠纷',
          partyA: '陈慕华', partyB: '广州恒汇贸易有限公司', amount: 426000, court: '广州市海珠区人民法院',
          filedAt: iso(-52), stage: '举证期限内', clientId: 'cl-2', owner: '叶萌', nextAction: '举证期限 ' + iso(4), deadline: iso(4),
          progress: [
            {date: iso(-52), text: '立案，同步申请财产保全'},
            {date: iso(-40), text: '保全裁定下达，冻结对方账户 43 万'},
            {date: iso(-8), text: '对方提出调解意向，报价 35 万'},
            {date: iso(-3), text: '与客户确认调解底线 38 万'}
          ] },
        { id: 'c-3', no: '（2026）粤0104民初1187号', name: '恒汇贸易 诉 佳美商贸 货款纠纷', type: '民商事诉讼', cause: '买卖合同纠纷',
          partyA: '广州恒汇贸易有限公司', partyB: '广州佳美商贸有限公司', amount: 780000, court: '广州市越秀区人民法院',
          filedAt: iso(-120), stage: '一审审理中', clientId: 'cl-3', owner: '叶萌', nextAction: '续封申请 ' + iso(2), deadline: iso(2),
          progress: [
            {date: iso(-120), text: '立案并申请诉前保全'},
            {date: iso(-110), text: '查封对方名下 2 处房产'},
            {date: iso(-20), text: '一审开庭，对方主张质量抗辩'},
            {date: iso(-5), text: '保全即将到期，准备续封材料'}
          ] },
        { id: 'c-4', no: '穗劳人仲案〔2026〕0512号', name: '张伟强 与 速达物流 劳动争议', type: '民商事诉讼', cause: '劳动争议',
          partyA: '张伟强', partyB: '广州速达物流有限公司', amount: 280000, court: '广州市劳动人事争议仲裁委员会',
          filedAt: iso(-38), stage: '仲裁阶段', clientId: 'cl-4', owner: '叶萌', nextAction: '等待开庭通知', deadline: iso(11),
          progress: [
            {date: iso(-38), text: '提交仲裁申请书（违法解除 + 加班费 + 未休年假）'},
            {date: iso(-20), text: '仲裁委受理，单位提交答辩状否认加班'},
            {date: iso(-8), text: '申请调取考勤打卡记录'}
          ] },
        { id: 'c-5', no: '（2026）粤01民终7788号', name: '李文博 与 王海涛 股权转让纠纷', type: '民商事诉讼', cause: '股权转让纠纷',
          partyA: '李文博', partyB: '王海涛', amount: 1200000, court: '广州市中级人民法院',
          filedAt: iso(-210), stage: '二审上诉期', clientId: 'cl-5', owner: '叶萌', nextAction: '上诉期 ' + iso(9) + ' 截止', deadline: iso(9),
          trial: { no: '（2025）粤0106民初6621号', court: '广州市天河区人民法院', tribunal: '民二庭', judge: '周敏', judgePhone: '020-3820-****', clerk: '黄逸', clerkPhone: '020-3820-****', filedAt: iso(-210), note: '一审判决：驳回 40% 诉请' },
          trials: [
            { id: 't-app-1', level: '二审', no: '（2026）粤01民终7788号', court: '广州市中级人民法院', tribunal: '民二庭', judge: '许文清', judgePhone: '020-8321-****', clerk: '谢婷', clerkPhone: '020-8321-****', filedAt: iso(-4), note: '争议焦点：对赌条款效力；上诉期 ' + iso(9) + ' 截止' }
          ],
          progress: [
            {date: iso(-210), text: '一审立案，主张股权转让款及违约金'},
            {date: iso(-60), text: '一审开庭，争议焦点为对赌条款效力'},
            {date: iso(-14), text: '一审判决：驳回 40% 诉请，客户决定上诉'},
            {date: iso(-4), text: '完成上诉状初稿，评估二审改判空间'}
          ] },
        { id: 'c-6', no: '—', name: '云启科技 常年法律顾问（非诉专项）', type: '顾问', cause: '常年法律顾问',
          partyA: '广州云启科技有限公司', partyB: '—', amount: 48000, court: '—',
          filedAt: iso(-330), stage: '履行中', clientId: 'cl-6', owner: '叶萌', nextAction: '年度续约', deadline: iso(29),
          progress: [
            {date: iso(-330), text: '签订年度顾问合同，服务期至 ' + iso(29)},
            {date: iso(-15), text: '完成数据合规专项体检，出具体检报告'},
            {date: iso(-1), text: '起草续约函与服务清单'}
          ] },
        { id: 'c-7', no: '（2025）粤0106民初9902号', name: '刘嘉怡 与 陈志强 离婚纠纷', type: '民商事诉讼', cause: '离婚纠纷',
          partyA: '刘嘉怡', partyB: '陈志强', amount: 250000, court: '广州市天河区人民法院',
          filedAt: iso(-260), stage: '已结案', clientId: 'cl-7', owner: '叶萌', nextAction: '归档完成', deadline: '',
          progress: [
            {date: iso(-260), text: '立案，申请财产保全'},
            {date: iso(-120), text: '调解结案，房产与抚养权按方案分割'},
            {date: iso(-30), text: '结案归档，制作案例复盘'}
          ] }
      ],

      advisories: [
        { id: 'a-1', name: '广州云启科技有限公司', industry: '互联网软件 / SaaS', demand: '合同审查、数据合规体系、股权激励与劳动用工',
          start: iso(-330), end: iso(29), fee: 48000, contact: 'CEO 吴迪 / 法务 张倩', phone: '020-8963-****', clientId: 'cl-6',
          services: [
            {id: uid('s'), date: iso(-8), type: '合同审查', duration: 2.0, content: '《技术服务合同》数据合规与违约责任条款', by: '叶萌'},
            {id: uid('s'), date: iso(-15), type: '专项咨询', duration: 3.5, content: '数据出境合规体检与整改建议', by: '叶萌'},
            {id: uid('s'), date: iso(-33), type: '合同起草', duration: 4.0, content: '员工股权激励协议（第二期）', by: '叶萌'},
            {id: uid('s'), date: iso(-48), type: '法律培训', duration: 2.5, content: '销售团队合同签署风险培训（26 人）', by: '叶萌'},
            {id: uid('s'), date: iso(-66), type: '合同审查', duration: 1.5, content: '《渠道代理协议》三份', by: '叶萌'},
            {id: uid('s'), date: iso(-95), type: '咨询', duration: 1.0, content: '竞业限制补偿标准与执行口径', by: '叶萌'},
            {id: uid('s'), date: iso(-140), type: '合同起草', duration: 3.0, content: '《SaaS 服务协议》与隐私政策更新', by: '叶萌'},
            {id: uid('s'), date: iso(-190), type: '合同审查', duration: 2.0, content: '投资协议及回购条款', by: '叶萌'}
          ] },
        { id: 'a-2', name: '广州励展装饰工程有限公司', industry: '建筑装饰 / 工程施工', demand: '工程合同、分包与用工风险、工程款催收',
          start: iso(-270), end: iso(95), fee: 60000, contact: '总经理 周建', phone: '138-0208-****', clientId: 'cl-1',
          services: [
            {id: uid('s'), date: iso(-3), type: '咨询', duration: 1.5, content: '签证单原件缺失的举证补强方案', by: '叶萌'},
            {id: uid('s'), date: iso(-22), type: '合同审查', duration: 2.0, content: '《劳务分包合同》与工人实名制条款', by: '叶萌'},
            {id: uid('s'), date: iso(-55), type: '合同起草', duration: 5.0, content: '内部承包责任制协议（含税务与安全责任）', by: '叶萌'},
            {id: uid('s'), date: iso(-88), type: '法律培训', duration: 3.0, content: '项目经理签证与索赔实务培训', by: '叶萌'},
            {id: uid('s'), date: iso(-130), type: '咨询', duration: 2.0, content: '农民工工资专户与总包代付风险', by: '叶萌'},
            {id: uid('s'), date: iso(-180), type: '合同审查', duration: 1.5, content: '《材料采购框架合同》', by: '叶萌'}
          ] },
        { id: 'a-3', name: '广州恒汇贸易有限公司', industry: '批发零售 / 供应链', demand: '买卖合同、应收账款催收、劳动用工',
          start: iso(-460), end: iso(-10), fee: 36000, contact: '财务总监 李敏', phone: '020-3821-****', clientId: 'cl-3',
          services: [
            {id: uid('s'), date: iso(-25), type: '咨询', duration: 1.0, content: '应收账款诉讼时效中断方式', by: '叶萌'},
            {id: uid('s'), date: iso(-60), type: '合同审查', duration: 2.0, content: '《年度经销框架协议》', by: '叶萌'},
            {id: uid('s'), date: iso(-110), type: '合同起草', duration: 3.0, content: '对账单与催款函模板体系', by: '叶萌'},
            {id: uid('s'), date: iso(-160), type: '咨询', duration: 1.5, content: '业务员离职带走客户资源的竞业处理', by: '叶萌'},
            {id: uid('s'), date: iso(-230), type: '法律培训', duration: 2.0, content: '销售合同签署与盖章权限培训', by: '叶萌'}
          ] }
      ],

      receipts: [
        { id: uid('r'), clientId: 'cl-1', caseId: 'c-1', kind: '委托费', amount: 80000, date: iso(-92), status: '已收', paid: 80000, note: '一审代理费（分期：已收全款）' },
        { id: uid('r'), clientId: 'cl-6', caseId: 'c-6', kind: '顾问费', amount: 48000, date: iso(-330), status: '已收', paid: 48000, note: '年度顾问费（第 3 年）' },
        { id: uid('r'), clientId: 'cl-2', caseId: 'c-2', kind: '委托费', amount: 30000, date: iso(-50), status: '部分', paid: 15000, note: '约定分两期，尾款待收' },
        { id: uid('r'), clientId: 'cl-3', caseId: 'c-3', kind: '委托费', amount: 60000, date: iso(-118), status: '已收', paid: 60000, note: '一审 + 保全' },
        { id: uid('r'), clientId: 'cl-4', caseId: 'c-4', kind: '委托费', amount: 20000, date: iso(-36), status: '未收', paid: 0, note: '约定仲裁裁决后支付' },
        { id: uid('r'), clientId: 'cl-5', caseId: 'c-5', kind: '风险代理费', amount: 60000, date: iso(-200), status: '未收', paid: 0, note: '按回款 10% 计，结案后结算' },
        { id: uid('r'), clientId: 'cl-7', caseId: 'c-7', kind: '委托费', amount: 25000, date: iso(-255), status: '已收', paid: 25000, note: '离婚纠纷全案' },
        { id: uid('r'), clientId: 'cl-3', caseId: '', kind: '顾问费', amount: 36000, date: iso(-460), status: '已收', paid: 36000, note: '上一年度顾问费' },
        { id: uid('r'), clientId: 'cl-6', caseId: 'c-6', kind: '顾问费', amount: 48000, date: iso(-2), status: '未收', paid: 0, note: '续约年度顾问费（待签）' }
      ],

      expenses: [
        { id: uid('e'), date: iso(-3), item: '律所管理费（11 月）', amount: 12000, category: '管理费' },
        { id: uid('e'), date: iso(-6), item: '天河法院往返差旅 + 停车', amount: 380, category: '差旅' },
        { id: uid('e'), date: iso(-9), item: '证据材料打印装订（3 案）', amount: 460, category: '办公' },
        { id: uid('e'), date: iso(-15), item: '助理工资', amount: 6000, category: '人力' },
        { id: uid('e'), date: iso(-22), item: '商会法律讲座场地分摊', amount: 980, category: '会务' },
        { id: uid('e'), date: iso(-40), item: '法律数据库年费（北大法宝）', amount: 3200, category: '工具' }
      ],

      events: [
        { id: uid('v'), date: iso(1), time: '09:30', type: '开庭', title: '励展装饰工程款案 · 一审第二次开庭', caseId: 'c-1', place: '天河区法院 第十法庭', note: '鉴定人出庭，需准备质询问题清单' },
        { id: uid('v'), date: iso(2), time: '09:30', type: '保全', title: '恒汇贸易案 · 账户续封递交', caseId: 'c-3', place: '越秀区法院执行局', note: '保全 3 天后到期' },
        { id: uid('v'), date: iso(4), time: '18:00', type: '举证', title: '陈慕华案 · 举证期限届满', caseId: 'c-2', place: '—', note: '需提交微信记录公证件' },
        { id: uid('v'), date: iso(9), time: '18:00', type: '上诉', title: '李文博案 · 上诉期最后一日', caseId: 'c-5', place: '广州中院', note: '高风险：逾期丧失上诉权' },
        { id: uid('v'), date: iso(12), time: '14:30', type: '会议', title: '云启科技 · 年度合规培训', caseId: 'c-6', place: '客户会议室', note: '销售团队 30 人' },
        { id: uid('v'), date: iso(-4), time: '09:00', type: '开庭', title: '张伟强劳动仲裁 · 第一次开庭', caseId: 'c-4', place: '市劳动仲裁委 第三庭', note: '已完成' },
        { id: uid('v'), date: iso(16), time: '10:00', type: '会议', title: '商会企业家沙龙 · 合同风险主题分享', caseId: '', place: '商会会议室', note: '30 分钟分享 + 现场咨询' },
        { id: uid('v'), date: iso(23), time: '15:00', type: '其他', title: '恒汇贸易顾问合同续约面谈', caseId: '', place: '客户办公室', note: '到期前 结束前谈' }
      ],

      content: [
        { id: uid('ct'), date: iso(-2), platform: '小红书', title: '工程款被拖欠，这 3 个动作要马上做', status: '已发布', topic: '工程款催收', data: '阅读 1.2 万 · 收藏 386 · 私信 9' },
        { id: uid('ct'), date: iso(-5), platform: '视频号', title: '包工头 vs 装修公司，工人工资谁付？', status: '已发布', topic: '用工责任', data: '播放 2.8 万 · 点赞 742' },
        { id: uid('ct'), date: iso(1), platform: '公众号', title: '2026 年建设工程司法解释的新变化（上）', status: '撰写中', topic: '司法解释', data: '' },
        { id: uid('ct'), date: iso(3), platform: '朋友圈', title: '顾问单位年度服务复盘：一年 41 次服务意味着什么', status: '选题', topic: '顾问服务', data: '' },
        { id: uid('ct'), date: iso(6), platform: '小红书', title: '签合同前必看的 5 个条款（附话术）', status: '选题', topic: '合同审查', data: '' }
      ],

      private: [
        { id: uid('p'), date: iso(-1), name: '商会企业家社群（128 人）', type: '社群', note: '每周三晚分享一个合同风险点，本周主题：对账函怎么写', next: iso(2) },
        { id: uid('p'), date: iso(-3), name: '刘嘉怡（已结案客户）', type: '转介绍', note: '介绍 2 位朋友咨询，其中 1 位已进入委托谈判', next: iso(5) },
        { id: uid('p'), date: iso(-6), name: '云启科技 HR 张倩', type: '私聊', note: '沟通年终奖发放与调岗合规，已发 2 份模板', next: iso(9) },
        { id: uid('p'), date: iso(-8), name: '恒汇贸易 财务总监李敏', type: '老客户', note: '提醒续约，顺带推应收账款年度体检服务', next: iso(15) }
      ],

      projects: [
        { id: uid('pj'), name: '商会法律服务专项（2026）', type: '专项服务', owner: '叶萌', progress: 62, due: iso(28), note: '已服务 14 家会员企业，月度讲座 3 场' },
        { id: uid('pj'), name: '个人 IP「叶律师讲工程款」100 期', type: '个人IP', owner: '叶萌 + 助理', progress: 34, due: iso(120), note: '已发布 34 期，全网粉丝 1.8 万' },
        { id: uid('pj'), name: '助理培养计划（3 个月带教）', type: '团队协作', owner: '叶萌', progress: 45, due: iso(45), note: '证据整理与庭审记录已可独立承担' },
        { id: uid('pj'), name: '顾问单位年度服务报告体系搭建', type: '团队协作', owner: '叶萌', progress: 80, due: iso(12), note: '模板已成型，待 3 家客户套用' }
      ],

      knowledge: [
        { id: uid('k'), type: '法律法规', title: '最高人民法院关于审理建设工程施工合同纠纷案件适用法律问题的解释（一）', source: '法释〔2020〕25 号 · 第 41 条', date: iso(-12), summary: '承包人行使建设工程价款优先受偿权的期限为十八个月，自发包人应当给付建设工程价款之日起算。', tags: '工程款,优先受偿权' },
        { id: uid('k'), type: '裁判观点', title: '签证单无原件时的举证补强路径', source: '粤 01 民终 2025-xxxx 号', date: iso(-20), summary: '可通过监理日志、微信沟通记录、付款流水形成证据链，推定工程量成立。', tags: '证据,工程款' },
        { id: uid('k'), type: '案例', title: '对赌条款效力与股权回购义务的实务边界', source: '最高院公报案例 2025 年第 6 期', date: iso(-35), summary: '与目标公司对赌需完成减资程序方可履行；与股东对赌原则有效。', tags: '股权,对赌' },
        { id: uid('k'), type: '行业动态', title: '广东高院：2026 年建设工程案件审理指引（征求意见稿）', source: '广东高院民一庭', date: iso(-5), summary: '拟明确实际施工人突破合同相对性的三类例外情形，重点关注。', tags: '广东,建工' }
      ],

      experience: [
        { id: uid('x'), type: '办案经验', title: '工程款优先受偿权「18 个月」起算的 4 个判断点', content: '1. 应付工程价款之日的认定以合同约定付款节点为准；2. 未竣工工程以实际交付或停工之日；3. 催告不改变起算点；4. 建议起诉时同步主张并办理保全。', tags: '工程款,优先受偿权', date: iso(-8) },
        { id: uid('x'), type: '话术', title: '首次咨询 5 分钟建立信任的开场话术', content: '先问三件事：钱什么时候欠的、有没有书面凭证、对方还有没有资产。然后用一句话给出「最坏-最好-最可能」三种结果，客户立刻能感知专业度。', tags: '咨询,成交', date: iso(-14) },
        { id: uid('x'), type: '文书模板', title: '民事起诉状模板（建设工程施工合同纠纷）', content: '含诉讼请求 4 项、事实与理由三段式、证据目录附表；标的额与利息计算方式留占位符。', tags: '文书,建工', date: iso(-30) },
        { id: uid('x'), type: 'AI分身素材', title: 'AI 分身：工程款催收 10 问标准答法', content: '覆盖「没有合同能不能告」「多久能拿到钱」「诉讼费谁承担」等高频问题，每条不超过 120 字，可直接用于短视频脚本与私信回复。', tags: 'AI,获客', date: iso(-3) }
      ],

      achievements: [
        { id: uid('a'), date: iso(0), title: '完成励展案第 5 组证据核对', detail: '12 页证据全部核对，发现缺 2 张签证单原件，已通知客户补寄', type: '案件推进' },
        { id: uid('a'), date: iso(-1), title: '云启科技续约函初稿完成', detail: '附年度服务清单，预计续约金额 4.8 万', type: '顾问经营' },
        { id: uid('a'), date: iso(-2), title: '小红书笔记阅读破 1.2 万', detail: '带来 9 条私信咨询，2 条进入委托谈判', type: '内容获客' },
        { id: uid('a'), date: iso(-5), title: '视频号单条播放 2.8 万', detail: '本月最高，涨粉 640', type: '内容获客' }
      ],

      reviews: [
        { id: uid('rv'), date: iso(-1), done: '完成恒汇案保全续封材料、审完 2 份顾问合同、发布 1 条视频号。', best: '把「证据链推定」的思路讲给客户听，客户当场决定委托。', lesson: '客户不是被法条说服的，是被「他听得懂的推理」说服的。', tomorrow: ['励展案开庭准备', '云启续约函发出', '陈慕华调解沟通'] },
        { id: uid('rv'), date: iso(-2), done: '整理工程款类案 6 份、完成商会讲座提纲。', best: '类案检索效率提升，形成自己的检索关键词表。', lesson: '先固定检索词，再检索，比边检索边想快 3 倍。', tomorrow: ['恒汇续封材料', '小红书选题'] }
      ]
    };
    // 委托人身份：默认取关联客户，诉讼地位可后改（委托人未必是原告）
    (data.cases || []).forEach(c => {
      const cl = (data.clients || []).find(x => x.id === c.clientId);
      if (c.clientParty === undefined) c.clientParty = cl ? cl.name : '';
      if (c.clientRole === undefined) c.clientRole = (c.type === '顾问' || c.type === '非诉') ? '—' : (c.stage === '仲裁阶段' ? '申请人' : '原告');
    });
    return data;
  }

  /* 版本迁移：为旧数据补齐案件审级信息 + 委托人身份字段 */
  function migrate(data){
    if (!data || data.version >= 4) return false;
    let changed = false;
    (data.cases || []).forEach(c => {
      if (!c.trial) {
        c.trial = { court: c.court || '', tribunal: '', judge: '', judgePhone: '', clerk: '', clerkPhone: '', filedAt: c.filedAt || '', note: '' };
        changed = true;
      }
      if (!Array.isArray(c.trials)) { c.trials = []; changed = true; }
      if (c.clientParty === undefined) {
        // 尽量推断委托人：优先关联客户名，其次原告
        const cl = (data.clients || []).find(x => x.id === c.clientId);
        c.clientParty = cl ? cl.name : (c.partyA || '');
        changed = true;
      }
      if (c.clientRole === undefined) {
        c.clientRole = c.partyA && c.clientParty === c.partyA ? '原告' : (c.clientParty ? '委托人' : '');
        changed = true;
      }
      if (!c.no) c.no = '—';
    });
    data.version = 4;
    changed = true;
    return changed;
  }

  let db;
  try {
    const raw = localStorage.getItem(KEY);
    db = raw ? JSON.parse(raw) : null;
  } catch (e) { db = null; }
  if (!db || !db.version) {
    db = seed();
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {}
  } else if (migrate(db)) {
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {}
  }

  function save(){
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { console.warn('保存失败', e); }
  }

  return {
    get db(){ return db; },
    get profile(){ return db.profile; },
    save,
    uid,
    iso, addDays, today,
    add(key, obj){
      obj.id = obj.id || uid(key.slice(0,2));
      db[key].unshift(obj); save(); return obj;
    },
    update(key, id, patch){
      const item = db[key].find(x => x.id === id);
      if (item) { Object.assign(item, patch); save(); }
      return item;
    },
    remove(key, id){
      const i = db[key].findIndex(x => x.id === id);
      if (i > -1) { db[key].splice(i, 1); save(); }
    },
    find(key, id){ return db[key].find(x => x.id === id); },
    reset(){
      db = seed(); save();
    },
    exportJSON(){ return JSON.stringify(db, null, 2); },
    importJSON(text){
      const obj = JSON.parse(text);
      if (!obj || !obj.cases) throw new Error('数据格式不正确');
      migrate(obj);
      db = obj; save();
    },
    /* 衍生数据 */
    caseById(id){ return db.cases.find(c => c.id === id); },
    clientById(id){ return db.clients.find(c => c.id === id); },
    advisoryById(id){ return db.advisories.find(c => c.id === id); },
    eventsByDate(iso){
      return db.events.filter(e => e.date === iso).sort((a,b) => (a.time||'').localeCompare(b.time||''));
    },
    caseName(id){
      const c = db.cases.find(x => x.id === id);
      return c ? c.name : '';
    },
    stats(){
      const cases = db.cases;
      const open = cases.filter(c => c.stage !== '已结案');
      const revenue = db.receipts.reduce((s,r) => s + (r.paid || 0), 0);
      const receivable = db.receipts.reduce((s,r) => s + Math.max(0, (r.amount||0) - (r.paid||0)), 0);
      const expense = db.expenses.reduce((s,x) => s + (x.amount||0), 0);
      const monthKey = today().slice(0,7);
      const monthRevenue = db.receipts.filter(r => (r.date||'').startsWith(monthKey)).reduce((s,r)=>s+(r.paid||0),0);
      const serviceHours = db.advisories.reduce((s,a)=> s + a.services.reduce((t,x)=>t+(x.duration||0),0), 0);
      return {
        openCases: open.length,
        totalCases: cases.length,
        clients: db.clients.length,
        activeClients: db.clients.filter(c => c.category === '在办').length,
        revenue, receivable, expense, profit: revenue - expense, monthRevenue,
        advisories: db.advisories.length,
        serviceHours,
        tasksToday: db.tasks.filter(t => t.date === today()).length,
        tasksDone: db.tasks.filter(t => t.date === today() && t.done).length,
        focusDone: db.focus.filter(f => f.done).length
      };
    }
  };
})();
