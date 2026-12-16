// Comprehensive Multi-Viewport Geometric Alignment + Full E2E Playthrough Verifier for esc_10 (1987 Edition)
import { createRequire } from 'node:module'
import { mkdirSync, existsSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const puppeteer = require('puppeteer-core')

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SHOTS = join(ROOT, 'scripts', 'shots')
mkdirSync(SHOTS, { recursive: true })

const BROWSER_CANDIDATES = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
]
const EXEC_PATH = BROWSER_CANDIDATES.find((p) => existsSync(p))
if (!EXEC_PATH) {
  console.error('No Edge or Chrome binary found.')
  process.exit(1)
}

const PORT = 4179
const URL = `http://localhost:${PORT}/esc_10/`
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const preview = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], {
  cwd: ROOT,
  shell: true,
  stdio: 'pipe',
})
await sleep(2400)

let failed = false
const errors = []

const browser = await puppeteer.launch({
  executablePath: EXEC_PATH,
  headless: 'new',
  args: ['--no-sandbox', '--window-size=1440,900', '--autoplay-policy=no-user-gesture-required'],
  defaultViewport: { width: 1440, height: 900 },
})

try {
  const page = await browser.newPage()
  page.on('pageerror', (e) => {
    errors.push(`PAGEERROR: ${e.message}`)
    failed = true
  })
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.push(`CONSOLE ERROR: ${msg.text()}`)
      failed = true
    }
  })

  await page.goto(URL, { waitUntil: 'networkidle2', timeout: 30000 })
  await page.evaluate(() => localStorage.clear())
  await page.reload({ waitUntil: 'networkidle2' })
  await sleep(550)

  // 00: Asymmetric Noir Poster Title Screen
  await page.waitForSelector('.screen--title .btn-noir--primary', { timeout: 12000 })
  await page.screenshot({ path: join(SHOTS, '00-title.png') })
  console.log('📷 00-title.png')
  await page.click('.screen--title .btn-noir--primary')
  await sleep(500)

  const dismissDialog = async () => {
    for (let i = 0; i < 6; i++) {
      const dlg = await page.$('.dialog')
      if (!dlg) return
      await dlg.click()
      await sleep(260)
    }
  }

  const assertGeometry = async (roomTag, viewports = [[1440, 900]]) => {
    for (const [vw, vh] of viewports) {
      await page.setViewport({ width: vw, height: vh })
      await sleep(180)
      const report = await page.evaluate(() => {
        const bg = document.querySelector('image[data-stage-bg]')
        if (!bg) return { ok: false, reason: 'missing bg image' }
        const bgRect = bg.getBoundingClientRect()
        const ar = bgRect.width / bgRect.height
        const issues = []
        if (Math.abs(ar - 16 / 9) > 0.02) {
          issues.push(`bg AR drift: ${ar.toFixed(4)} vs 1.7778`)
        }
        const objs = [...document.querySelectorAll('g[data-hotspot-id]')].map((el) => {
          const r = el.getBoundingClientRect()
          return {
            id: el.getAttribute('data-hotspot-id'),
            left: r.left,
            top: r.top,
            right: r.right,
            bottom: r.bottom,
            width: r.width,
            height: r.height,
          }
        })
        for (const o of objs) {
          if (o.width < 10 || o.height < 10) issues.push(`${o.id} collapsed (${o.width}x${o.height})`)
          if (
            o.left < bgRect.left - 8 ||
            o.right > bgRect.right + 8 ||
            o.top < bgRect.top - 8 ||
            o.bottom > bgRect.bottom + 8
          ) {
            issues.push(
              `${o.id} outside bg: obj(${o.left.toFixed(0)},${o.top.toFixed(0)},${o.right.toFixed(0)},${o.bottom.toFixed(0)}) vs bg(${bgRect.left.toFixed(0)},${bgRect.top.toFixed(0)},${bgRect.right.toFixed(0)},${bgRect.bottom.toFixed(0)})`,
            )
          }
        }
        for (let i = 0; i < objs.length; i++) {
          for (let j = i + 1; j < objs.length; j++) {
            const a = objs[i], b = objs[j]
            const ix = Math.min(a.right - 6, b.right - 6) - Math.max(a.left + 6, b.left + 6)
            const iy = Math.min(a.bottom - 6, b.bottom - 6) - Math.max(a.top + 6, b.top + 6)
            if (ix > 0 && iy > 0) {
              issues.push(`overlap ${a.id} <-> ${b.id} (${ix.toFixed(0)}x${iy.toFixed(0)}px)`)
            }
          }
        }
        return { ok: issues.length === 0, ar, count: objs.length, issues }
      })
      if (!report.ok) {
        console.error(`  ✗ GEOM FAIL [${roomTag} @ ${vw}x${vh}]:`, report.issues)
        failed = true
      } else {
        console.log(`  ✓ geom OK [${roomTag} @ ${vw}x${vh}] AR=${report.ar.toFixed(4)} (${report.count} objs)`)
      }
    }
    await page.setViewport({ width: 1440, height: 900 })
    await sleep(160)
  }

  const clickObj = async (id) => {
    const sel = `g[data-hotspot-id="${id}"]`
    await page.waitForSelector(sel, { timeout: 8000 })
    await page.click(sel)
    await sleep(300)
  }

  const examineAndClose = async (id, shotName) => {
    await clickObj(id)
    await page.waitForSelector('.modal--examine', { timeout: 8000 })
    await sleep(280)
    if (shotName) {
      await page.screenshot({ path: join(SHOTS, shotName) })
      console.log(`📷 ${shotName}`)
    }
    await page.click('.paper-modal__close')
    await sleep(220)
  }

  const solveDial = async (code) => {
    await page.waitForSelector('.dial__col', { timeout: 8000 })
    const cols = await page.$$('.dial__col')
    for (let i = 0; i < code.length; i++) {
      const target = Number(code[i])
      const btns = await cols[i].$$('.dial__btn')
      for (let k = 0; k < target; k++) {
        await btns[1].click()
        await sleep(30)
      }
    }
    await page.click('.dial__lever')
    await sleep(450)
  }

  const solveKoreanSlate = async (word, shotBeforeSubmit) => {
    await page.waitForSelector('.kslate__grid', { timeout: 8000 })
    if (shotBeforeSubmit) {
      await sleep(250)
      await page.screenshot({ path: join(SHOTS, shotBeforeSubmit) })
      console.log(`📷 ${shotBeforeSubmit}`)
    }
    for (const ch of [...word.normalize('NFC')]) {
      await page.click(`.kslate__grid button[data-syl="${ch}"]`)
      await sleep(60)
    }
    await page.click('.kslate .btn-hw--primary')
    await sleep(450)
  }

  const dismissHorror = async (shotName) => {
    await page.waitForSelector('.horror-overlay .btn-horror', { timeout: 8000 })
    await sleep(1100)
    if (shotName) {
      await page.screenshot({ path: join(SHOTS, shotName) })
      console.log(`📷 ${shotName}`)
    }
    await page.click('.horror-overlay .btn-horror')
    await sleep(280)
  }

  // ═══════════════ ROOM 1: 1F CRAFT WORKSHOP ═══════════════
  await dismissDialog()
  await sleep(600)
  await assertGeometry('room1-initial', [[1440, 900], [1280, 720], [390, 844]])
  await page.screenshot({ path: join(SHOTS, '01-room1-workshop.png') })
  console.log('📷 01-room1-workshop.png')

  await page.setViewport({ width: 390, height: 844 })
  await sleep(250)
  await page.screenshot({ path: join(SHOTS, '12-mobile-room1.png') })
  console.log('📷 12-mobile-room1.png')
  await page.setViewport({ width: 1440, height: 900 })
  await sleep(180)

  await examineAndClose('obj-pendulum-rack')
  await examineAndClose('obj-sqrt-plaque', '02a-paper-clue.png')
  await examineAndClose('obj-workshop-journal')

  await clickObj('obj-pendulum-safe')
  await solveDial('4632')
  console.log('  ✔ solved P1 (4632)')
  await dismissHorror('01b-horror-1f-footsteps.png')
  console.log('  ✔ horror beat 1 verified (1F footsteps)')

  // Verify Save/Resume persistence
  await page.reload({ waitUntil: 'networkidle2' })
  await page.waitForSelector('.btn--resume', { timeout: 8000 })
  await page.click('.btn--resume')
  await sleep(480)
  const resumedOk = await page.evaluate(() => {
    const raw = JSON.parse(localStorage.getItem('esc10-1987-save-v2') || 'null')
    return raw && raw.solvedIds.includes('p1-pendulum')
  })
  if (!resumedOk) {
    console.error('  ✗ save/resume check failed')
    failed = true
  } else {
    console.log('  ✓ save/resume verified')
  }

  await assertGeometry('room1-staged', [[1440, 900]])
  await page.screenshot({ path: join(SHOTS, '01c-room1-staged.png') })
  console.log('📷 01c-room1-staged.png')
  await examineAndClose('obj-gear-blueprint')

  await clickObj('obj-gear-panel')
  await page.waitForSelector('.gear-lock', { timeout: 8000 })
  await page.click('.whisper__btn')
  await sleep(140)
  await page.click('.whisper__btn')
  await sleep(140)
  const hintCount = await page.$$eval('.whisper__list li', (els) => els.length)
  if (hintCount !== 2) {
    console.error(`  ✗ whisper hints expected 2, got ${hintCount}`)
    failed = true
  } else {
    console.log('  ✓ whisper hints 2-tier verified')
  }
  await page.click('button[data-gear-dir="A"]')
  await page.click('button[aria-label="A 회전수 증가"]')
  await page.click('button[data-gear-dir="B"]')
  await page.click('button[aria-label="B 회전수 증가"]')
  await page.click('button[aria-label="C 회전수 증가"]')
  await page.click('button[aria-label="C 회전수 증가"]')
  await page.click('button[data-gear-dir="E"]')
  await page.click('button[aria-label="E 회전수 증가"]')
  await page.click('button[aria-label="E 회전수 증가"]')
  await page.click('button[aria-label="E 회전수 증가"]')
  await sleep(200)
  await page.screenshot({ path: join(SHOTS, '02-room1-gear-modal.png') })
  console.log('📷 02-room1-gear-modal.png')
  await page.click('.gear-lock .btn-hw--primary')
  await sleep(500)
  console.log('  ✔ solved P2 (GearTrain)')

  await clickObj('obj-workshop-door')
  await sleep(550)

  // ═══════════════ ROOM 2: 2F WINDOWLESS LEDGER VAULT ═══════════════
  await dismissDialog()
  await sleep(600)
  await assertGeometry('room2-initial', [[1440, 900], [1280, 720], [390, 844]])
  await page.screenshot({ path: join(SHOTS, '03-room2-ledger.png') })
  console.log('📷 03-room2-ledger.png')

  await examineAndClose('obj-prism-chart')

  await clickObj('obj-optics-table')
  await page.waitForSelector('.optics-svg', { timeout: 8000 })
  for (const mid of ['m1', 'm2', 'm3', 'm4', 'm5', 'm6']) {
    await page.click(`g[data-mirror-id="${mid}"]`)
    await sleep(80)
  }
  await page.screenshot({ path: join(SHOTS, '04-room2-optics-modal.png') })
  console.log('📷 04-room2-optics-modal.png')
  await page.click('g[data-mirror-id="m7"]')
  await sleep(750)
  console.log('  ✔ solved P3 (Optics Laser Grid)')
  await dismissHorror('04b-horror-2f-vent.png')
  console.log('  ✔ horror beat 2 verified (2F vent silhouette)')

  await assertGeometry('room2-staged', [[1440, 900]])
  await page.screenshot({ path: join(SHOTS, '03b-room2-staged.png') })
  console.log('📷 03b-room2-staged.png')
  await examineAndClose('obj-projection-frames')
  await examineAndClose('obj-syllable-tablet')

  await clickObj('obj-planetarium-seal')
  await solveKoreanSlate('천장다락')
  console.log('  ✔ solved P4 (천장다락)')

  await clickObj('obj-planetarium-door')
  await sleep(550)

  // ═══════════════ ROOM 3: 3F SEALED CAFETERIA KITCHEN ═══════════════
  await dismissDialog()
  await sleep(600)
  await assertGeometry('room3-initial', [[1440, 900], [1280, 720], [390, 844]])
  await page.screenshot({ path: join(SHOTS, '05-room3-cafeteria.png') })
  console.log('📷 05-room3-cafeteria.png')

  await examineAndClose('obj-brass-mobile')
  await examineAndClose('obj-torque-memo')

  await clickObj('obj-mobile-vault')
  await solveDial('9463')
  console.log('  ✔ solved P5 (9463)')

  await assertGeometry('room3-staged', [[1440, 900]])
  await examineAndClose('obj-music-rules', '06a-torn-note.png')
  await dismissHorror('06b-horror-3f-torn-note.png')
  console.log('  ✔ horror beat 3 verified (3F torn note dread)')

  await clickObj('obj-music-cylinder')
  await page.waitForSelector('.music-lock', { timeout: 8000 })
  await page.click('button[data-music-pin="0-3"]')
  await sleep(80)
  await page.click('button[data-music-pin="1-4"]')
  await sleep(80)
  await page.click('button[data-music-pin="2-0"]')
  await sleep(80)
  await page.click('button[data-music-pin="3-2"]')
  await sleep(160)
  await page.screenshot({ path: join(SHOTS, '06-room3-intercom-modal.png') })
  console.log('📷 06-room3-intercom-modal.png')
  await page.click('.music-lock .btn-hw--primary')
  await sleep(1450)
  console.log('  ✔ solved P6 (Intercom 솔-라-도-미)')
  await dismissHorror('06c-horror-3f-hatch-crack.png')
  console.log('  ✔ horror beat 4 verified (3F ceiling hatch crack)')
  await sleep(300)
  await page.screenshot({ path: join(SHOTS, '06d-room3-cracked-hatch.png') })
  console.log('📷 06d-room3-cracked-hatch.png')

  await clickObj('obj-belfry-gate')
  await page.waitForSelector('.story-screen--interstitial', { timeout: 8000 })
  await sleep(450)
  await page.screenshot({ path: join(SHOTS, '07-interstitial.png') })
  console.log('📷 07-interstitial.png')
  await page.click('.story-screen')
  await sleep(380)
  await page.click('.story-screen')
  await sleep(600)

  // ═══════════════ ROOM 4: 4F ATTIC ABOVE CEILING ═══════════════
  await dismissDialog()
  await sleep(600)
  await assertGeometry('room4-initial', [[1440, 900], [1280, 720], [390, 844]])
  await page.screenshot({ path: join(SHOTS, '08-room4-attic.png') })
  console.log('📷 08-room4-attic.png')

  await examineAndClose('obj-dome-plaque')

  await clickObj('obj-astrolabe-pedestal')
  await page.waitForSelector('.astro-lock', { timeout: 8000 })
  for (let i = 0; i < 2; i++) { await page.click('button[data-astro-ring="0-cw"]'); await sleep(70) }
  for (let i = 0; i < 3; i++) { await page.click('button[data-astro-ring="1-cw"]'); await sleep(70) }
  for (let i = 0; i < 2; i++) { await page.click('button[data-astro-ring="2-cw"]'); await sleep(70) }
  await page.screenshot({ path: join(SHOTS, '09-room4-breaker-modal.png') })
  console.log('📷 09-room4-breaker-modal.png')
  await page.click('button[data-astro-ring="2-cw"]')
  await sleep(750)
  console.log('  ✔ solved P7 (3-Ring Breaker [2,3,3])')

  await assertGeometry('room4-staged', [[1440, 900]])
  await page.screenshot({ path: join(SHOTS, '08b-room4-staged.png') })
  console.log('📷 08b-room4-staged.png')
  await examineAndClose('obj-master-will')

  await clickObj('obj-leap-dial-seal')
  await solveKoreanSlate('구조요청', '10-room4-finale-modal.png')
  console.log('  ✔ solved P8 Finale (구조요청)')

  await page.waitForSelector('.story-screen--epilogue', { timeout: 10000 })
  await sleep(400)
  await page.click('.story-screen')
  await sleep(400)
  await page.click('.story-screen')
  await page.waitForSelector('.screen--clear', { timeout: 10000 })
  await sleep(800)
  await page.screenshot({ path: join(SHOTS, '11-clear-dawn.png') })
  console.log('📷 11-clear-dawn.png')

  const saveCleared = await page.evaluate(() => localStorage.getItem('esc10-1987-save-v2') === null)
  if (!saveCleared) {
    console.error('  ✗ save not cleared on clear screen')
    failed = true
  } else {
    console.log('  ✓ save cleared on clear screen')
  }

  if (errors.length > 0) {
    console.error('Browser errors encountered:', errors)
    failed = true
  }
} catch (err) {
  console.error('VERIFY EXCEPTION:', err)
  failed = true
  try {
    const pages = await browser.pages()
    await pages[pages.length - 1]?.screenshot({ path: join(SHOTS, 'zz-error.png') })
  } catch { /* ignore */ }
} finally {
  await browser.close()
  preview.kill('SIGTERM')
  try {
    spawn('taskkill', ['/F', '/T', '/PID', String(preview.pid)], { shell: true })
  } catch { /* ignore */ }
}

if (failed) {
  console.error('\n❌ VERIFY FAILED')
  process.exit(1)
}
console.log('\n🏁 ALL GATES & FULL PLAYTHROUGH PASSED!')
process.exit(0)
