import { AsyncLocalStorage } from 'node:async_hooks'

export const name = 'newport-engine'
export const inject = ['tavern']

// ============================================================================
// 1. 新港城 2038 静态世界目录（全留程序侧，按场景切片注入）
// ============================================================================

const DISTRICTS = {
  'dist-rust': {
    id: 'dist-rust',
    worldMode: 'surface',
    label: '第7区 · 锈铁老工业区',
    short: '第7区·便利店',
    icon: '🏪',
    locationName: '24H 无人便利店值班台',
    desc: '微酸雨冲刷着玻璃门，霓虹灯管滋滋作响，这里是你的夜班据点。',
  },
  'dist-neon': {
    id: 'dist-neon',
    worldMode: 'surface',
    label: '第5区 · 霓虹商业中环',
    short: '第5区·商业中环',
    icon: '🌃',
    locationName: '中环步行街与画廊',
    desc: '全息广告牌林立的繁华商业带，适合采购日用品与社交体面活动。',
  },
  'dist-cloud': {
    id: 'dist-cloud',
    worldMode: 'surface',
    label: '第2区 · 云梯商务港',
    short: '第2区·云梯港',
    icon: '🏙️',
    locationName: '云梯写字楼与空中酒廊',
    desc: '高净值企业精英聚集的上城区，讲究社会信用与高阶体面。',
  },
  'dist-abyss': {
    id: 'dist-abyss',
    worldMode: 'shadow',
    label: '第9区 · 暗潮地下街',
    short: '第9区·暗潮街',
    icon: '🕶️',
    locationName: '地下黑市与加密交易廊',
    desc: '表世界律法之外的里世界暗流，高回报灰产、销赃与地下情报在此流转。',
  },
}

const NPCS = {
  shenyao: {
    id: 'shenyao',
    name: '沈瑶',
    role: '前企业安全审计 · 神秘女客',
    homeDistrict: 'dist-rust',
    persona: '29岁，冷静克制、言辞带钩，穿着黑色长风衣配雪松香，游走于表里世界之间。',
  },
  chenbo: {
    id: 'chenbo',
    name: '陈伯',
    role: '第7区五金摊主 · 老江湖',
    homeDistrict: 'dist-rust',
    persona: '58岁，话不多但门道极深，懂老城区人情世故与黑市风声。',
  },
  linxi: {
    id: 'linxi',
    name: '林汐',
    role: '第5区独立视觉设计师',
    homeDistrict: 'dist-neon',
    persona: '24岁，直率敏锐，擅长表世界时尚穿搭与商业人脉。',
  },
  luze: {
    id: 'luze',
    name: '陆泽',
    role: '第2区企业风控主管',
    homeDistrict: 'dist-cloud',
    persona: '33岁，衣冠楚楚、利益至上，掌控高阶信用资源与灰色外包。',
  },
}

const ITEM_CATALOG = {
  'item-coffee': {
    id: 'item-coffee',
    worldMode: 'surface',
    name: '双倍浓缩合成黑咖',
    price: 24,
    usable: true,
    contraband: false,
    desc: '精力 +18，饱腹 +4',
    apply(state) {
      state.needs.energy = clamp(state.needs.energy + 18, 0, 100)
      state.needs.hunger = clamp(state.needs.hunger + 4, 0, 100)
      return '喝下合成黑咖（精力 +18，饱腹 +4）'
    },
  },
  'item-cigarette': {
    id: 'item-cigarette',
    worldMode: 'surface',
    name: '薄荷焦油细支烟',
    price: 45,
    usable: true,
    contraband: false,
    desc: '压力 -14，卫生 -2',
    apply(state) {
      state.needs.stress = clamp(state.needs.stress - 14, 0, 100)
      state.needs.hygiene = clamp(state.needs.hygiene - 2, 0, 100)
      return '雨夜点了一支薄荷细支烟（压力 -14）'
    },
  },
  'item-perfume': {
    id: 'item-perfume',
    worldMode: 'surface',
    name: '雪松木质中性香水',
    price: 120,
    usable: true,
    contraband: false,
    desc: '卫生/体面 +18，心情 +8',
    apply(state) {
      state.needs.hygiene = clamp(state.needs.hygiene + 18, 0, 100)
      state.needs.mood = clamp(state.needs.mood + 8, 0, 100)
      return '喷了点雪松香水（整洁体面 +18，心情 +8）'
    },
  },
  'item-bento': {
    id: 'item-bento',
    worldMode: 'surface',
    name: '热食照烧合成便当',
    price: 38,
    usable: true,
    contraband: false,
    desc: '饱腹 +32，精力 +8',
    apply(state) {
      state.needs.hunger = clamp(state.needs.hunger + 32, 0, 100)
      state.needs.energy = clamp(state.needs.energy + 8, 0, 100)
      return '吃掉一份热腾腾的便当（饱腹 +32，精力 +8）'
    },
  },
  'item-data-stick': {
    id: 'item-data-stick',
    worldMode: 'shadow',
    name: '加密离线存储棒',
    price: 340,
    usable: false,
    contraband: true,
    desc: '里世界黑市通货，可在第9区暗潮街销赃变现 340 黑钱',
  },
}

const WEATHERS = ['微酸雨', '霓虹薄雾', '阴冷阵风', '雨后晴冷']

const MOODS = {
  calm: '冷静克制',
  alert: '警觉试探',
  warm: '温和松弛',
  flirty: '暧昧试探',
  tense: '紧张压迫',
  amused: '玩味轻笑',
}

const CATALOG = {
  districts: DISTRICTS,
  npcs: NPCS,
  items: Object.fromEntries(Object.entries(ITEM_CATALOG).map(([k, v]) => [k, { id: v.id, worldMode: v.worldMode, name: v.name, price: v.price, usable: v.usable, contraband: v.contraband, desc: v.desc }])),
  moods: MOODS,
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, Math.round(Number(v) || 0)))
}

function toCleanJson(value) {
  return JSON.parse(JSON.stringify(value))
}

function formatClock(minutes) {
  const m = ((Math.round(Number(minutes) || 0) % 1440) + 1440) % 1440
  const hh = String(Math.floor(m / 60)).padStart(2, '0')
  const mm = String(m % 60).padStart(2, '0')
  let slot = { id: 'late_night', label: '深夜', icon: '🌌' }
  if (m >= 360 && m < 540) slot = { id: 'morning', label: '清晨', icon: '🌅' }
  else if (m >= 540 && m < 720) slot = { id: 'forenoon', label: '上午', icon: '☀️' }
  else if (m >= 720 && m < 1020) slot = { id: 'afternoon', label: '午后', icon: '🌤️' }
  else if (m >= 1020 && m < 1200) slot = { id: 'evening', label: '傍晚', icon: '🌇' }
  else if (m >= 1200) slot = { id: 'night', label: '夜晚', icon: '🌙' }
  return { text: `${hh}:${mm}`, minutes: m, ...slot }
}

