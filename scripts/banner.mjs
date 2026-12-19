/**
 * Render assets/banner-light.png and assets/banner-dark.png.
 *
 *   npm run banner          (needs ImageMagick's `convert` on PATH)
 *
 * The banner is generated, not hand-edited: change a string here, rebuild, and
 * both themes stay in sync. Same geometry, same grid, same three chips; only the
 * palette flips.
 */
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const W = 1280
const H = 640
const ICON = path.join(ROOT, 'icon.svg')
const OUT = path.join(ROOT, 'assets')
const TMP = path.join('/tmp', 'dsh-antislop-banner')

const COPY = {
  title: 'dsh-antislop',
  subtitle: 'The filter an agent runs before it ships a screen.',
  meta: 'DeepSeek Harness plugin  ·  40 rules in 3 tiers  ·  Delivery Gate  ·  3 dials',
  footer: 'MIT  ·  github.com/damironn/dsh-antislop',
  chips: [['One skill', 'loads on demand'], ['Gate report', 'PASS / FAIL'], ['6 skills', 'on disk']],
}

const THEMES = {
  light: { bg: '#f6f5f1', grid: '#e6e3da', rule: '#171717', accent: '#cf5a3a', title: '#171717', subtitle: '#5c594f', meta: '#8b8779', chipBg: '#ffffff', chipStroke: '#e0dcd1', chipHead: '#171717', chipSub: '#8b8779' },
  dark: { bg: '#141414', grid: '#242424', rule: '#f2f1ec', accent: '#e0785a', title: '#f6f5f1', subtitle: '#a8a49a', meta: '#7c786e', chipBg: '#1d1d1d', chipStroke: '#2e2e2e', chipHead: '#f2f1ec', chipSub: '#7c786e' },
}

const run = (args) => execFileSync(args[0], args.slice(1), { stdio: 'pipe' })

function grid(t, file) {
  const args = ['convert', '-size', `${W}x${H}`, `xc:${t.bg}`, '-stroke', t.grid, '-strokewidth', '1', '-fill', 'none']
  for (let x = 16; x < W; x += 32) args.push('-draw', `line ${x},0 ${x},${H}`)
  for (let y = 16; y < H; y += 32) args.push('-draw', `line 0,${y} ${W},${y}`)
  run([...args, file])
}

function label(text, size, color, file, bold = false) {
  run(['convert', '-background', 'none', '-fill', color,
    '-font', bold ? 'DejaVu-Sans-Bold' : 'DejaVu-Sans',
    '-pointsize', String(size), `label:${text}`, file])
}

function chip(t, i, [head, sub]) {
  const base = path.join(TMP, `chip${i}.png`)
  const out = path.join(TMP, `chip${i}-text.png`)
  run(['convert', '-size', '212x78', `xc:${t.chipBg}`, '-fill', 'none', '-stroke', t.chipStroke, '-strokewidth', '1',
    '-draw', 'roundrectangle 0.5,0.5 211.5,77.5 10,10', base])
  run(['convert', base, '-stroke', 'none', '-fill', t.chipHead, '-font', 'DejaVu-Sans-Bold', '-pointsize', '18',
    '-annotate', '+18+32', head, '-fill', t.chipSub, '-font', 'DejaVu-Sans', '-pointsize', '15',
    '-annotate', '+18+56', sub, out])
  return out
}

function main() {
  rmSync(TMP, { recursive: true, force: true })
  mkdirSync(TMP, { recursive: true })
  mkdirSync(OUT, { recursive: true })

  const icon = path.join(TMP, 'icon.png')
  run(['convert', '-background', 'none', '-density', '600', ICON, '-resize', '200x200', icon])

  for (const [name, t] of Object.entries(THEMES)) {
    const base = path.join(TMP, `${name}-base.png`)
    grid(t, base)
    run(['convert', base, '-stroke', 'none', '-fill', t.rule, '-draw', `rectangle 0,0 ${W},3`,
      '-fill', t.accent, '-draw', 'rectangle 72,88 152,96', path.join(TMP, `${name}-plate.png`)])

    label(COPY.title, 72, t.title, path.join(TMP, `${name}-title.png`), true)
    label(COPY.subtitle, 26, t.subtitle, path.join(TMP, `${name}-sub.png`))
    label(COPY.meta, 18, t.meta, path.join(TMP, `${name}-meta.png`))
    label(COPY.footer, 18, t.meta, path.join(TMP, `${name}-foot.png`))
    const chips = COPY.chips.map((entry, i) => chip(t, i, entry))

    run(['convert', path.join(TMP, `${name}-plate.png`),
      icon, '-geometry', '+76+166', '-composite',
      path.join(TMP, `${name}-title.png`), '-geometry', '+304+158', '-composite',
      path.join(TMP, `${name}-sub.png`), '-geometry', '+308+250', '-composite',
      path.join(TMP, `${name}-meta.png`), '-geometry', '+308+288', '-composite',
      chips[0], '-geometry', '+308+340', '-composite',
      chips[1], '-geometry', '+536+340', '-composite',
      chips[2], '-geometry', '+764+340', '-composite',
      path.join(TMP, `${name}-foot.png`), '-geometry', '+76+556', '-composite',
      path.join(OUT, `banner-${name}.png`)])
    console.log(`banner-${name}.png`)
  }

  for (const name of Object.keys(THEMES)) {
    run(['convert', path.join(OUT, `banner-${name}.png`), '-resize', '640x320', path.join(OUT, name === 'light' ? 'banner-preview.png' : 'banner-preview-dark.png')])
  }
  rmSync(TMP, { recursive: true, force: true })
}

main()
