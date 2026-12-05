import { readFile, readdir, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { writeZipEntries } from '/Users/cf/Workspace/dsh-tavern/tavern-plugin/lib/domain/zip-entries.js'
import { pluginManifestProblem } from '/Users/cf/Workspace/dsh-tavern/tavern-plugin/lib/domain/plugin-manifest.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const target = process.argv[2] || '/Users/cf/Downloads/新港城-2038-程序引擎版.dshcard'
const iconSource = path.join(here, 'assets/main.png')
const pluginDir = path.join(here, 'plugin')

const pluginManifest = JSON.parse(await readFile(path.join(pluginDir, 'package.json'), 'utf8'))
const manifestProblem = pluginManifestProblem(pluginManifest)
if (manifestProblem) throw new Error(pluginDir + ': ' + manifestProblem)

const card = {
  spec: 'chara_card_v3',
  spec_version: '3.0',
  data: {
    name: '2038 新港城（程序引擎版）',
    description:
      '2038 年新港城：表世界秩序与里世界暗流并行的近未来都市生存推演（程序引擎改造版）。时间与房租、表里 4 城区地图、双轨经济账本、6 维生理需求、背包、多人物离场隔离、1d100 掷骰与加密手机全部由程序确定性模拟，1 个共用演出 Agent 仅按场景接收末尾隔离上下文与动态场景工具。',
    personality: '写实冷峻、都市烟火与欲望暗涌交织的近未来表里都市群像世界。',
    scenario: '第 2/5/7/9 四区交错的新港城，凌晨微酸雨中的第 7 区 24H 无人便利店。',
    first_mes: '凌晨 01:55，微酸雨顺着第7区 24H 无人便利店的玻璃门滑落。沈瑶把一只哑光存储盒推过收银台……',
    mes_example: '',
    creator_notes:
      '按「可扩展的上下文设计（程序 = 世界模拟器，LLM = 语义函数）」重构的 2038 新港城：砍掉 1.3 万字 <initvar> 与 [mvu_update]，8 大子系统全部下沉为确定性程序模块，单轮上下文压至 ~500 字。',
    system_prompt: '',
    post_history_instructions: '',
    tags: ['赛博都市', '生存推演', '表里世界', '全屏游戏', '程序引擎', 'DSHT'],
    creator: 'DSH Scalable Context Engine',
    character_version: '1.0.0',
    alternate_greetings: [],
    extensions: {
      dsh_tavern: {
        schemaVersion: 1,
        assetBindings: { boundPackIds: [] },
        stage: { enabled: false },
        gameMode: 'newport-engine:newport-sim',
      },
    },
    assets: [
      { type: 'icon', uri: 'embeded://assets/icon/images/main.png', name: 'main', ext: 'png' },
    ],
  },
}

const manifest = {
  format: 'dshcard',
  formatVersion: 1,
  card: {
    version: '1.0.0',
    title: '2038 新港城（程序引擎版）',
    author: 'DSH Scalable Context Engine',
  },
  requires: { tavernApi: 2 },
  plugins: [
    {
      name: pluginManifest.name,
      path: 'plugins/newport-engine/',
      purpose: '2038 新港城 8 大确定性程序子系统 + 多 NPC 共用演出 Agent + 赛博雨夜全屏游戏 UI',
    },
  ],
}

const entries = [
  { path: 'card.json', content: JSON.stringify(card, null, 2) },
  { path: 'assets/icon/images/main.png', content: await readFile(iconSource) },
  { path: 'dsh.json', content: JSON.stringify(manifest, null, 2) },
]

async function collect(dir, prefix) {
  const out = []
  for (const name of await readdir(dir)) {
    const full = path.join(dir, name)
    const st = await stat(full)
    if (st.isDirectory()) out.push(...(await collect(full, prefix + name + '/')))
    else out.push({ path: prefix + name, content: await readFile(full) })
  }
  return out
}

entries.push(...(await collect(pluginDir, 'plugins/newport-engine/')))
await writeFile(target, writeZipEntries(entries))
console.log('已成功生成：' + target + ' (' + entries.length + ' files)')