function addMemory(state, text, tags = []) {
  const list = Array.isArray(state.memories) ? state.memories : []
  state.memories = [...list, { id: `mem-${state.step}-${list.length + 1}`, day: state.day, text, tags }].slice(-30)
}

function addLedger(state, text, delta) {
  const list = Array.isArray(state.ledger) ? state.ledger : []
  state.ledger = [{ id: `lg-${state.step}-${list.length + 1}`, day: state.day, time: formatClock(state.timeMinutes).text, text, delta }, ...list].slice(0, 20)
}

function createInitialState() {
  return {
    step: 0,
    day: 1,
    timeMinutes: 115, // 01:55 凌晨雨夜
    weather: '微酸雨',
    worldMode: 'surface',
    districtId: 'dist-rust',
    phoneOpen: false,
    cash: 640,
    shadowWallet: 0,
    debt: 4200,
    rentDaysLeft: 6,
    heat: 12,
    scandalRisk: 8,
    socialCredit: 68,
    streetRep: 22,
    needs: {
      hunger: 58,
      energy: 46,
      hygiene: 72,
      mood: 54,
      desire: 48,
      stress: 36,
    },
    inventory: [
      { id: 'item-coffee', qty: 2 },
      { id: 'item-cigarette', qty: 3 },
      { id: 'item-perfume', qty: 1 },
      { id: 'item-data-stick', qty: 1 },
    ],
    // 多人物在场与独立关系状态（离场角色 0 字隔离）
    contacts: {
      shenyao: { present: true, trust: 42, intimacy: 28, mood: 'flirty', note: '把哑光离线存储盒推过收银台，想寄存两天' },
      chenbo: { present: false, trust: 55, intimacy: 10, mood: 'calm', note: '老街坊，白天在五金摊' },
      linxi: { present: false, trust: 48, intimacy: 20, mood: 'warm', note: '第5区画廊设计师' },
      luze: { present: false, trust: 30, intimacy: 5, mood: 'calm', note: '第2区风控主管' },
    },
    tasks: [
      { id: 't-rent', title: '本周房租扣款（800 信用点）', status: 'ongoing', dueDay: 7 },
      { id: 't-box', title: '沈瑶的哑光存储盒（寄存 2 天，报酬 500 信用点或特殊条件）', status: 'pending', dueDay: 3 },
    ],
    phone: {
      messages: [
        { id: 'm-1', day: 1, from: '房东自动扣款系统', to: '你', text: '提醒：距离本周房租 800 信用点扣款还剩 6 天。' },
      ],
      news: [
        { id: 'n-1', title: '第2区云梯港发布新版企业数据保密条例，地下数据黑市价格上浮 12%。' },
        { id: 'n-2', title: '气象局提醒：第7区今夜持续微酸雨，出行注意防腐蚀外套。' },
      ],
    },
    ledger: [
      { id: 'lg-0', day: 1, time: '01:55', text: '开局随身现金', delta: '+640 信用点' },
    ],
    currentAction: '沈瑶收起滴水的黑色长伞，把一只哑光存储盒轻轻推过收银台。',
    choices: [],
    lastFloats: [],
    pendingForAgent: [],
    memories: [
      { id: 'mem-0', day: 1, text: '凌晨 01:55 第7区无人便利店，沈瑶带着雪松香和哑光存储盒来访，开价 500 信用点寄存两天。', tags: ['沈瑶', '存储盒', '开局'] },
    ],
    agentStats: {
      calls: 0,
      physicalCalls: 0,
      sceneToolCalls: 0,
      feelCalls: 0,
      recallCalls: 0,
    },
    lastTrace: null,
    history: [
      {
        id: 'init',
        step: 0,
        kind: 'system',
        playerText: '凌晨 01:55 · 第7区 24H 无人便利店',
        narration: '微酸雨顺着玻璃门滑落，屏幕跳出房租 6 天倒计时。沈瑶收起滴水的黑伞，把一只哑光存储盒推过收银台，指尖似有若无地擦过你的手背。',
        speeches: [
          { actor: 'shenyao', name: '沈瑶', mood: 'flirty', text: '帮我放在你柜台下面的个人储物格里两天，别连网，也别问里面是什么。后天夜里我来取，五百信用点现结——或者，你也可以开个更让我感兴趣的条件。' },
        ],
        executed: ['初始场景：第7区 24H 无人便利店（在场：沈瑶）'],
        rejected: [],
        usedAi: false,
      },
    ],
  }
}

// ============================================================================
// 2. 确定性程序子系统（时间/房租、地图、经济、6维需求、背包、掷骰、手机）
// ============================================================================

function advanceClock(next, mins, executed, floats) {
  const delta = Math.max(0, Math.round(Number(mins) || 0))
  if (!delta) return
  const before = next.timeMinutes ?? 115
  const total = before + delta
  // 生理需求随时间自然缓慢消耗（0 LLM！）
  const hours = delta / 60
  next.needs.hunger = clamp(next.needs.hunger - Math.round(hours * 5), 0, 100)
  next.needs.energy = clamp(next.needs.energy - Math.round(hours * 6), 0, 100)

  if (total >= 1440) {
    next.day = (next.day || 1) + 1
    next.timeMinutes = total % 1440
    next.weather = WEATHERS[(next.day - 1) % WEATHERS.length]
    next.rentDaysLeft = Math.max(0, (next.rentDaysLeft ?? 6) - 1)
    executed.push(`进入第 ${next.day} 天（天气：${next.weather}）`)
    floats.push({ text: `📅 第 ${next.day} 天 · ${next.weather}`, tone: 'blue' })
    if (next.rentDaysLeft === 0) {
      next.rentDaysLeft = 7
      if (next.cash >= 800) {
        next.cash -= 800
        addLedger(next, '自动扣缴本周房租', '-800 信用点')
        executed.push('自动扣缴本周房租 800 信用点')
        floats.push({ text: '🏠 扣房租 -800', tone: 'warn' })
      } else {
        const shortfall = 800 - next.cash
        next.cash = 0
        next.debt += shortfall
        next.needs.stress = clamp(next.needs.stress + 15, 0, 100)
        addLedger(next, '房租不足转入债务', `+${shortfall} 债务`)
        executed.push(`房租不足，${shortfall} 信用点转入债务（压力 +15）`)
        floats.push({ text: `⚠️ 房租欠款 +${shortfall}`, tone: 'warn' })
      }
    }
  } else {
    next.timeMinutes = total
    floats.push({ text: `⏱️ +${delta}分 (${formatClock(total).text})`, tone: 'blue' })
  }
}

function getPresentNpcs(state) {
  return Object.entries(state.contacts || {})
    .filter(([, c]) => c?.present)
    .map(([id, c]) => ({ id, ...NPCS[id], ...c }))
}

function findInv(state, itemId) {
  return (state.inventory || []).find((i) => i.id === itemId)
}

