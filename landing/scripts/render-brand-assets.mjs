#!/usr/bin/env node
// Renders all Analiza brand PNG assets from the orange target mark.
// Run from anywhere: node landing/scripts/render-brand-assets.mjs
// Playwright is resolved from eye-admin/node_modules (no separate install needed).
//
// Outputs:
//   landing/static/favicon.png                 128x128  transparent, mark 112px
//   landing/static/images/favicon.png          128x128  (same content)
//   eye-admin/public/favicon.png               512x512  transparent, mark 448px
//   eye-admin/public/apple-touch-icon.png      180x180  #141415 bg, mark 120px, opaque
//   eye-admin/public/logo192.png               192x192  #141415 bg, mark ~70%
//   eye-admin/public/logo512.png               512x512  #141415 bg, mark ~70%
//   eye-admin/public/maskable512.png           512x512  #141415 bg, mark ~50% (safe zone)
//   landing/static/images/og-image.png        1200x630  paper bg, logo + headline

import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const require = createRequire(path.join(root, 'eye-admin', 'package.json'))
const { chromium } = require('playwright')

const landing = path.join(root, 'landing')
const eyeAdmin = path.join(root, 'eye-admin')

const ORANGE = '#EB5E28'
const DARK = '#141415'
const PAPER = '#F7F4EE'

// The reusable target mark (same geometry as landing/static/images/logos/svg/mark.svg).
const markSvg = (size) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32">` +
  `<circle cx="16" cy="16" r="13.7" fill="none" stroke="${ORANGE}" stroke-width="4.6"/>` +
  `<circle cx="16" cy="16" r="7.95" fill="none" stroke="${ORANGE}" stroke-width="3.1"/>` +
  `<circle cx="16" cy="16" r="3.8" fill="${ORANGE}"/></svg>`

const markPage = ({ size, mark, background }) => `<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
  html, body { margin: 0; padding: 0; width: ${size}px; height: ${size}px; }
  body { display: flex; align-items: center; justify-content: center;
         background: ${background ?? 'transparent'}; }
</style></head><body>${markSvg(mark)}</body></html>`

// setContent() pages cannot load file:// subresources, so fonts and the logo
// are inlined as data: URIs.
const dataUri = (file, mime) =>
  `data:${mime};base64,${fs.readFileSync(file).toString('base64')}`

const fontFaceCss = () => {
  const fonts = [
    ['IBM Plex Sans', 400, 'ibm-plex-sans-latin-400-normal.woff2'],
    ['IBM Plex Sans', 500, 'ibm-plex-sans-latin-500-normal.woff2'],
    ['IBM Plex Sans', 600, 'ibm-plex-sans-latin-600-normal.woff2'],
    ['IBM Plex Mono', 400, 'ibm-plex-mono-latin-400-normal.woff2'],
    ['IBM Plex Mono', 500, 'ibm-plex-mono-latin-500-normal.woff2'],
  ]
  return fonts
    .map(
      ([family, weight, file]) => `@font-face {
    font-family: '${family}';
    font-style: normal;
    font-weight: ${weight};
    src: url('${dataUri(path.join(landing, 'static', 'fonts', file), 'font/woff2')}') format('woff2');
  }`
    )
    .join('\n')
}

// logo-color.svg has a white background rect that would show as a box on paper;
// logo-no-background.svg is the same artwork (ink #252422 + orange #EB5E28) without it.
const logoNoBg = dataUri(
  path.join(landing, 'static', 'images', 'logos', 'svg', 'logo-no-background.svg'),
  'image/svg+xml'
)

const ogPage = () => `<!DOCTYPE html>
<html><head><meta charset="utf-8"><style>
  ${fontFaceCss()}
  html, body { margin: 0; padding: 0; width: 1200px; height: 630px; }
  body { background: ${PAPER}; display: flex; align-items: center;
         padding: 0 96px; box-sizing: border-box; gap: 64px; }
  .logo { height: 300px; width: auto; flex-shrink: 0; }
  .copy { display: flex; flex-direction: column; gap: 24px; }
  h1 { margin: 0; font-family: 'IBM Plex Sans'; font-weight: 500; font-size: 60px;
       line-height: 1.08; color: #1F1B16; letter-spacing: -0.02em; }
  .sub { margin: 0; font-family: 'IBM Plex Sans'; font-weight: 400; font-size: 28px;
         color: #5E554A; }
  .url { margin: 0; font-family: 'IBM Plex Mono'; font-weight: 500; font-size: 28px;
         color: #B8431A; }
</style></head><body>
  <img class="logo" src="${logoNoBg}" alt="">
  <div class="copy">
    <h1>Website analytics without cookies, hosted in the EU</h1>
    <p class="sub">No cookies · Hosted in Germany · Open source</p>
    <p class="url">analiza.dev</p>
  </div>
</body></html>`

async function shoot(browser, { html, width, height, out, omitBackground = false }) {
  const page = await browser.newPage({ viewport: { width, height } })
  await page.setContent(html, { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  // Give <img> SVG artwork a moment to decode before the screenshot.
  await page.waitForTimeout(150)
  fs.mkdirSync(path.dirname(out), { recursive: true })
  await page.screenshot({ path: out, omitBackground })
  await page.close()
  const { width: w, height: h } = PNG.size(out)
  console.log(`${path.relative(root, out)}  ${w}x${h}`)
}

// Minimal PNG header reader so the script reports the real pixel sizes.
const PNG = {
  size(file) {
    const buf = fs.readFileSync(file)
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
  },
}

async function main() {
  const browser = await chromium.launch()
  try {
    // Transparent marks
    await shoot(browser, {
      html: markPage({ size: 128, mark: 112 }),
      width: 128, height: 128, omitBackground: true,
      out: path.join(landing, 'static', 'favicon.png'),
    })
    fs.copyFileSync(
      path.join(landing, 'static', 'favicon.png'),
      path.join(landing, 'static', 'images', 'favicon.png'),
    )
    console.log('landing/static/images/favicon.png  128x128 (copy)')
    await shoot(browser, {
      html: markPage({ size: 512, mark: 448 }),
      width: 512, height: 512, omitBackground: true,
      out: path.join(eyeAdmin, 'public', 'favicon.png'),
    })

    // Dark-background icons (opaque)
    await shoot(browser, {
      html: markPage({ size: 180, mark: 120, background: DARK }),
      width: 180, height: 180,
      out: path.join(eyeAdmin, 'public', 'apple-touch-icon.png'),
    })
    await shoot(browser, {
      html: markPage({ size: 192, mark: Math.round(192 * 0.7), background: DARK }),
      width: 192, height: 192,
      out: path.join(eyeAdmin, 'public', 'logo192.png'),
    })
    await shoot(browser, {
      html: markPage({ size: 512, mark: Math.round(512 * 0.7), background: DARK }),
      width: 512, height: 512,
      out: path.join(eyeAdmin, 'public', 'logo512.png'),
    })
    await shoot(browser, {
      html: markPage({ size: 512, mark: Math.round(512 * 0.5), background: DARK }),
      width: 512, height: 512,
      out: path.join(eyeAdmin, 'public', 'maskable512.png'),
    })

    // Social preview
    await shoot(browser, {
      html: ogPage(),
      width: 1200, height: 630,
      out: path.join(landing, 'static', 'images', 'og-image.png'),
    })
  } finally {
    await browser.close()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
