import { useEffect, useMemo, useState } from 'react'
import type { Who } from './data'
import type { FlowNode } from './userflow'
import { withBase } from '../../lib/base'

const ROW = 40 // altezza di una riga
const H = 30 // altezza di un nodo
const PAD = 14 // margine interno del nodo
const GAP = 44 // spazio tra colonne
const M = 24 // margine del disegno
const FONT = '"Nunito Variable", ui-rounded, system-ui, sans-serif'

interface Placed { id: number; node: FlowNode; depth: number; y: number; w: number }

const roleFill: Record<Who, string> = {
  anziano: 'var(--color-primary)',
  caregiver: 'var(--color-sage)',
  esterno: 'var(--color-amber)',
  sms: 'var(--color-ink-soft)',
  sistema: 'var(--color-ink)',
}

let ctx: CanvasRenderingContext2D | null = null
const textWidth = (s: string, weight: number) => {
  ctx ??= document.createElement('canvas').getContext('2d')
  if (!ctx) return s.length * 7
  ctx.font = `${weight} 13px ${FONT}`
  return ctx.measureText(s).width
}
const weightOf = (n: FlowNode) => (n.kind === 'role' || n.kind === 'section' ? 800 : 700)

/** Disposizione ad albero: ogni foglia occupa una riga, il genitore sta a metà dei figli. */
function layout(root: FlowNode) {
  const placed: Placed[] = []
  const edges: [number, number][] = []
  const rowsCache = new Map<FlowNode, number>()
  const rows = (n: FlowNode): number => {
    if (rowsCache.has(n)) return rowsCache.get(n)!
    let r = 1
    if (n.join) r = Math.max(n.children?.length ?? 0, rows(n.join))
    else if (n.children?.length) r = n.children.reduce((a, c) => a + rows(c), 0)
    rowsCache.set(n, r)
    return r
  }
  const add = (node: FlowNode, depth: number, y: number) => {
    const w = textWidth(node.label, weightOf(node)) + PAD * 2 + (node.auto ? 34 : 0)
    const p = { id: placed.length, node, depth, y, w }
    placed.push(p)
    return p
  }
  const place = (node: FlowNode, depth: number, top: number): Placed => {
    const r = rows(node)
    if (node.join && node.children) {
      const off = top + (r - node.children.length) / 2
      const kids = node.children.map((c, i) => add(c, depth + 1, (off + i + 0.5) * ROW))
      const self = add(node, depth, ((kids[0].y + kids[kids.length - 1].y) / 2))
      const j = place(node.join, depth + 2, top + (r - rows(node.join)) / 2)
      kids.forEach((k) => { edges.push([self.id, k.id]); edges.push([k.id, j.id]) })
      return self
    }
    if (node.children?.length) {
      let cursor = top
      const kids = node.children.map((c) => { const k = place(c, depth + 1, cursor); cursor += rows(c); return k })
      const self = add(node, depth, (kids[0].y + kids[kids.length - 1].y) / 2)
      kids.forEach((k) => edges.push([self.id, k.id]))
      return self
    }
    return add(node, depth, (top + 0.5) * ROW)
  }
  place(root, 0, 0)

  const maxDepth = Math.max(...placed.map((p) => p.depth))
  const colW = Array.from({ length: maxDepth + 1 }, (_, d) => Math.max(...placed.filter((p) => p.depth === d).map((p) => p.w)))
  const colX = colW.map((_, d) => M + colW.slice(0, d).reduce((a, w) => a + w + GAP, 0))
  return {
    placed,
    edges,
    colX,
    width: colX[maxDepth] + colW[maxDepth] + M,
    height: rows(root) * ROW + M * 2,
  }
}

function elbow(x1: number, y1: number, x2: number, y2: number) {
  const dy = y2 - y1
  if (Math.abs(dy) < 1) return `M${x1},${y1} H${x2}`
  const mx = x2 - GAP / 2
  const r = Math.min(10, Math.abs(dy) / 2)
  const s = Math.sign(dy)
  return `M${x1},${y1} H${mx - r} Q${mx},${y1} ${mx},${y1 + s * r} V${y2 - s * r} Q${mx},${y2} ${mx + r},${y2} H${x2}`
}