function addInv(state, itemId, qty = 1) {
  const row = findInv(state, itemId)
  if (row) row.qty += qty
  else state.inventory.push({ id: itemId, qty })
}

function removeInv(state, itemId, qty = 1) {
  const row = findInv(state, itemId)
  if (!row || row.qty < qty) return false
  row.qty -= qty
  if (row.qty <= 0) state.inventory = state.inventory.filter((i) => i.id !== itemId)
  return true
}

// 场景专属工具（仅在对应城区或打开手机时挂载在末尾，0 破缓存）
const SCENE_TOOLS = {
  'dist-rust': [
    {
      name: 'stash_box',
      signature: 'stash_box({ accept: boolean, condition?: string })',
      desc: '决定是否帮沈瑶把哑光存储盒藏进便利店储物格（接单记入任务并加声望/信任，热度 +6）',
      execute(params, next, executed, rejected, floats) {
        const accept = params?.accept !== false
        const task = (next.tasks || []).find((t) => t.id === 't-box')
        if (accept) {
          if (task) task.status = 'ongoing'
          next.heat = clamp(next.heat + 6, 0, 100)
          next.streetRep = clamp(next.streetRep + 4, 0, 100)
          if (next.contacts?.shenyao) next.contacts.shenyao.trust = clamp(next.contacts.shenyao.trust + 8, 0, 100)
          const cond = String(params?.condition || '五百信用点现结')
          next.currentAction = `把哑光存储盒锁进柜台下的个人储物格（约定：${cond}）`
          executed.push(`接下沈瑶寄存委托（信任 +8，声望 +4，热度 +6）`)
          floats.push({ text: '📦 已藏入储物格', tone: 'gold' })
          floats.push({ text: '🔥 热度 +6', tone: 'warn' })
          addMemory(next, `接下了沈瑶的哑光存储盒寄存，约定条件：${cond}`, ['沈瑶', '存储盒', '委托'])
        } else {
          if (task) task.status = 'declined'
          next.currentAction = '把哑光存储盒推回给了沈瑶，拒绝卷入风险'
          executed.push('拒绝了沈瑶的寄存委托（安全但错失报酬）')
          floats.push({ text: '🚫 拒绝寄存', tone: 'blue' })
        }
      },
    },
    {
      name: 'night_shift_work',
      signature: 'night_shift_work({ hours: 1~4 })',
      desc: '在便利店老实值班赚表世界工资（每小时 +45 信用点，消耗精力与时间）',
      execute(params, next, executed, rejected, floats) {
        const hrs = clamp(params?.hours ?? 2, 1, 4)
        const earn = hrs * 45
        next.cash += earn
        next.needs.stress = clamp(next.needs.stress + hrs * 3, 0, 100)
        addLedger(next, `便利店值班 ${hrs} 小时`, `+${earn} 信用点`)
        next.currentAction = `守在便利店收银台值班 ${hrs} 小时`
        executed.push(`值班 ${hrs} 小时，收入 +${earn} 信用点`)
        floats.push({ text: `💰 +${earn} 信用点`, tone: 'gold' })
        advanceClock(next, hrs * 60, executed, floats)
      },
    },
  ],
  'dist-abyss': [
    {
      name: 'sell_contraband',
      signature: 'sell_contraband({ itemId: "item-data-stick" })',
      desc: '在暗潮地下街把违禁灰产销赃换成黑钱（热度 +10，街头声望 +5）',
      execute(params, next, executed, rejected, floats) {
        const itemId = String(params?.itemId || 'item-data-stick')
        const def = ITEM_CATALOG[itemId]
        if (!def || !def.contraband) {
          rejected.push(`黑市只收里世界违禁品（如 item-data-stick）`)
          return
        }
        if (!removeInv(next, itemId, 1)) {
          rejected.push(`背包里没有「${def.name}」`)
          floats.push({ text: '🔒 背包无此灰产', tone: 'warn' })
          return
        }
        next.shadowWallet += def.price
        next.heat = clamp(next.heat + 10, 0, 100)
        next.streetRep = clamp(next.streetRep + 5, 0, 100)
        addLedger(next, `暗潮街销赃「${def.name}」`, `+${def.price} 黑钱`)
        next.currentAction = `在暗潮街低声脱手了「${def.name}」`
        executed.push(`黑市销赃「${def.name}」，获得 +${def.price} 黑钱（热度 +10）`)
        floats.push({ text: `🕶️ +${def.price} 黑钱`, tone: 'gold' })
        floats.push({ text: '🔥 热度 +10', tone: 'warn' })
        advanceClock(next, 25, executed, floats)
        addMemory(next, `在第9区暗潮街把「${def.name}」卖了 ${def.price} 黑钱。`, ['里世界', '黑市', def.name])
      },
    },
    {
      name: 'launder_cash',
      signature: 'launder_cash({ amount: number })',
      desc: '通过地下渠道将黑钱洗成表世界现金（抽成 15%，热度 +5）',
      execute(params, next, executed, rejected, floats) {
        const amount = clamp(params?.amount || next.shadowWallet, 1, next.shadowWallet || 1)
        if (next.shadowWallet < amount || amount <= 0) {
          rejected.push(`黑市钱包余额不足（当前 ${next.shadowWallet}）`)
          floats.push({ text: '💸 黑钱不足', tone: 'warn' })
          return
        }
        const clean = Math.floor(amount * 0.85)
        next.shadowWallet -= amount
        next.cash += clean
        next.heat = clamp(next.heat + 5, 0, 100)
        addLedger(next, `地下洗白 ${amount} 黑钱`, `+${clean} 信用点`)
        executed.push(`洗白 ${amount} 黑钱 → 到账 ${clean} 信用点（热度 +5）`)
        floats.push({ text: `💳 到账 +${clean} 信用点`, tone: 'gold' })
        advanceClock(next, 20, executed, floats)
      },
    },
  ],
  'dist-neon': [
    {
      name: 'buy_supplies',
      signature: 'buy_supplies({ itemId: "item-coffee"|"item-bento"|"item-cigarette"|"item-perfume" })',
      desc: '在第5区商业中环购买表世界补给品',
      execute(params, next, executed, rejected, floats) {
        const def = ITEM_CATALOG[params?.itemId]
        if (!def || def.contraband) {
          rejected.push('中环商店只卖表世界日用品（coffee/bento/cigarette/perfume）')
          return
        }
        if (next.cash < def.price) {
          rejected.push(`现金不足（需要 ${def.price}，当前 ${next.cash}）`)
          floats.push({ text: '💸 现金不足', tone: 'warn' })
          return
        }
        next.cash -= def.price
        addInv(next, def.id, 1)
        addLedger(next, `购买「${def.name}」`, `-${def.price} 信用点`)
        executed.push(`花 ${def.price} 信用点购入「${def.name}」`)
        floats.push({ text: `🛍️ 购入 ${def.name}`, tone: 'gold' })
        advanceClock(next, 15, executed, floats)
      },
    },
  ],
  'dist-cloud': [
    {
      name: 'corp_negotiate',
      signature: 'corp_negotiate({ topic: string, difficulty?: 40~80 })',
      desc: '在云梯商务港发起一次正式社交/商业交涉（由程序掷 1d100 + 信用加值判定成败！）',
      execute(params, next, executed, rejected, floats) {
        const diff = clamp(params?.difficulty ?? 55, 30, 85)
        const roll = Math.floor(Math.random() * 100) + 1
        const bonus = Math.floor((next.socialCredit - 50) / 3)
        const total = roll + bonus
        const ok = total >= diff
        const topic = String(params?.topic || '商务外包')
        if (ok) {
          next.cash += 260
          next.socialCredit = clamp(next.socialCredit + 3, 0, 100)
          addLedger(next, `商务交涉成功：${topic}`, '+260 信用点')
          executed.push(`掷骰检定成功（1d100=${roll}${bonus >= 0 ? '+' : ''}${bonus}=${total} ≥ ${diff}）：拿下「${topic}」，获得 +260 信用点`)
          floats.push({ text: `🎲 检定成功 (${total}≥${diff})`, tone: 'gold' })
        } else {
          next.needs.stress = clamp(next.needs.stress + 8, 0, 100)
          executed.push(`掷骰检定失败（1d100=${roll}${bonus >= 0 ? '+' : ''}${bonus}=${total} < ${diff}）：交涉「${topic}」碰壁（压力 +8）`)
          floats.push({ text: `🎲 检定失败 (${total}<${diff})`, tone: 'warn' })
        }
        advanceClock(next, 45, executed, floats)
      },
    },
  ],
  phone: [
    {
      name: 'send_comm',
      signature: 'send_comm({ to: "shenyao"|"chenbo"|"linxi"|"luze", content: string })',
      desc: '通过加密终端给联系人发消息（可约对方到当前城区碰面）',
      execute(params, next, executed, rejected, floats) {
        const toId = String(params?.to || 'shenyao')
        const npc = NPCS[toId]
        const toName = npc ? npc.name : toId
        const content = String(params?.content || '').trim().slice(0, 120)
        if (!content) { rejected.push('讯息内容不能为空'); return }
        next.phone.messages = [
          ...(next.phone.messages || []),
          { id: `m-${next.step}-${Date.now() % 1000}`, day: next.day, from: '你', to: toName, text: content },
        ].slice(-20)
        executed.push(`加密终端发讯息给「${toName}」：「${content.slice(0, 22)}」`)
        floats.push({ text: `📱 发讯息给 ${toName}`, tone: 'blue' })
        addMemory(next, `用手机给${toName}发了讯息：「${content}」`, ['手机', toName])
      },
    },
    {
      name: 'roll_check',
      signature: 'roll_check({ reason: string, difficulty: 30~85 })',
      desc: '由程序执行一次公平的 1d100 风险/说服/暗网检定',
      execute(params, next, executed, rejected, floats) {
        const diff = clamp(params?.difficulty ?? 50, 20, 90)
        const roll = Math.floor(Math.random() * 100) + 1
        const ok = roll >= diff
        const reason = String(params?.reason || '风险检定')
        executed.push(`程序掷骰 [${reason}]：1d100=${roll} vs 难度 ${diff} → ${ok ? '成功' : '失败'}`)
        floats.push({ text: `🎲 ${reason} ${ok ? '成功' : '失败'} (${roll}/${diff})`, tone: ok ? 'gold' : 'warn' })
      },
    },
  ],
}

