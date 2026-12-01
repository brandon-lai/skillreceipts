// Generates the OKLCH ramps in DESIGN.md and app/globals.css, and measures the pairs
// the site renders. Run: node scripts/palette.mjs
// One hue per ramp, chroma peaking mid-ramp, light end stepping finely.
import { converter, formatHex, toGamut, wcagContrast } from "culori"

const clamp = toGamut("rgb", "oklch")

function ramp(name, hue, steps) {
  const out = {}
  for (const [step, l, c] of steps) {
    const col = converter("oklch")(clamp({ mode: "oklch", l, c, h: hue }))
    out[`${name}-${step}`] = {
      css: `oklch(${col.l.toFixed(3)} ${col.c.toFixed(3)} ${Math.round(hue)})`,
      hex: formatHex(col),
      col,
    }
  }
  return out
}

// Thermal receipt paper: blue-white from optical brighteners, printed in a cool near-black.
const paper = ramp("paper", 250, [
  [0, 0.988, 0.003],
  [50, 0.966, 0.005],
  [100, 0.938, 0.007],
  [150, 0.905, 0.008],
  [200, 0.865, 0.009],
  [300, 0.76, 0.011],
  [400, 0.64, 0.013],
  [500, 0.555, 0.014],
  [600, 0.47, 0.014],
  [700, 0.38, 0.013],
  [800, 0.3, 0.012],
  [900, 0.225, 0.011],
])
// Stamp-pad inks, one per verdict. Only the steps a verdict renders.
const green = ramp("green", 152, [
  [100, 0.945, 0.035],
  [600, 0.49, 0.12],
  [700, 0.42, 0.1],
])
const amber = ramp("amber", 68, [
  [100, 0.95, 0.045],
  [600, 0.52, 0.115],
  [700, 0.45, 0.1],
])
const red = ramp("red", 29, [
  [100, 0.95, 0.03],
  [600, 0.53, 0.185],
  [700, 0.46, 0.165],
])

const all = { ...paper, ...green, ...amber, ...red }
for (const [k, v] of Object.entries(all)) console.log(`--${k}: ${v.css}; /* ${v.hex} */`)

const pairs = [
  ["paper-900", "paper-0", "ink on receipt"],
  ["paper-900", "paper-100", "ink on counter"],
  ["paper-600", "paper-0", "muted on receipt"],
  ["paper-600", "paper-100", "muted on counter"],
  ["paper-600", "paper-50", "muted on well"],
  ["paper-500", "paper-0", "input edge / inconclusive"],
  ["paper-400", "paper-0", "rule strong"],
  ["paper-0", "paper-900", "paper on ink fill"],
  ["paper-0", "paper-800", "paper on ink hover"],
  ["green-600", "paper-0", "holds ink"],
  ["green-600", "paper-100", "holds ink on counter"],
  ["green-700", "green-100", "holds on tint"],
  ["amber-600", "paper-0", "partial ink"],
  ["amber-600", "paper-100", "partial ink on counter"],
  ["amber-700", "amber-100", "partial on tint"],
  ["red-600", "paper-0", "not supported ink"],
  ["red-600", "paper-100", "not supported on counter"],
  ["red-700", "red-100", "not supported on tint"],
  ["paper-600", "paper-150", "muted on hover row"],
]
console.log("")
for (const [fg, bg, label] of pairs)
  console.log(`${wcagContrast(all[fg].col, all[bg].col).toFixed(2).padStart(6)}  ${fg} on ${bg}  (${label})`)
