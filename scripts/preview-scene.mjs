// Draws a picture theme to PNG files and checks it: node scripts/preview-scene.mjs <file in src/scenes, without .tsx> <output folder>
// Needs rsvg-convert (brew install librsvg). Writes <name>.png, <name>-taps.png (tap areas) and <name>-alone.png (each object as it is asked).
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const [name, out] = process.argv.slice(2)
if (!name || !out) throw new Error('usage: preview-scene.mjs <scene file> <output folder>')
mkdirSync(out, { recursive: true })
const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } })
try {
  const scene = Object.values(await server.ssrLoadModule(`/src/scenes/${name}.tsx`)).find((x) => x?.objects)
  const { cropAround } = await server.ssrLoadModule('/src/lib/scenes.ts')
  if (!existsSync('src/data/words.json')) throw new Error('run npm run content first')
  const words = new Map(JSON.parse(readFileSync('src/data/words.json', 'utf8')).map((w) => [w.el, w]))

  const all = [scene.backdrop, ...scene.objects.map((o, i) => h('g', { key: i }, o.art))]
  const svg = (file, width, box, ...kids) => {
    const f = join(out, file)
    writeFileSync(`${f}.svg`, renderToStaticMarkup(h('svg', { xmlns: 'http://www.w3.org/2000/svg', viewBox: box.join(' ') }, h('rect', { x: box[0], y: box[1], width: box[2], height: box[3], fill: '#f8ead2' }), ...kids)))
    execFileSync('rsvg-convert', ['-w', String(width), '-o', `${f}.png`, `${f}.svg`])
  }
  const full = [0, 0, scene.width, scene.height]
  const frame = (o) => (o.frames ?? [o.box]).map(([x, y, w, hh], i) => h('rect', { key: `f${i}`, x: x - 4, y: y - 4, width: w + 8, height: hh + 8, rx: 9, fill: 'none', stroke: '#f26a00', strokeWidth: 4 }))
  svg(name, 900, full, ...all)
  svg(`${name}-taps`, 900, full, ...all, ...scene.objects.flatMap((o, i) => o.hits.map(([x, y, w, hh], j) => h('g', { key: `${i}-${j}` }, h('rect', { x, y, width: w, height: hh, fill: `hsl(${i * 47} 80% 50%)`, fillOpacity: 0.18, stroke: `hsl(${i * 47} 80% 35%)` }), h('text', { x: x + 2, y: y + 8, fontSize: 7 }, o.word)))))
  const cols = 5
  const cells = scene.objects.map((o, i) => {
    const [x, y] = [(i % cols) * 110, Math.floor(i / cols) * 90]
    const [bx, by, bw, bh] = o.box
    const box = o.needsRoom ? cropAround(scene, o.box) : [bx - 5, by - 5, bw + 10, bh + 10]
    return h('g', { key: i }, h('svg', { x: x + 4, y: y + 4, width: 102, height: 68, viewBox: box.join(' ') }, ...(o.needsRoom ? [...all, ...frame(o)] : [o.art])), h('text', { x: x + 6, y: y + 84, fontSize: 9 }, o.word))
  })
  svg(`${name}-alone`, 1200, [0, 0, cols * 110, Math.ceil(cells.length / cols) * 90], ...cells)

  const problems = []
  const inside = ([x, y, w, hh], px, py) => px >= x && px < x + w && py >= y && py < y + hh
  scene.objects.forEach((o, i) => {
    const word = words.get(o.word)
    if (!word) problems.push(`${o.word}: not in the word list`)
    else console.log(`${o.word} | ${o.ru ?? word.ru} | ${word.phrases.map((p, k) => `${k === (o.phrase ?? 0) ? '* ' : ''}${p.el.replace('___', p.answer)}`).join(' | ')}`)
    const above = scene.objects.slice(i + 1).flatMap((x) => x.hits)
    let free = 0
    for (const b of o.hits) {
      if (Math.min(b[2], b[3]) < 34) problems.push(`${o.word}: tap area narrower than 34`)
      if (b[0] < 0 || b[1] < 0 || b[0] + b[2] > scene.width || b[1] + b[3] > scene.height) problems.push(`${o.word}: tap area leaves the picture`)
      for (let x = b[0]; x < b[0] + b[2]; x += 2) for (let y = b[1]; y < b[1] + b[3]; y += 2) if (!above.some((a) => inside(a, x, y))) free += 4
    }
    if (free <= 1500) problems.push(`${o.word}: only ${free} units of tap area are not covered by later objects (needs more than 1500)`)
  })
  const names = scene.objects.map((o) => o.word)
  if (new Set(names).size !== names.length) problems.push('a word appears twice')
  if ([...scene.order].sort().join() !== [...names].sort().join()) problems.push('order and objects list different words')
  console.log(problems.length ? `PROBLEMS\n${problems.join('\n')}` : `OK, ${names.length} objects`)
} finally {
  await server.close()
}