function activeSceneId(state) {
  return state.phoneOpen ? 'phone' : state.districtId
}

function dispatchAction(prevState, action, target, detail = '', category = 'self', actor = 'player') {
  const next = structuredClone(prevState)
  const executed = []
  const rejected = []
  const floats = []
  const actKey = String(action || '').trim()
  const tgt = String(target || '').trim()
  const desc = String(detail || '').trim()

  // 1) 城区移动（自动更新表里世界 & 切换该区常驻在场人物）
  if (actKey === 'move' && DISTRICTS[tgt]) {
    const dest = DISTRICTS[tgt]
    const prev = DISTRICTS[next.districtId] || DISTRICTS['dist-rust']
    next.districtId = dest.id
    next.worldMode = dest.worldMode
    next.phoneOpen = false
    // 更新在场人物：该城区的默认人物在场，其他离场（真正实现离场 0 字隔离！）
    for (const [id, npc] of Object.entries(NPCS)) {
      if (next.contacts[id]) {
        next.contacts[id].present = npc.homeDistrict === dest.id
      }
    }
    const presentNames = getPresentNpcs(next).map((n) => n.name).join('、') || '暂无熟人'
    next.currentAction = `抵达【${dest.label}】（在场：${presentNames}）`
    executed.push(`移动到「${dest.label}」（${dest.worldMode === 'shadow' ? '里世界' : '表世界'}，在场：${presentNames}）`)
    floats.push({ text: `${dest.icon} ${dest.short}`, tone: dest.worldMode === 'shadow' ? 'pink' : 'blue' })
    if (prev.id !== dest.id) advanceClock(next, 30, executed, floats)
    next.lastFloats = floats
    return { state: next, executed, rejected, floats, mode: 'rule' }
  }

  // 2) 使用背包道具
  if (actKey === 'use' && ITEM_CATALOG[tgt]) {
    const def = ITEM_CATALOG[tgt]
    if (!def.usable) {
      rejected.push(`「${def.name}」不可直接使用（需在里世界交易或作为筹码）`)
      floats.push({ text: '🔒 不可直接使用', tone: 'warn' })
      next.lastFloats = floats
      return { state: next, executed, rejected, floats, mode: 'rule' }
    }
    if (!removeInv(next, tgt, 1)) {
      rejected.push(`背包里没有「${def.name}」`)
      floats.push({ text: '🔒 道具不足', tone: 'warn' })
      next.lastFloats = floats
      return { state: next, executed, rejected, floats, mode: 'rule' }
    }
    const msg = def.apply(next)
    next.currentAction = msg
    executed.push(msg)
    floats.push({ text: `✨ ${def.name}`, tone: 'gold' })
    advanceClock(next, 10, executed, floats)
    next.lastFloats = floats
    return { state: next, executed, rejected, floats, mode: 'rule' }
  }

  // 3) 切换人物在场/离场
  if (actKey === 'toggle_presence' && next.contacts[tgt]) {
    const c = next.contacts[tgt]
    c.present = !c.present
    const nm = NPCS[tgt]?.name || tgt
    executed.push(c.present ? `「${nm}」来到当前场景（已进入上下文）` : `「${nm}」离场（已 0 字隔离）`)
    floats.push({ text: c.present ? `👤 ${nm} 到场` : `👋 ${nm} 离场`, tone: 'blue' })
    next.lastFloats = floats
    return { state: next, executed, rejected, floats, mode: 'rule' }
  }

  // 4) 休息睡觉到次日 09:00
  if (actKey === 'sleep') {
    const cur = next.timeMinutes ?? 115
    const delta = cur < 540 ? (540 - cur) : (1440 - cur + 540)
    next.needs.energy = clamp(next.needs.energy + 45, 0, 100)
    next.needs.stress = clamp(next.needs.stress - 15, 0, 100)
    executed.push('回到落脚处休整睡眠（精力 +45，压力 -15）')
    floats.push({ text: '🌙 精力 +45', tone: 'gold' })
    advanceClock(next, delta, executed, floats)
    next.lastFloats = floats
    return { state: next, executed, rejected, floats, mode: 'rule' }
  }

  // 5) 开关手机虚拟场景
  if (actKey === 'toggle_phone') {
    next.phoneOpen = !next.phoneOpen
    executed.push(next.phoneOpen ? '打开加密手机（进入手机虚拟场景，末尾挂载通讯/检定工具）' : '收起手机（退出手机场景，0 字隔离）')
    floats.push({ text: next.phoneOpen ? '📱 打开手机' : '📱 收起手机', tone: 'blue' })
    next.lastFloats = floats
    return { state: next, executed, rejected, floats, mode: 'rule' }
  }

  // 6) 自由动作兜底（开放双轨！）
  const actorName = NPCS[actor]?.name || (actor === 'player' ? '你' : actor)
  const summary = desc || (tgt ? `${actorName}${actKey}（${tgt}）` : `${actorName}：${actKey}`)
  next.currentAction = summary
  executed.push(`自由行动：${summary}`)
  floats.push({ text: `🎬 ${summary.slice(0, 16)}`, tone: 'blue' })
  if (summary.length >= 4) addMemory(next, summary, [category, actKey, actorName].filter(Boolean))
  next.lastFloats = floats
  return { state: next, executed, rejected, floats, mode: 'freeform' }
}

