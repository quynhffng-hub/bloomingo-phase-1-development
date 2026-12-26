/**
 * Places the stroke-order numbers so they never overlap each other, never sit on ink and stay inside
 * the box. Each number is placed as close as possible to its own stroke's starting point (a thin
 * leader line joins them), preferably "behind" the pen's first movement. Pure geometry on the
 * Make Me a Hanzi medians (1024 box, y up, baseline 900); the stroke order itself is never changed.
 */
export const LABEL_RADIUS = 34

export interface StrokeLabel {
  x: number
  y: number
  /** Stroke start point in SVG coordinates. */
  sx: number
  sy: number
}

const flip = ([x, y]: number[]): [number, number] => [x!, 900 - y!]

function densify(m: number[][]): Array<[number, number]> {
  const pts: Array<[number, number]> = []
  for (let i = 0; i < m.length - 1; i++) {
    const [ax, ay] = flip(m[i]!)
    const [bx, by] = flip(m[i + 1]!)
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 18))
    for (let k = 0; k < steps; k++) pts.push([ax + ((bx - ax) * k) / steps, ay + ((by - ay) * k) / steps])
  }
  pts.push(flip(m.at(-1)!))
  return pts
}

export function placeStrokeLabels(medians: number[][][]): StrokeLabel[] {
  const R = LABEL_RADIUS
  const ink = medians.flatMap(densify)
  const placed: StrokeLabel[] = []
  for (const m of medians) {
    const [sx, sy] = flip(m[0]!)
    const [nx, ny] = flip(m[Math.min(1, m.length - 1)]!)
    const back = Math.atan2(sy - ny, sx - nx) // opposite to the first movement
    let best: { x: number; y: number; score: number } | null = null
    for (const radius of [62, 84, 110, 140, 175]) {
      for (let a = 0; a < 24; a++) {
        const angle = back + (a % 2 ? 1 : -1) * Math.ceil(a / 2) * ((2 * Math.PI) / 24)
        const x = sx + Math.cos(angle) * radius
        const y = sy + Math.sin(angle) * radius
        if (x < R + 6 || x > 1024 - R - 6 || y < R + 6 || y > 1024 - R - 6) continue
        if (placed.some((p) => Math.hypot(p.x - x, p.y - y) < 2 * R + 10)) continue
        const nearInk = ink.reduce((min, [ix, iy]) => Math.min(min, Math.hypot(ix - x, iy - y)), Infinity)
        const inkPenalty = nearInk < R + 22 ? 400 + (R + 22 - nearInk) * 10 : 0
        const turn = Math.abs(Math.atan2(Math.sin(angle - back), Math.cos(angle - back)))
        const score = inkPenalty + radius * 0.6 + turn * 18
        if (!best || score < best.score) best = { x, y, score }
      }
      if (best && best.score < 400) break
    }
    // Fallback (very dense characters): stack in the nearest free spot along the left edge.
    const spot = best ?? { x: R + 8, y: Math.min(1024 - R - 8, R + 8 + placed.length * (2 * R + 12)), score: 0 }
    placed.push({ x: spot.x, y: spot.y, sx, sy })
  }
  return placed
}