/** Il diagramma: nodi a pillola, linee con angoli tondi. I nodi con una rotta si aprono in una nuova scheda. */
export function UserFlow({ root, svgId }: { root: FlowNode; svgId: string }) {
  // ricalcola quando il font è pronto, così le larghezze sono giuste
  const [fontReady, setFontReady] = useState(false)
  useEffect(() => { document.fonts.load(`800 13px ${FONT}`).then(() => document.fonts.ready).then(() => setFontReady(true)) }, [])
  const L = useMemo(() => layout(root), [root, fontReady])
  const byId = (id: number) => L.placed[id]
  const x = (p: Placed) => L.colX[p.depth]

  return (
    <svg id={svgId} width={L.width} height={L.height} viewBox={`0 0 ${L.width} ${L.height}`} xmlns="http://www.w3.org/2000/svg" role="img" aria-label="User flow di Cerchio" style={{ fontFamily: FONT }}>
      <g transform={`translate(0 ${M})`}>
        <g fill="none" stroke="var(--color-ink-soft)" strokeOpacity="0.45" strokeWidth="1.5">
          {L.edges.map(([a, b], i) => {
            const p = byId(a), q = byId(b)
            return <path key={i} d={elbow(x(p) + p.w, p.y, x(q), q.y)} />
          })}
        </g>
        {L.placed.map((p) => {
          const n = p.node
          const leaf = !n.children?.length && !n.join
          const fill = n.kind === 'start' ? 'var(--color-surface)' : n.kind === 'role' ? roleFill[n.who ?? 'sistema'] : n.kind === 'section' ? 'var(--color-accent-200)' : leaf ? 'var(--color-surface)' : 'var(--color-ink)'
          const text = n.kind === 'section' ? 'var(--color-accent-900)' : fill === 'var(--color-surface)' ? 'var(--color-ink)' : '#ffffff'
          const stroke = n.kind === 'start' ? 'var(--color-ink)' : leaf ? 'var(--color-accent-200)' : 'none'
          const body = (
            <g transform={`translate(${x(p)} ${p.y - H / 2})`}>
              <rect width={p.w} height={H} rx={H / 2} fill={fill} stroke={stroke} strokeWidth={n.kind === 'start' ? 1.5 : 1.2} strokeDasharray={n.auto ? '4 3' : undefined} />
              <text x={PAD} y={H / 2} dominantBaseline="central" fontSize="13" fontWeight={weightOf(n)} fill={text}>{n.label}</text>
              {n.auto && (
                <text x={p.w - PAD} y={H / 2} dominantBaseline="central" textAnchor="end" fontSize="10" fontWeight="800" fill={text} opacity="0.6">auto</text>
              )}
            </g>
          )
          return n.path ? (
            <a key={p.id} href={withBase(n.path)} target="_blank" rel="noreferrer"><title>{`${n.label} · ${n.path}`}</title>{body}</a>
          ) : <g key={p.id}>{body}</g>
        })}
      </g>
    </svg>
  )
}

/** Esporta l'SVG con i colori risolti (niente variabili CSS né oklch), per Figma o la tesi. */
export function exportSvg(svgId: string): string | null {
  const svg = document.getElementById(svgId) as SVGSVGElement | null
  if (!svg) return null
  const clone = svg.cloneNode(true) as SVGSVGElement
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1
  const c = canvas.getContext('2d', { willReadFrequently: true })!
  const css = getComputedStyle(document.documentElement)
  const toHex = (value: string) => {
    const v = value.replace(/var\((--[\w-]+)\)/, (_, name) => css.getPropertyValue(name).trim())
    c.clearRect(0, 0, 1, 1)
    c.fillStyle = '#000'
    c.fillStyle = v
    c.fillRect(0, 0, 1, 1)
    const [r, g, b] = c.getImageData(0, 0, 1, 1).data
    return `#${[r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('')}`
  }
  clone.querySelectorAll('*').forEach((el) => {
    for (const attr of ['fill', 'stroke']) {
      const v = el.getAttribute(attr)
      if (v && v.includes('var(')) el.setAttribute(attr, toHex(v))
    }
  })
  clone.querySelectorAll('a').forEach((a) => a.replaceWith(...Array.from(a.childNodes).filter((x) => x.nodeName !== 'title')))
  clone.setAttribute('style', 'font-family: Nunito, ui-rounded, system-ui, sans-serif')
  const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
  bg.setAttribute('width', '100%'); bg.setAttribute('height', '100%'); bg.setAttribute('fill', '#ffffff')
  clone.insertBefore(bg, clone.firstChild)
  return new XMLSerializer().serializeToString(clone)
}