function buildIsolatedContext(state) {
  const dist = DISTRICTS[state.districtId] || DISTRICTS['dist-rust']
  const clock = formatClock(state.timeMinutes ?? 115)
  const present = getPresentNpcs(state)
  const absent = Object.entries(state.contacts || {})
    .filter(([, c]) => !c?.present)
    .map(([id]) => NPCS[id]?.name || id)

  const perceptions = []
  const activeModules = []
  const isolatedModules = []

  // 1) 场景与时钟
  const locText = `第 ${state.day} 天 ${clock.text}（${clock.label} · ${state.weather}），位于【${dist.label} · ${dist.locationName}】（${dist.worldMode === 'shadow' ? '里世界' : '表世界'}）。`
  perceptions.push(`- ${locText}`)
  activeModules.push({ id: 'map', title: '城区与时间', text: locText })

  // 2) 在场人物切片（离场角色 0 字隔离！）
  if (present.length) {
    const pLine = present.map((n) => `${n.id}(${n.name}，${n.role}，信任${n.trust}/亲密${n.intimacy}，性格：${n.persona}；当下：${n.note})`).join('；')
    perceptions.push(`- 当前在场人物：${pLine}`)
    activeModules.push({ id: 'npcs', title: `在场人物(${present.map((n) => n.name).join('、')})`, text: pLine })
  }
  if (absent.length) {
    isolatedModules.push({ id: 'absent-npcs', title: `离场人物(${absent.join('、')})` })
  }

  // 3) 生理需求（仅告急项才注入，正常项 0 字隔离！）
  const alerts = []
  if (state.needs.hunger < 30) alerts.push('肚子很饿')
  if (state.needs.energy < 30) alerts.push('精力告急很疲惫')
  if (state.needs.stress > 70) alerts.push('精神压力极大')
  if (alerts.length) {
    const t = `主角身体告急：${alerts.join('、')}。`
    perceptions.push(`- ${t}`)
    activeModules.push({ id: 'needs', title: '生理告急', text: t })
  } else {
    isolatedModules.push({ id: 'needs', title: '6维生理需求（正常）' })
  }

  // 4) 风险与债务（仅高风险或临近房租才注入！）
  const riskAlerts = []
  if (state.heat >= 45) riskAlerts.push(`通缉热度偏高(${state.heat})，需防风声`)
  if (state.rentDaysLeft <= 2) riskAlerts.push(`房租 800 信用点仅剩 ${state.rentDaysLeft} 天到期`)
  if (riskAlerts.length) {
    const t = `危机提醒：${riskAlerts.join('；')}。`
    perceptions.push(`- ${t}`)
    activeModules.push({ id: 'risk', title: '风险与账单预警', text: t })
  } else {
    isolatedModules.push({ id: 'risk', title: '风险/账单/经济明细' })
  }

  // 5) 手机虚拟场景（关机时 0 字隔离！）
  if (state.phoneOpen) {
    const msgs = (state.phone?.messages || []).slice(-3).map((m) => `${m.from}→${m.to}:${m.text}`).join('；')
    const news = (state.phone?.news || []).slice(0, 2).map((n) => n.title).join('；')
    const t = `已打开加密手机。最近讯息：${msgs}。城市新闻：${news}`
    perceptions.push(`- ${t}`)
    activeModules.push({ id: 'phone', title: '手机虚拟场景', text: t })
  } else {
    isolatedModules.push({ id: 'phone', title: '手机与城市新闻' })
  }

  const sceneKey = activeSceneId(state)
  const sceneTools = SCENE_TOOLS[sceneKey] || []
  const sceneToolsBlock = sceneTools.map((t) => `- ${t.signature}：${t.desc}`).join('\n')

  const otherDists = Object.values(DISTRICTS)
    .filter((d) => d.id !== state.districtId)
    .map((d) => `${d.id}(${d.short})`)
    .join(' / ')
  const usableItems = (state.inventory || [])
    .filter((i) => ITEM_CATALOG[i.id]?.usable)
    .map((i) => `${i.id}(${ITEM_CATALOG[i.id].name}×${i.qty})`)
    .join(' / ')

  const affordanceBlock = state.phoneOpen
    ? '- 已打开手机，优先使用下方场景工具（send_comm / roll_check）'
    : [
        `- self_act.move: ${otherDists}`,
        ...(usableItems ? [`- item_act.use: ${usableItems}`] : []),
      ].join('\n')

  return {
    perceptionBlock: perceptions.join('\n'),
    affordanceBlock,
    sceneToolsBlock,
    report: {
      activeScene: sceneKey,
      activeModules,
      isolatedModules,
      sceneTools: sceneTools.map((t) => ({ name: t.name, signature: t.signature })),
      memoryCountHidden: (state.memories || []).length,
    },
  }
}

// ============================================================================
// 3. 唯一常驻共用演戏 Agent + 6 基础工具 + 1 场景工具壳（零 gameId）
// ============================================================================

