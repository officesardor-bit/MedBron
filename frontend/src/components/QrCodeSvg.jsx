import { useMemo } from 'react'

function isFinderModule(r, c, size) {
  const inTopLeft = r < 7 && c < 7
  const inTopRight = r < 7 && c >= size - 7
  const inBottomLeft = r >= size - 7 && c < 7
  return inTopLeft || inTopRight || inBottomLeft
}

function getFinderValue(r, c) {
  const isBorder = r === 0 || r === 6 || c === 0 || c === 6
  const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4
  return isBorder || isCenter
}

function hashSeed(text) {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export default function QrCodeSvg({ value = '#MB-2026-4821', size = 80 }) {
  const gridSize = 21

  const modules = useMemo(() => {
    const seed = hashSeed(String(value))
    const rows = []
    for (let r = 0; r < gridSize; r++) {
      const row = []
      for (let c = 0; c < gridSize; c++) {
        if (r < 7 && c < 7) {
          row.push(getFinderValue(r, c))
        } else if (r < 7 && c >= gridSize - 7) {
          row.push(getFinderValue(r, c - (gridSize - 7)))
        } else if (r >= gridSize - 7 && c < 7) {
          row.push(getFinderValue(r - (gridSize - 7), c))
        } else if (
          (r === 7 && (c < 8 || c >= gridSize - 8)) ||
          (c === 7 && (r < 8 || r >= gridSize - 8)) ||
          (r === gridSize - 8 && c < 8) ||
          (c === gridSize - 8 && r < 8)
        ) {
          // Quiet separator around finder patterns
          row.push(false)
        } else if (r === 6 || c === 6) {
          // Timing patterns
          row.push((r + c) % 2 === 0)
        } else {
          const bitHash = hashSeed(`${seed}:${r}:${c}`)
          row.push(bitHash % 10 < 5)
        }
      }
      rows.push(row)
    }
    return rows
  }, [value])

  return (
    <div
      className="inline-flex items-center justify-center p-1.5 bg-white rounded-xl border border-slate-200 shadow-xs shrink-0"
      aria-label={`QR kod ${value}`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${gridSize} ${gridSize}`}
        shapeRendering="crispEdges"
        role="img"
      >
        <rect width={gridSize} height={gridSize} fill="#ffffff" />
        {modules.map((row, r) =>
          row.map((filled, c) =>
            filled ? (
              <rect
                key={`${r}-${c}`}
                x={c}
                y={r}
                width={1}
                height={1}
                fill={
                  isFinderModule(r, c, gridSize) ? '#0F172A' : '#1E293B'
                }
              />
            ) : null
          )
        )}
      </svg>
    </div>
  )
}
