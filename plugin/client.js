window.__ModuleLoader__.load({
  id: 'newport-engine',
  factory: (require) => {
    const React = require('react')
    const h = React.createElement
    const STYLE_ID = 'newport-engine-v1-styles'

    function ensureStyles() {
      if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return
      const style = document.createElement('style')
      style.id = STYLE_ID
      style.textContent = `
        @keyframes npFloat {
          0% { opacity: 0; transform: translateY(12px); }
          18% { opacity: 1; transform: translateY(0); }
          82% { opacity: 1; transform: translateY(-16px); }
          100% { opacity: 0; transform: translateY(-28px); }
        }
        .np-root {
          box-sizing: border-box;
          width: 100%;
          height: 100%;
          min-height: 640px;
          display: grid;
          grid-template-columns: minmax(0, 1.38fr) minmax(330px, 0.92fr);
          gap: 12px;
          padding: 12px;
          color: #e8f1f8;
          font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "SF Pro Text", sans-serif;
          overflow: hidden;
        }
        @media (max-width: 920px) { .np-root { grid-template-columns: 1fr; overflow-y: auto; height: auto; } }
        .np-surface { background: radial-gradient(circle at 15% 10%, #102838 0%, #0b121c 52%, #070a10 100%); }
        .np-shadow { background: radial-gradient(circle at 18% 12%, #2e1129 0%, #140b18 52%, #08060c 100%); }
        .np-glass {
          background: rgba(255,255,255,0.048);
          border: 1px solid rgba(255,255,255,0.1);
          backdrop-filter: blur(16px);
          border-radius: 16px;
        }
        .np-stage { display: flex; flex-direction: column; overflow: hidden; min-height: 600px; position: relative; }
        .np-hud {
          display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px;
          padding: 10px 12px; border-bottom: 1px solid rgba(255,255,255,0.08); background: rgba(6,10,16,0.55);
        }
        .np-pill {
          display: inline-flex; align-items: center; gap: 4px; padding: 3px 8px; border-radius: 999px;
          font-size: 11px; font-weight: 600; background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.1);
        }
        .np-btn {
          border: 1px solid rgba(255,255,255,0.14); background: rgba(255,255,255,0.07); color: #eef6ff;
          border-radius: 10px; padding: 6px 10px; font-size: 11px; font-weight: 600; cursor: pointer;
        }
        .np-btn:hover:not(:disabled) { background: rgba(255,255,255,0.15); }
        .np-btn:disabled { opacity: 0.45; cursor: not-allowed; }
        .np-btn-primary { background: linear-gradient(135deg, #2596be, #6c5ce7); border-color: transparent; color: #fff; }
        .np-btn-shadow { background: linear-gradient(135deg, #c0397b, #6c3483); border-color: transparent; color: #fff; }
        .np-btn-active { background: rgba(56, 189, 248, 0.22); border-color: rgba(56, 189, 248, 0.7); color: #d6f3ff; }
        .np-feed {
          flex: 1; min-height: 200px; overflow-y: auto; padding: 10px 14px;
          display: flex; flex-direction: column; gap: 10px; background: rgba(5,8,14,0.38);
        }
        .np-msg-user {
          align-self: flex-end; max-width: 82%; padding: 8px 12px; border-radius: 13px 13px 4px 13px;
          background: rgba(56, 189, 248, 0.22); border: 1px solid rgba(56, 189, 248, 0.4); font-size: 13px; line-height: 1.5;
        }
        .np-msg-npc {
          align-self: flex-start; max-width: 88%; padding: 10px 13px; border-radius: 4px 13px 13px 13px;
          background: rgba(15, 22, 34, 0.85); border: 1px solid rgba(255,255,255,0.11); font-size: 13px; line-height: 1.6;
        }
        .np-msg-narration {
          align-self: stretch; padding: 7px 11px; border-radius: 10px; font-size: 12px; line-height: 1.55;
          background: rgba(255,255,255,0.04); border-left: 3px solid rgba(56, 189, 248, 0.55); color: rgba(232,241,248,0.8);
        }
        .np-floats { position: absolute; top: 56px; right: 14px; display: flex; flex-direction: column; gap: 6px; pointer-events: none; z-index: 8; }
        .np-float { padding: 5px 11px; border-radius: 999px; font-size: 12px; font-weight: 700; animation: npFloat 2.6s ease forwards; box-shadow: 0 6px 16px rgba(0,0,0,0.4); }
        .np-deck { display: flex; flex-direction: column; overflow: hidden; min-height: 600px; }
        .np-tabs { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; padding: 9px; border-bottom: 1px solid rgba(255,255,255,0.08); }
        .np-body { flex: 1; overflow-y: auto; padding: 10px; display: flex; flex-direction: column; gap: 10px; }
        .np-card { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.09); border-radius: 12px; padding: 10px; }
        .np-title { font-size: 11px; font-weight: 700; color: rgba(232,241,248,0.68); margin-bottom: 8px; display: flex; justify-content: space-between; }
        .np-grid2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 7px; }
        .np-input { flex: 1; background: rgba(255,255,255,0.07); border: 1px solid rgba(255,255,255,0.14); border-radius: 10px; color: #fff; padding: 9px 11px; font-size: 13px; outline: none; }
        .np-pre { white-space: pre-wrap; word-break: break-word; font-size: 11px; line-height: 1.5; background: rgba(0,0,0,0.38); border-radius: 8px; padding: 8px; max-height: 180px; overflow-y: auto; color: #cde2f5; margin: 6px 0 0; }
      `
      document.head.appendChild(style)
    }

    function toneStyle(tone) {
      if (tone === 'gold') return { background: 'rgba(250,200,72,0.94)', color: '#241700' }
      if (tone === 'pink') return { background: 'rgba(232,102,164,0.94)', color: '#240514' }
      if (tone === 'warn') return { background: 'rgba(244,98,98,0.94)', color: '#260404' }
      return { background: 'rgba(56,189,248,0.94)', color: '#051a26' }
    }

    return {
      name: 'newport-engine',
      inject: ['tavernUi'],
      apply(ctx) {
        const ui = ctx.tavernUi
        if (!ui || typeof ui.registerGameModeView !== 'function') return

        function Lobby({ busy, start }) {
          ensureStyles()
          return h(
            'div',
            { className: 'np-surface', style: { width: '100%', height: '100%', minHeight: 540, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, color: '#e8f1f8' } },
            h(
              'div',
              { className: 'np-glass', style: { maxWidth: 480, width: '100%', padding: 24, textAlign: 'center' } },
              h('div', { style: { fontSize: 20, fontWeight: 800, marginBottom: 8 } }, '2038 新港城 · 程序引擎版'),
              h('div', { style: { fontSize: 13, color: 'rgba(232,241,248,0.72)', lineHeight: 1.65, marginBottom: 18 } },
                '8 大世界子系统（时间/房租、表里 4 城区、双轨经济、6 维需求、背包、多人离场隔离、1d100 掷骰、手机虚拟场景）全由确定性程序托管；1 个共用演出 Agent 仅按场景接收精简末尾上下文。'),
              h('button', { className: 'np-btn np-btn-primary', disabled: busy, onClick: () => start(), style: { width: '100%', padding: '11px', fontSize: 14 } }, busy ? '正在载入新港城…' : '进入 2038 新港城'),
            ),
          )
        }

        function GameView({ data, revision, busy, error, resume, advance }) {
          ensureStyles()
          const [tab, setTab] = React.useState('map')
          const [draft, setDraft] = React.useState('')
          const [pendingUserText, setPendingUserText] = React.useState('')
          const endRef = React.useRef(null)

          const state = data?.state
          const clock = data?.clock || { text: '01:55', label: '深夜', icon: '🌌' }
          const district = data?.district
          const presentNpcs = data?.presentNpcs || []
          const catalog = data?.catalog
          const histLen = state?.history?.length || 0

          React.useEffect(() => {
            if (!busy && pendingUserText) setPendingUserText('')
          }, [busy, histLen])

          React.useEffect(() => {
            if (endRef.current?.scrollIntoView) endRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' })
          }, [histLen, busy, pendingUserText])

          if (!state || !catalog || !district) return h('div', { style: { padding: 24, color: '#ccc' } }, '正在载入新港城…')

          const isShadow = state.worldMode === 'shadow'
          const mapImg = ui.assetUrl(isShadow ? 'newport-shadow.webp' : 'newport-surface.webp')
          const lastTrace = state.lastTrace

          const actBtn = (payload) => {
            if (busy) return
            advance({ kind: 'ui-action', ...payload })
          }

          const sendChat = (textArg) => {
            const text = String(textArg ?? draft).trim()
            if (!text || busy) return
            setDraft('')
            setPendingUserText(text)
            advance({ kind: 'chat', text })
          }

          const dynamicChoices = Array.isArray(state.choices) ? state.choices : []
          const generateChoices = () => {
            if (busy) return
            advance({ kind: 'generate-choices' })
          }

          return h(
            'div',
            { className: `np-root ${isShadow ? 'np-shadow' : 'np-surface'}` },

            // ==================== 左侧主舞台 ====================
            h(
              'div',
              { className: 'np-glass np-stage' },
              // 顶部 HUD
              h(
                'div',
                { className: 'np-hud' },
                h(
                  'div',
                  { style: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 } },
                  h('span', { className: 'np-pill', style: { background: isShadow ? 'rgba(192,57,123,0.32)' : 'rgba(56,189,248,0.2)' } }, isShadow ? '🕶️ 里世界' : '🌆 表世界'),
                  h('span', { className: 'np-pill' }, `第${state.day}天 ${clock.text} ${clock.icon}${state.weather}`),
                  h('span', { className: 'np-pill', style: { color: '#ffd97d' } }, `💵 ${state.cash}`),
                  state.shadowWallet > 0 ? h('span', { className: 'np-pill', style: { color: '#f5a5d8' } }, `🕶️ ${state.shadowWallet}`) : null,
                  h('span', { className: 'np-pill', style: { color: state.rentDaysLeft <= 2 ? '#ff9999' : '#cbe0ff' } }, `🏠 房租${state.rentDaysLeft}天`),
                  h('span', { className: 'np-pill', style: { color: state.heat >= 45 ? '#ff9999' : '#ccc' } }, `🔥 热度${state.heat}`),
                ),
                h(
                  'div',
                  { style: { display: 'flex', gap: 6 } },
                  h('button', { className: `np-btn ${state.phoneOpen ? 'np-btn-active' : ''}`, disabled: busy, onClick: () => { if (!state.phoneOpen) setTab('phone'); actBtn({ action: 'toggle_phone', label: state.phoneOpen ? '收起加密手机' : '打开加密手机' }) } }, state.phoneOpen ? '📱 收起' : '📱 手机'),
                  h('button', { className: 'np-btn', disabled: busy, onClick: () => actBtn({ action: 'sleep', label: '回住处休息到明早 09:00' }) }, '🌙 休息'),
                ),
              ),

              error
                ? h('div', { style: { padding: '8px 12px', background: 'rgba(220,50,50,0.25)', fontSize: 12, display: 'flex', justifyContent: 'space-between' } },
                    h('span', null, `执行出错：${error}`),
                    h('button', { className: 'np-btn', onClick: () => resume() }, '恢复'))
                : null,

              // 飘字
              h(
                'div',
                { className: 'np-floats', key: `fl-${revision}-${state.step}` },
                ...(state.lastFloats || []).map((f, i) => h('div', { key: i, className: 'np-float', style: { ...toneStyle(f.tone), animationDelay: `${i * 0.1}s` } }, f.text)),
              ),

              // 紧凑现场卡（城区实景缩略 + 在场人物）
              h(
                'div',
                { style: { display: 'flex', gap: 12, padding: '10px 12px', borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(0,0,0,0.24)', alignItems: 'center' } },
                h('img', { src: mapImg, alt: '新港城地图', style: { width: 92, height: 62, objectFit: 'cover', borderRadius: 10, border: '1px solid rgba(255,255,255,0.16)', flexShrink: 0 } }),
                h(
                  'div',
                  { style: { minWidth: 0, flex: 1 } },
                  h('div', { style: { fontSize: 13, fontWeight: 800 } }, `${district.icon} ${district.label} · ${district.locationName}`),
                  h('div', { style: { fontSize: 11, color: '#9ee4ff', marginTop: 3 } },
                    `在场人物：${presentNpcs.length ? presentNpcs.map((n) => `${n.name}(信任${n.trust})`).join('、') : '无人（仅主角）'}`,
                  ),
                  state.currentAction ? h('div', { style: { fontSize: 11, color: 'rgba(232,241,248,0.7)', marginTop: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } }, `动态：${state.currentAction}`) : null,
                ),
              ),

              // 可滚动对话列表
              h(
                'div',
                { className: 'np-feed' },
                ...(state.history || []).map((item, idx) =>
                  h(
                    'div',
                    { key: item.id || idx, style: { display: 'flex', flexDirection: 'column', gap: 6 } },
                    item.step > 0
                      ? h('div', { className: 'np-msg-user' },
                          h('div', null, item.playerText),
                          item.kind !== 'chat' ? h('div', { style: { fontSize: 10, opacity: 0.65, textAlign: 'right', marginTop: 2 } }, '⚡ 按钮直达 · 0 LLM') : null)
                      : null,
                    (item.executed?.length || item.rejected?.length)
                      ? h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: 5, justifyContent: 'center' } },
                          ...(item.executed || []).map((ex, i) => h('span', { key: `e-${i}`, style: { fontSize: 11, padding: '2px 8px', borderRadius: 999, background: 'rgba(72,218,148,0.14)', border: '1px solid rgba(72,218,148,0.3)', color: '#a8f5cc' } }, `✓ ${ex}`)),
                          ...(item.rejected || []).map((rj, i) => h('span', { key: `r-${i}`, style: { fontSize: 11, padding: '2px 8px', borderRadius: 999, background: 'rgba(244,98,98,0.16)', border: '1px solid rgba(244,98,98,0.35)', color: '#ffb8b8' } }, `✗ ${rj}`)))
                      : null,
                    item.narration ? h('div', { className: 'np-msg-narration' }, item.narration) : null,
                    ...(item.speeches || []).map((sp, si) =>
                      h('div', { key: `sp-${si}`, className: 'np-msg-npc' },
                        h('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 3 } },
                          h('strong', { style: { color: '#7dd3fc' } }, sp.name),
                          h('span', { style: { opacity: 0.55 } }, catalog.moods[sp.mood] || sp.mood)),
                        h('div', null, sp.text)),
                    ),
                  ),
                ),
                busy && pendingUserText
                  ? h('div', { className: 'np-msg-user' }, pendingUserText)
                  : null,
                busy ? h('div', { className: 'np-msg-npc', style: { opacity: 0.75 } }, '新港城演出 Agent 正在推演与调用工具…') : null,
                h('div', { ref: endRef }),
              ),

              // 手动触发候选项区（追加给正文 Agent，不进入对话列表）
              h(
                'div',
                { style: { display: 'flex', flexDirection: 'column', gap: 5, padding: '7px 12px 4px', borderTop: '1px solid rgba(255,255,255,0.08)', background: 'rgba(6,10,16,0.45)' } },
                h(
                  'div',
                  { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 } },
                  h('span', { style: { fontSize: 10, color: 'rgba(186,230,253,0.72)', fontWeight: 700 } }, dynamicChoices.length ? '✨ 剧情候选项（点击直接发送）' : '✨ 候选项（按需手动生成，不污染对话列表）'),
                  h(
                    'button',
                    {
                      className: 'np-btn',
                      disabled: busy,
                      style: { padding: '3px 9px', fontSize: 11, borderColor: 'rgba(56,189,248,0.45)', color: '#bae6fd' },
                      onClick: () => generateChoices(),
                    },
                    busy ? '生成中…' : (dynamicChoices.length ? '🔄 重新生成' : '✨ 生成候选项'),
                  ),
                ),
                ...dynamicChoices.map((q, idx) =>
                  h(
                    'button',
                    {
                      key: `${state.step}-ch-${idx}`,
                      className: 'np-btn',
                      disabled: busy,
                      style: { textAlign: 'left', padding: '7px 10px', fontSize: 12, lineHeight: 1.4, background: 'rgba(56,189,248,0.09)', borderColor: 'rgba(56,189,248,0.25)' },
                      onClick: () => sendChat(q),
                    },
                    `${idx + 1}. ${q}`,
                  ),
                ),
              ),
              h(
                'div',
                { style: { display: 'flex', gap: 8, padding: '8px 12px 12px' } },
                h('input', {
                  className: 'np-input',
                  value: draft,
                  disabled: busy,
                  placeholder: '输入行动或对话（共用 Agent 仅接收在场切片 + 末尾场景工具）…',
                  onChange: (e) => setDraft(e.target.value),
                  onKeyDown: (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChat() } },
                }),
                h('button', { className: `np-btn ${isShadow ? 'np-btn-shadow' : 'np-btn-primary'}`, disabled: busy || !draft.trim(), onClick: () => sendChat() }, busy ? '推演中…' : '发送'),
              ),
            ),

            // ==================== 右侧 5 页签控制台 ====================
            h(
              'div',
              { className: 'np-glass np-deck' },
              h(
                'div',
                { className: 'np-tabs' },
                ...[
                  ['map', '🗺️ 地图'],
                  ['npcs', '👤 人物'],
                  ['bag', '🎒 需求'],
                  ['phone', state.phoneOpen ? '📱 手机●' : '📱 手机'],
                  ['iso', '🧠 隔离'],
                ].map(([id, label]) => h('button', { key: id, className: `np-btn ${tab === id ? 'np-btn-active' : ''}`, style: { padding: '6px 2px', fontSize: 11 }, onClick: () => setTab(id) }, label)),
              ),
              h(
                'div',
                { className: 'np-body' },

                // Tab 1: 地图与当前城区快捷操作
                tab === 'map'
                  ? [
                      h('div', { key: 'm-img', className: 'np-card' },
                        h('div', { className: 'np-title' }, h('span', null, isShadow ? '🕶️ 2038 里世界实景地图' : '🌆 2038 表世界实景地图'), h('span', null, district.short)),
                        h('img', { src: mapImg, alt: '新港城地图', style: { width: '100%', height: 135, objectFit: 'cover', borderRadius: 10, marginBottom: 8 } }),
                        h('div', { className: 'np-grid2' },
                          ...Object.values(catalog.districts).map((d) =>
                            h('button', {
                              key: d.id,
                              className: `np-btn ${state.districtId === d.id ? 'np-btn-active' : ''}`,
                              disabled: busy,
                              style: { textAlign: 'left', padding: '8px' },
                              onClick: () => actBtn({ action: 'move', target: d.id, label: `前往 ${d.label}（+30分）` }),
                            },
                              h('div', { style: { fontSize: 12, fontWeight: 700 } }, `${d.icon} ${d.short}`),
                              h('div', { style: { fontSize: 10, opacity: 0.6, marginTop: 2 } }, d.worldMode === 'shadow' ? '里世界 · 黑市' : '表世界 · +30分')),
                          ),
                        ),
                      ),
                      h('div', { key: 'm-scene', className: 'np-card' },
                        h('div', { className: 'np-title' }, h('span', null, '⚡ 当前城区快捷行动（0 LLM）')),
                        h('div', { style: { display: 'flex', flexDirection: 'column', gap: 6 } },
                          state.districtId === 'dist-rust'
                            ? [
                                h('button', { key: 'wk', className: 'np-btn np-btn-primary', disabled: busy, onClick: () => actBtn({ sceneTool: 'night_shift_work', params: { hours: 2 }, label: '在便利店值班 2 小时（+90 信用点）' }) }, '🏪 便利店值班 2h（+90 信用点 / +120分）'),
                                h('button', { key: 'st', className: 'np-btn', disabled: busy, onClick: () => actBtn({ sceneTool: 'stash_box', params: { accept: true }, label: '把沈瑶的哑光存储盒藏入柜台下' }) }, '📦 接下沈瑶存储盒寄存（信任+8 / 热度+6）'),
                              ]
                            : null,
                          state.districtId === 'dist-abyss'
                            ? [
                                h('button', { key: 'sl', className: 'np-btn np-btn-shadow', disabled: busy, onClick: () => actBtn({ sceneTool: 'sell_contraband', params: { itemId: 'item-data-stick' }, label: '暗潮街销赃加密存储棒（+340 黑钱）' }) }, '🕶️ 销赃离线存储棒（+340 黑钱 / 热度+10）'),
                                h('button', { key: 'ln', className: 'np-btn', disabled: busy || state.shadowWallet <= 0, onClick: () => actBtn({ sceneTool: 'launder_cash', params: { amount: state.shadowWallet }, label: '地下渠道洗白全部黑钱' }) }, `💳 洗白黑钱（当前 ${state.shadowWallet}）`),
                              ]
                            : null,
                          state.districtId === 'dist-neon'
                            ? h('button', { className: 'np-btn np-btn-primary', disabled: busy, onClick: () => actBtn({ sceneTool: 'buy_supplies', params: { itemId: 'item-bento' }, label: '在第5区购买热食便当（-38 信用点）' }) }, '🍱 购买热食照烧便当（38 信用点）')
                            : null,
                          state.districtId === 'dist-cloud'
                            ? h('button', { className: 'np-btn np-btn-primary', disabled: busy, onClick: () => actBtn({ sceneTool: 'corp_negotiate', params: { topic: '安全审计外包', difficulty: 55 }, label: '在云梯港发起商务交涉掷骰检定' }) }, '🎲 发起商务交涉（程序 1d100 检定）')
                            : null,
                        ),
                      ),
                    ]
                  : null,

                // Tab 2: 多人物在场与离场隔离
                tab === 'npcs'
                  ? h('div', { className: 'np-card' },
                      h('div', { className: 'np-title' }, h('span', null, '👤 多人物在场生命周期（离场即 0 字隔离）')),
                      ...Object.values(catalog.npcs).map((npc) => {
                        const c = state.contacts?.[npc.id] || { present: false, trust: 0, intimacy: 0 }
                        return h('div', { key: npc.id, style: { padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.07)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 } },
                          h('div', null,
                            h('div', { style: { fontSize: 12, fontWeight: 700 } }, `${npc.name} `, h('span', { style: { fontSize: 10, color: c.present ? '#9ef0b8' : '#888' } }, c.present ? '● 在场' : '○ 离场(0字隔离)')),
                            h('div', { style: { fontSize: 10, opacity: 0.65, marginTop: 2 } }, `${npc.role} · 信任 ${c.trust} / 亲密 ${c.intimacy}`)),
                          h('button', { className: 'np-btn', disabled: busy, onClick: () => actBtn({ action: 'toggle_presence', target: npc.id, label: c.present ? `请 ${npc.name} 离场` : `约 ${npc.name} 到场` }) }, c.present ? '离场' : '到场'))
                      }))
                  : null,

                // Tab 3: 6 维生理需求与背包
                tab === 'bag'
                  ? [
                      h('div', { key: 'needs', className: 'np-card' },
                        h('div', { className: 'np-title' }, h('span', null, '🧬 6 维生理需求（正常时 0 字隔离，告急才注入）')),
                        h('div', { className: 'np-grid2' },
                          ...[
                            ['饱腹', state.needs.hunger, '#fbbf24'],
                            ['精力', state.needs.energy, '#38bdf8'],
                            ['整洁', state.needs.hygiene, '#34d399'],
                            ['心情', state.needs.mood, '#f472b6'],
                            ['欲望', state.needs.desire, '#c084fc'],
                            ['压力', state.needs.stress, '#f87171'],
                          ].map(([lb, val, col]) =>
                            h('div', { key: lb, style: { fontSize: 11 } },
                              h('div', { style: { display: 'flex', justifyContent: 'space-between', marginBottom: 3 } }, h('span', null, lb), h('strong', null, val)),
                              h('div', { style: { height: 6, borderRadius: 99, background: 'rgba(255,255,255,0.1)', overflow: 'hidden' } },
                                h('div', { style: { width: `${val}%`, height: '100%', background: col } }))),
                          ),
                        ),
                      ),
                      h('div', { key: 'inv', className: 'np-card' },
                        h('div', { className: 'np-title' }, h('span', null, '🎒 随身背包（点击直接使用，0 LLM）')),
                        ...(state.inventory || []).map((row) => {
                          const def = catalog.items[row.id]
                          if (!def) return null
                          return h('div', { key: row.id, style: { padding: '7px 0', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 } },
                            h('div', null,
                              h('div', { style: { fontSize: 12, fontWeight: 700 } }, `${def.name} ×${row.qty}${def.contraband ? ' 🕶️' : ''}`),
                              h('div', { style: { fontSize: 10, opacity: 0.6 } }, def.desc)),
                            def.usable
                              ? h('button', { className: 'np-btn np-btn-primary', disabled: busy, onClick: () => actBtn({ action: 'use', target: def.id, label: `使用「${def.name}」` }) }, '使用')
                              : h('span', { style: { fontSize: 10, color: '#f5a5d8' } }, '第9区销赃'))
                        }),
                      ),
                    ]
                  : null,

                // Tab 4: 手机虚拟场景 + 账本
                tab === 'phone'
                  ? [
                      h('div', { key: 'ph-top', className: 'np-card' },
                        h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
                          h('div', null,
                            h('div', { style: { fontSize: 12, fontWeight: 700, color: state.phoneOpen ? '#9ef0b8' : '#ffd97d' } }, state.phoneOpen ? '📱 手机场景已激活' : '📱 手机已收起（0 字隔离）'),
                            h('div', { style: { fontSize: 10, opacity: 0.6, marginTop: 2 } }, `债务：${state.debt} · 信用：${state.socialCredit} · 声望：${state.streetRep}`)),
                          h('button', { className: 'np-btn np-btn-primary', disabled: busy, onClick: () => actBtn({ action: 'toggle_phone', label: state.phoneOpen ? '收起手机' : '打开手机' }) }, state.phoneOpen ? '收起' : '打开')),
                      ),
                      h('div', { key: 'ph-news', className: 'np-card' },
                        h('div', { className: 'np-title' }, h('span', null, '📰 城市新闻与加密讯息')),
                        ...(state.phone?.news || []).map((n) => h('div', { key: n.id, style: { fontSize: 11, padding: '4px 0', color: '#bae6fd' } }, `• ${n.title}`)),
                        ...(state.phone?.messages || []).slice(-4).map((m) => h('div', { key: m.id, style: { fontSize: 11, padding: '5px 0', borderTop: '1px solid rgba(255,255,255,0.06)' } }, `${m.from}→${m.to}：${m.text}`)),
                      ),
                      h('div', { key: 'ph-lg', className: 'np-card' },
                        h('div', { className: 'np-title' }, h('span', null, '📒 自动收支账本（0 LLM）')),
                        ...(state.ledger || []).slice(0, 6).map((l) => h('div', { key: l.id, style: { fontSize: 11, display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' } },
                          h('span', null, `D${l.day} ${l.time} ${l.text}`),
                          h('strong', { style: { color: l.delta.startsWith('+') ? '#9ef0b8' : '#ffb8b8' } }, l.delta))),
                      ),
                    ]
                  : null,

                // Tab 5: 上下文隔离透视
                tab === 'iso'
                  ? [
                      h('div', { key: 'iso-box', className: 'np-card' },
                        h('div', { className: 'np-title' }, h('span', null, '🧠 可扩展上下文隔离透视（对比原卡 1.3 万字）')),
                        lastTrace?.isolation
                          ? h('div', { style: { display: 'flex', flexDirection: 'column', gap: 6, fontSize: 11, lineHeight: 1.55 } },
                              h('div', null, h('strong', { style: { color: '#9ef0b8' } }, '✓ 0 字隔离项：'), (lastTrace.isolation.isolatedModules || []).map((m) => m.title).join('、') || '无'),
                              h('div', null, h('strong', { style: { color: '#7dd3fc' } }, '👁️ 本轮注入切片：'), (lastTrace.isolation.activeModules || []).map((m) => m.title).join('、')),
                              h('div', null, h('strong', { style: { color: '#ffd97d' } }, '🧩 末尾场景工具：'), (lastTrace.isolation.sceneTools || []).map((t) => t.name).join('、') || '无'),
                              lastTrace.agent?.promptPreview
                                ? h('div', null,
                                    h('strong', { style: { color: '#f5a5d8' } }, `📨 本轮实际发给 Agent（仅 ${lastTrace.agent.promptChars} 字！）：`),
                                    h('pre', { className: 'np-pre' }, lastTrace.agent.promptPreview))
                                : h('div', { style: { opacity: 0.6 } }, '本步为纯程序按钮（0 LLM，0 字上下文）。'))
                          : h('div', { style: { fontSize: 12, opacity: 0.6 } }, '发一句话或点按钮后，这里实时展示新港城 8 大子系统的隔离报告与实际 Prompt 字数。'),
                      ),
                    ]
                  : null,
              ),
            ),
          )
        }

        ui.registerGameModeView({
          name: 'newport-sim',
          presentation: 'page',
          lobby: Lobby,
          render: GameView,
        })
      },
    }
  },
})