function defaultChoicesForScene(state) {
  if (state.phoneOpen) {
    return [
      '给沈瑶发条加密讯息，问她风声紧不紧',
      '给陈伯发消息打听第9区暗潮街今晚的行情',
      '在暗网上做一次 1d100 情报风险检定',
    ]
  }
  if (state.districtId === 'dist-abyss') {
    return [
      '找地下中间人把加密离线存储棒脱手换成黑钱',
      '打听最近第2区数据保密条例引发的黑市波动',
      '把黑市钱包里的钱走地下渠道洗白成信用点',
    ]
  }
  if (state.districtId === 'dist-cloud') {
    return [
      '和陆泽聊一笔高回报的安全审计外包，顺便掷骰检定',
      '试探陆泽知不知道沈瑶最近在查什么',
      '点一杯上城区黑咖，观察酒廊里的企业高管动向',
    ]
  }
  if (state.districtId === 'dist-neon') {
    return [
      '和林汐聊聊最近第5区的新项目，顺便买份热食便当',
      '打听表世界商业圈最近有没有好赚的体面兼职',
      '买一瓶雪松香水整理下仪容，再去上城区见人',
    ]
  }
  return [
    '和在场的人搭话，顺便看看今晚便利店值班有没有异常',
    '泡杯热黑咖提提神，盘算下本周 800 信用点房租怎么凑',
    '打开加密手机，看看城市新闻和联系人有没有新动静',
  ]
}

const DIRECTOR_SYSTEM = [
  '你是近未来都市生存推演游戏《2038 新港城》的【共用演出 Agent】，负责扮演当前在场的所有 NPC（如沈瑶、陈伯、林汐、陆泽），文风写实冷峻、带都市烟火与成人社交张力。',
  '游戏的时间、房租、金钱、6 维生理需求、背包、表里世界地图和掷骰检定全部由程序模拟，你不需要算任何数字。',
  '【你的 6 基础工具 + 1 场景动态工具壳】',
  '1. `self_act({ actor, action, target?, detail? })`：自身行动（移动用 action="move"，其余任意自由动作直接写中文动词与 detail）。',
  '2. `item_act({ actor, action, target?, detail? })`：物品互动（使用背包道具用 action="use"，其余自由描写）。',
  '3. `social_act({ actor, action, target?, detail? })`：人物间肢体/社交动作（自由填写）。',
  '4. `use_scene_tool({ tool, params })`：调用本轮末尾「当前场景专属工具」（如便利店 stash_box / night_shift_work、第9区 sell_contraband / launder_cash、第2区 corp_negotiate、手机 send_comm / roll_check）。',
  '5. `feel({ actor, trustDelta, intimacyDelta?, reason })`：由你自主决定某位在场 NPC 对主角的信任（-10~+10）或亲密（-10~+10）变化。',
  '6. `recall({ query })`：需要回忆过去经历时按需检索程序记忆库。',
  '7. `speak({ actor, speech, mood, narration? })`：输出简短环境/动作旁白（可选）与指定在场 NPC 的台词（30~100字）。只允许让「当前在场人物」发言，离场人物禁止开口！',
  '8. `submit_choices({ choices })`：仅当收到「生成候选项」内部工单时调用，提交 3 条紧贴当下剧情张力的玩家候选项（每条 12~28 字，风格区分：务实 / 试探 / 大胆）；此时不要推进剧情、不要调用 speak。',
].join('\n')

