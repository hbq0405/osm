import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { transformSync } from 'esbuild'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const demosPath = path.join(root, 'docs/.vitepress/theme/demos.ts')
const catalogPath = path.join(root, 'docs/.vitepress/theme/catalog.ts')
const docsRoot = path.join(root, 'docs')

async function loadTsModule(tsFile) {
  const source = fs.readFileSync(tsFile, 'utf8')
  const { code } = transformSync(source, { loader: 'ts', format: 'esm' })
  const dataUrl = `data:text/javascript;base64,${Buffer.from(code, 'utf8').toString('base64')}`
  return import(dataUrl)
}

function collectMarkdownFiles(dir) {
  const out = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...collectMarkdownFiles(full))
    else if (entry.name.endsWith('.md')) out.push(full)
  }
  return out
}

function collectTargetIds(blocks) {
  const ids = new Set()
  for (const block of blocks) {
    if (block.type === 'tabs' || block.type === 'cards' || block.type === 'fields' || block.type === 'list') {
      for (const item of block.items || []) {
        if (item.id) ids.add(item.id)
      }
    } else if (block.type === 'toolbar') {
      for (const btn of block.buttons || []) {
        if (btn.id) ids.add(btn.id)
      }
    } else if (block.type === 'tester') {
      if (block.buttonId) ids.add(block.buttonId)
    }
  }
  return ids
}

const errors = []

const { DEMO_SCENARIOS, DEMO_IDS } = await loadTsModule(demosPath)
const { demoGuideSlugs } = await loadTsModule(catalogPath)

const expectedIds = [
  'first-run',
  'smart-categories',
  'washing',
  'subscribe-assistant',
  'shared-resource',
  'media-management'
]

for (const id of expectedIds) {
  if (!DEMO_SCENARIOS[id]) errors.push(`Missing expected demo scenario: ${id}`)
}

for (const id of DEMO_IDS) {
  const scenario = DEMO_SCENARIOS[id]
  if (!scenario.title || !scenario.windowTitle || !Array.isArray(scenario.navItems) || scenario.navItems.length === 0) {
    errors.push(`Demo "${id}" has incomplete metadata`)
  }
  if (!Array.isArray(scenario.steps) || scenario.steps.length < 4) {
    errors.push(`Demo "${id}" should have at least 4 steps (found ${scenario.steps?.length ?? 0})`)
    continue
  }
  scenario.steps.forEach((step, idx) => {
    const label = `${id}#step${idx + 1}`
    if (!step.shortLabel || !step.title || !step.caption || !step.route || !step.targetId) {
      errors.push(`${label} is missing required text or targetId`)
    }
    if (!Array.isArray(step.blocks) || step.blocks.length === 0) {
      errors.push(`${label} has no UI blocks`)
    } else {
      const targetIds = collectTargetIds(step.blocks)
      if (!targetIds.has(step.targetId)) {
        errors.push(`${label} targetId "${step.targetId}" does not match any block element`)
      }
    }
  })
}

const mdFiles = collectMarkdownFiles(docsRoot)
const referencedIds = new Map()
const filesWithDemo = new Set()
const tagRegex = /<OsmDemoFlow\s+[^>]*id=["']([^"']+)["'][^>]*\/?>/g

for (const file of mdFiles) {
  const text = fs.readFileSync(file, 'utf8')
  const rel = path.relative(root, file).replace(/\\/g, '/')
  let match
  while ((match = tagRegex.exec(text)) !== null) {
    const id = match[1]
    if (!DEMO_SCENARIOS[id]) {
      errors.push(`Orphan <OsmDemoFlow id="${id}" /> reference in ${rel}`)
    } else {
      if (!referencedIds.has(id)) referencedIds.set(id, [])
      referencedIds.get(id).push(rel)
      filesWithDemo.add(rel)
    }
  }
}

for (const id of DEMO_IDS) {
  if (!referencedIds.has(id)) {
    errors.push(`Demo "${id}" is defined in demos.ts but never embedded in any markdown file`)
  }
}

for (const slug of demoGuideSlugs) {
  const rel = `docs/zh/guide/${slug}.md`
  if (!filesWithDemo.has(rel)) {
    errors.push(`catalog.ts marks "${slug}" as having a demo, but ${rel} has no <OsmDemoFlow />`)
  }
}

if (errors.length > 0) {
  console.error('❌ Demo verification failed:')
  for (const err of errors) console.error(`  - ${err}`)
  process.exit(1)
}

console.log(`✅ Verified ${DEMO_IDS.length} demo scenarios across ${filesWithDemo.size} guide pages:`)
for (const id of DEMO_IDS) {
  const pages = referencedIds.get(id) || []
  console.log(`  • ${id} (${DEMO_SCENARIOS[id].steps.length} steps) -> ${pages.join(', ')}`)
}