export function apply(ctx) {
  const tavern = ctx.tavern
  if (!tavern || !tavern.capabilities?.gameMode) return

  const turnStorage = new AsyncLocalStorage()
  let fallbackSlot = null
  const getSlot = () => turnStorage.getStore() || fallbackSlot

  const runPhysical = (catKey, args) => {
    const slot = getSlot()
    if (!slot) return { ok: false, error: '当前没有活跃回合' }
    const res = dispatchAction(slot.state, args.action, args.target, args.detail, catKey, args.actor || 'player')
    slot.state = res.state
    slot.executed.push(...res.executed)
    slot.rejected.push(...res.rejected)
    slot.floats.push(...res.floats)
    slot.physicalCalls += 1
    return { ok: res.rejected.length === 0, mode: res.mode, executed: res.executed, rejected: res.rejected }
  }

  tavern.member({
    name: 'director',
    title: '新港城演出 Agent（共用）',
    system: DIRECTOR_SYSTEM,
    tools: [
      {
        name: 'self_act',
        description: '角色自身行动（move 切换城区，或任意自由动作）',
        parameters: {
          type: 'object',
          properties: {
            actor: { type: 'string', description: '行动者 ID（player / shenyao / chenbo / linxi / luze）' },
            action: { type: 'string', description: '动作名（特定动作 move，或任意自由动词）' },
            target: { type: 'string' },
            detail: { type: 'string' },
          },
          required: ['action'],
        },
        execute: async (args) => runPhysical('self', args),
      },
      {
        name: 'item_act',
        description: '对物品行动（use 使用背包道具，或任意自由物品互动）',
        parameters: {
          type: 'object',
          properties: {
            actor: { type: 'string' },
            action: { type: 'string' },
            target: { type: 'string' },
            detail: { type: 'string' },
          },
          required: ['action'],
        },
        execute: async (args) => runPhysical('item', args),
      },
      {
        name: 'social_act',
        description: '角色间的肢体或社交动作',
        parameters: {
          type: 'object',
          properties: {
            actor: { type: 'string' },
            action: { type: 'string' },
            target: { type: 'string' },
            detail: { type: 'string' },
          },
          required: ['action'],
        },
        execute: async (args) => runPhysical('social', args),
      },
      {
        name: 'use_scene_tool',
        description: '调用本轮末尾临时挂载的当前城区/手机专属工具',
        parameters: {
          type: 'object',
          properties: {
            tool: { type: 'string', description: '场景工具名' },
            params: { type: 'object', description: '场景工具参数' },
          },
          required: ['tool'],
        },
        execute: async (args) => {
          const slot = getSlot()
          if (!slot) return { ok: false, error: '当前没有活跃回合' }
          const sceneKey = activeSceneId(slot.state)
          const def = (SCENE_TOOLS[sceneKey] || []).find((t) => t.name === args.tool)
          if (!def) {
            const msg = `当前场景（${sceneKey}）没有工具「${args.tool}」`
            slot.rejected.push(msg)
            return { ok: false, error: msg }
          }
          const next = structuredClone(slot.state)
          const ex = []
          const rj = []
          const fl = []
          def.execute(args.params || {}, next, ex, rj, fl)
          slot.state = next
          slot.executed.push(...ex)
          slot.rejected.push(...rj)
          slot.floats.push(...fl)
          slot.sceneToolCalls += 1
          return { ok: rj.length === 0, executed: ex, rejected: rj }
        },
      },
      {
        name: 'feel',
        description: '自主调整某位在场 NPC 对主角的信任或亲密度',
        parameters: {
          type: 'object',
          properties: {
            actor: { type: 'string', description: 'NPC ID（shenyao / chenbo / linxi / luze）' },
            trustDelta: { type: 'integer', description: '信任变化 -10~+10' },
            intimacyDelta: { type: 'integer', description: '亲密变化 -10~+10' },
            reason: { type: 'string' },
          },
          required: ['actor', 'reason'],
        },
        execute: async (args) => {
          const slot = getSlot()
          if (!slot) return { ok: false }
          const c = slot.state.contacts?.[args.actor]
          if (!c) return { ok: false, error: '未知人物' }
          const dt = clamp(args.trustDelta || 0, -10, 10)
          const di = clamp(args.intimacyDelta || 0, -10, 10)
          if (dt) {
            c.trust = clamp(c.trust + dt, 0, 100)
            slot.floats.push({ text: `🤝 ${NPCS[args.actor]?.name}信任 ${dt > 0 ? '+' : ''}${dt}`, tone: dt > 0 ? 'blue' : 'warn' })
          }
          if (di) {
            c.intimacy = clamp(c.intimacy + di, 0, 100)
            slot.floats.push({ text: `💕 ${NPCS[args.actor]?.name}亲密 ${di > 0 ? '+' : ''}${di}`, tone: di > 0 ? 'pink' : 'warn' })
          }
          slot.executed.push(`${NPCS[args.actor]?.name}态度变化：信任${dt >= 0 ? '+' : ''}${dt}/亲密${di >= 0 ? '+' : ''}${di}（${args.reason}）`)
          slot.feelCalls += 1
          return { ok: true, trust: c.trust, intimacy: c.intimacy }
        },
      },
      {
        name: 'recall',
        description: '按关键词检索被隔离的程序记忆库',
        parameters: {
          type: 'object',
          properties: { query: { type: 'string' } },
          required: ['query'],
        },
        execute: async (args) => {
          const slot = getSlot()
          if (!slot) return { ok: false, memories: [] }
          const q = String(args.query || '').toLowerCase()
          const hits = (slot.state.memories || []).filter((m) => m.text.toLowerCase().includes(q) || (m.tags || []).some((t) => t.toLowerCase().includes(q)))
          slot.recallCalls += 1
          return { ok: true, memories: (hits.length ? hits : (slot.state.memories || []).slice(-3)).map((m) => `第${m.day}天：${m.text}`) }
        },
      },
      {
        name: 'speak',
        description: '输出环境旁白（可选）及指定在场 NPC 的台词（支持同轮多个在场人物依次发言）',
        parameters: {
          type: 'object',
          properties: {
            actor: { type: 'string', description: '发言 NPC ID（shenyao/chenbo/linxi/luze）或 narrator' },
            speech: { type: 'string', description: '台词内容（30~100字）' },
            mood: { type: 'string', enum: Object.keys(MOODS) },
            narration: { type: 'string', description: '简短环境/神态旁白（可选）' },
          },
          required: ['actor', 'speech'],
        },
        execute: async (args) => {
          const slot = getSlot()
          if (!slot) return { ok: false }
          const actorId = String(args.actor || 'narrator')
          if (actorId !== 'narrator' && slot.state.contacts?.[actorId]) {
            slot.state.contacts[actorId].mood = MOODS[args.mood] ? args.mood : slot.state.contacts[actorId].mood
          }
          if (args.narration) slot.narration = String(args.narration).trim()
          slot.speeches.push({
            actor: actorId,
            name: NPCS[actorId]?.name || '旁白',
            mood: args.mood || 'calm',
            text: String(args.speech || '').trim(),
          })
          return { ok: true }
        },
      },
      {
        name: 'submit_choices',
        description: '仅在收到生成候选项工单时调用，提交 3 条供玩家点击的下一步剧情候选项',
        parameters: {
          type: 'object',
          properties: {
            choices: {
              type: 'array',
              items: { type: 'string' },
              description: '3 条紧贴当下剧情的下一步玩家候选项（每条 12~28 字）',
            },
          },
          required: ['choices'],
        },
        execute: async (args) => {
          const slot = getSlot()
          if (!slot) return { ok: false }
          const cleaned = Array.isArray(args?.choices)
            ? args.choices.map((c) => String(c || '').trim()).filter(Boolean).slice(0, 4)
            : []
          if (cleaned.length) slot.choices = cleaned
          return { ok: true, count: cleaned.length }
        },
      },
    ],
  })

  async function invokeDirector({ gameId, prompt, context, signal, fallbackAgent }) {
    const startMs = Date.now()
    if (typeof tavern.runTask === 'function') {
      try {
        const res = await tavern.runTask({
          gameId,
          member: 'director',
          history: 'conversation',
          fromUser: true,
          prompt,
          ...(context ? { context } : {}),
          signal,
          acceptWithoutText: true,
        })
        return { text: res?.text || '', mode: 'ephemeral-tail-context', ms: Date.now() - startMs }
      } catch {
        if (typeof fallbackAgent === 'function') {
          const res = await fallbackAgent({ id: 'director', member: 'director', system: DIRECTOR_SYSTEM, prompt: [context, prompt].filter(Boolean).join('\n\n') })
          return { text: res?.text || '', mode: 'fallback-agent', ms: Date.now() - startMs }
        }
      }
    }
    return { text: '', mode: 'none', ms: 0 }
  }

  tavern.gameMode({
    name: 'newport-sim',
    title: '2038 新港城（程序引擎版）',
    version: 1,

    async create() {
      return toCleanJson({
        state: createInitialState(),
        events: [{ type: 'game-started', at: Date.now() }],
      })
    },

    async advance({ gameId, state, input, signal, agent }) {
      const payload = input && typeof input === 'object' ? input : {}
      const kind = payload.kind === 'chat' ? 'chat' : payload.kind === 'generate-choices' ? 'generate-choices' : 'ui-action'
      const playerText = typeof payload.text === 'string' ? payload.text.trim() : ''
      const nextStep = (state.step || 0) + 1
      const nextStats = { ...(state.agentStats || { calls: 0, physicalCalls: 0, sceneToolCalls: 0, feelCalls: 0, recallCalls: 0 }) }

      // 路径 0：用户手动触发生成候选项 → 追加给正文常驻 director 会话（100% 吃满缓存），ephemeral:true 跑完自动裁尾巴！
      if (kind === 'generate-choices') {
        const working = structuredClone(state)
        const iso = buildIsolatedContext(working)
        const slot = { state: working, executed: [], rejected: [], floats: [], speeches: [], narration: '', choices: [], physicalCalls: 0, sceneToolCalls: 0, feelCalls: 0, recallCalls: 0 }
        fallbackSlot = slot

        const ephemeralContext = [
          '【内部工单：仅生成候选项（本轮跑完会自动从会话中裁掉，不留存上下文）】',
          '当下状态与在场人物：',
          iso.perceptionBlock,
          ...(iso.sceneToolsBlock ? ['当前场景专属工具参考：', iso.sceneToolsBlock] : []),
          '请只调用一次 submit_choices({ choices: [3条候选项] }) 提交下一步玩家候选项（风格区分：务实 / 试探 / 大胆），不要推进剧情、不要调用 speak。',
        ].join('\n')

        if (typeof tavern.runTask === 'function') {
          try {
            await turnStorage.run(slot, () => tavern.runTask({
              gameId,
              member: 'director',
              history: 'conversation',
              ephemeral: true,
              fromUser: true,
              prompt: '（内部工单：请基于当前局势调用 submit_choices 生成 3 条下一步玩家候选项，不要调用 speak）',
              context: ephemeralContext,
              signal,
              acceptWithoutText: true,
            }))
            nextStats.calls += 1
          } finally {
            if (fallbackSlot === slot) fallbackSlot = null
          }
        }

        working.choices = slot.choices.length ? slot.choices : defaultChoicesForScene(working)
        working.agentStats = nextStats
        working.lastFloats = [{ text: `✨ 已生成 ${working.choices.length} 条候选项`, tone: 'blue' }]
        // 既不写入 working.history（UI 不可见），ephemeral:true 也已把 director 会话裁回原边界（后续上下文 0 残留）！
        return toCleanJson({ state: working, events: [{ type: 'choices-generated', count: working.choices.length }] })
      }

      // 路径 A：按钮直连程序（0 LLM！）
      if (kind === 'ui-action') {
        let res
        if (payload.sceneTool) {
          const next = structuredClone(state)
          const ex = []
          const rj = []
          const fl = []
          const def = (SCENE_TOOLS[activeSceneId(next)] || []).find((t) => t.name === payload.sceneTool)
          if (def) def.execute(payload.params || {}, next, ex, rj, fl)
          else rj.push(`当前场景无工具：${payload.sceneTool}`)
          next.lastFloats = fl
          res = { state: next, executed: ex, rejected: rj, floats: fl }
        } else {
          res = dispatchAction(state, payload.action, payload.target, payload.detail, 'self', 'player')
        }
        const after = res.state
        after.step = nextStep
        after.choices = []
        if (res.executed.length) after.pendingForAgent = [...(state.pendingForAgent || []), ...res.executed].slice(-6)
        const iso = buildIsolatedContext(after)
        after.agentStats = nextStats
        after.lastTrace = {
          step: nextStep,
          kind: 'ui-action',
          playerInput: payload.label || payload.action || payload.sceneTool,
          executed: res.executed,
          rejected: res.rejected,
          isolation: iso.report,
          agent: { skipped: true, reason: '确定性程序按钮（0 LLM）' },
        }
        after.history = [
          ...(state.history || []).slice(-59),
          {
            id: `step-${nextStep}`,
            step: nextStep,
            kind: 'ui-action',
            playerText: payload.label || payload.action || '快捷操作',
            narration: '',
            speeches: [],
            executed: res.executed,
            rejected: res.rejected,
            usedAi: false,
          },
        ]
        return toCleanJson({ state: after, events: [{ type: 'step-completed', step: nextStep, usedAi: false }] })
      }

      // 路径 B：语言输入 → 共用演出 Agent（fromUser:true + 末尾临时隔离上下文）
      const working = structuredClone(state)
      working.step = nextStep
      working.lastFloats = []
      const iso = buildIsolatedContext(working)
      const slot = { state: working, executed: [], rejected: [], floats: [], speeches: [], narration: '', choices: [], physicalCalls: 0, sceneToolCalls: 0, feelCalls: 0, recallCalls: 0 }
      fallbackSlot = slot

      const pending = Array.isArray(state.pendingForAgent) ? state.pendingForAgent : []
      const ephemeralContext = [
        '【新港城实时系统提醒（仅本轮有效，阅后即焚）】',
        ...(pending.length ? [`刚才主角执行过的操作：${pending.join('；')}`] : []),
        '当下状态与在场人物：',
        iso.perceptionBlock,
        ...(iso.sceneToolsBlock ? ['当前场景专属工具（用 use_scene_tool 调用）：', iso.sceneToolsBlock] : []),
        '基础行动参考（也支持任意自由动作）：',
        iso.affordanceBlock,
      ].join('\n')
      const promptPreview = `【持久化历史仅存】${playerText}\n\n【本轮末尾临时注入（阅后即焚）】\n${ephemeralContext}`

      let res = { text: '', mode: 'none', ms: 0 }
      try {
        res = await turnStorage.run(slot, () => invokeDirector({ gameId, prompt: playerText, context: ephemeralContext, signal, fallbackAgent: agent }))
        nextStats.calls += 1
        nextStats.physicalCalls += slot.physicalCalls
        nextStats.sceneToolCalls += slot.sceneToolCalls
        nextStats.feelCalls += slot.feelCalls
        nextStats.recallCalls += slot.recallCalls
      } finally {
        if (fallbackSlot === slot) fallbackSlot = null
      }

      const finalState = slot.state
      if (!slot.speeches.length && res.text?.trim()) {
        const firstPresent = getPresentNpcs(finalState)[0]
        slot.speeches.push({
          actor: firstPresent ? firstPresent.id : 'narrator',
          name: firstPresent ? firstPresent.name : '旁白',
          mood: 'calm',
          text: res.text.trim().slice(0, 220),
        })
      }

      finalState.choices = []
      finalState.lastFloats = slot.floats
      finalState.pendingForAgent = []
      finalState.agentStats = nextStats
      finalState.lastTrace = {
        step: nextStep,
        kind: 'chat',
        playerInput: playerText,
        executed: slot.executed,
        rejected: slot.rejected,
        isolation: iso.report,
        agent: {
          mode: res.mode,
          ms: res.ms,
          promptChars: ephemeralContext.length + playerText.length,
          promptPreview,
        },
      }
      finalState.history = [
        ...(state.history || []).slice(-59),
        {
          id: `step-${nextStep}`,
          step: nextStep,
          kind: 'chat',
          playerText,
          narration: slot.narration,
          speeches: slot.speeches,
          executed: slot.executed,
          rejected: slot.rejected,
          usedAi: true,
        },
      ]
      return toCleanJson({ state: finalState, events: [{ type: 'step-completed', step: nextStep, usedAi: true }] })
    },

    project({ state }) {
      const clock = formatClock(state.timeMinutes ?? 115)
      const district = DISTRICTS[state.districtId] || DISTRICTS['dist-rust']
      const presentNpcs = getPresentNpcs(state)
      return toCleanJson({
        state,
        clock,
        district,
        presentNpcs,
        sceneTools: (SCENE_TOOLS[activeSceneId(state)] || []).map((t) => ({ name: t.name, signature: t.signature, desc: t.desc })),
        catalog: CATALOG,
      })
    },
  })
}
