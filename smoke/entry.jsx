// SSR smoke test: exercises every component's render path plus the
// engine / geometry / store logic, and asserts expected invariants.

import { JSDOM } from 'jsdom'

async function main() {
  const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
    url: 'http://localhost:5173/',
  })
  globalThis.window = dom.window
  globalThis.document = dom.window.document
  Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true })
  globalThis.localStorage = dom.window.localStorage
  globalThis.HTMLElement = dom.window.HTMLElement
  globalThis.SVGElement = dom.window.SVGElement

  const results = []
  const check = (name, cond) => {
    results.push(`${cond ? 'PASS' : 'FAIL'} ${name}`)
    if (!cond) process.exitCode = 1
  }

  const { renderToStaticMarkup } = await import('react-dom/server')
  const { default: App } = await import('../src/App.jsx')

  const html = renderToStaticMarkup(<App />)
  check('App renders to markup', html && html.length > 500)

  const engine = await import('../src/lib/engine.js')
  const geo = await import('../src/lib/boardGeometry.js')
  const date = await import('../src/lib/date.js')
  const colors = await import('../src/lib/colors.js')

  // engine
  const cps = engine.suggestCheckpoints('Pattern Making')
  check('suggestCheckpoints catalog (5)', cps.length === 5 && cps.every((c) => c.signal && c.targetDate))
  const generic = engine.suggestCheckpoints('Metalworking')
  check('suggestCheckpoints generic fallback (6)', generic.length === 6)
  check('topicFromSignal', engine.topicFromSignal('I can draft a bodice block without referencing a guide') === 'bodice block')
  const monthIntent = engine.suggestMonthlyIntentions({
    signal: 'I can draft a bodice block without referencing a guide',
    targetDate: date.addDays(date.todayKey(), 70),
  })
  check('monthly intentions (70d)', monthIntent.length === 4 && monthIntent[0].includes('bodice block'))

  const skillAreas = [
    { id: 'a', label: 'Alpha', checkpoints: [{ id: 'c1', signal: 'x', targetDate: date.addDays(date.todayKey(), 6), confidence: 'building' }] },
    { id: 'b', label: 'Beta', checkpoints: [{ id: 'c2', signal: 'y', targetDate: date.addDays(date.todayKey(), 200), confidence: 'building' }] },
  ]
  const yesterday = { [date.addDays(date.todayKey(), -1)]: { items: [
    { id: 'i1', skillAreaId: 'a', status: 'done' },
    { id: 'i2', skillAreaId: 'b', status: 'done' },
  ] } }
  const nudge = engine.computeNudge(skillAreas, yesterday, date.todayKey())
  check('nudge: proximity within 30d', nudge && nudge.type === 'proximity' && nudge.urgency === 54)
  const nudge2 = engine.computeNudge(skillAreas, {}, date.todayKey())
  check('nudge: recency when never touched', nudge2 && nudge2.type === 'recency' && nudge2.urgency === 999)
  const nudge3 = engine.computeNudge([], {}, date.todayKey())
  check('nudge: empty skills -> null', nudge3 === null)
  check('skillConfidence', engine.skillConfidence({ checkpoints: [{ confidence: 'solid' }, { confidence: 'solid' }] }) === 'solid')

  // geometry
  const pos = geo.skillPositions(4)
  check('skillPositions(4) distinct', pos.length === 4 && pos[0].x !== pos[1].x)
  check('vision thread path', geo.visionThreadPath(pos[0]).startsWith('M 1200 190'))
  const curve = geo.checkpointCurve(pos[0], 3)
  check('curvePath valid', geo.curvePath(curve).length > 20)
  const cpPos = geo.checkpointPosition(curve, 1, 3)
  check('checkpointPosition in canvas', cpPos.x > 0 && cpPos.x < geo.CANVAS_W && cpPos.y > 0 && cpPos.y < geo.CANVAS_H)
  const cam = geo.cameraFor({ level: 'orbit', skillAreaId: null, checkpointId: null }, 1400, 900, skillAreas)
  check('orbit camera fit scale', cam.scale > 0.4 && cam.scale < 0.9)
  const camYear = geo.cameraFor({ level: 'year', skillAreaId: 'a', checkpointId: null }, 1400, 900, skillAreas)
  check('year camera scale 1.6', camYear.scale === 1.6)
  const camMonth = geo.cameraFor({ level: 'month', skillAreaId: 'a', checkpointId: 'c1' }, 1400, 900, skillAreas)
  check('month camera scale 2.3', camMonth.scale === 2.3)

  // colors
  check('threadColor cycles', colors.threadColor(0) === colors.threadColor(8) && colors.threadColor(1) !== colors.threadColor(2))
  check('hexMix', colors.hexMix('#000000', '#ffffff', 0.5) === '#808080')
  check('seededFloat deterministic', colors.seededFloat('abc') === colors.seededFloat('abc') && colors.seededFloat('abc') !== colors.seededFloat('abd'))
  check('paperTone cycles', colors.paperTone(0) === colors.paperTone(5))

  // store
  const { useBoardStore } = await import('../src/store/boardStore.js')
  const s0 = useBoardStore.getState()
  check('store seeded with 3 skill areas', s0.skillAreas.length === 3)
  check('store seeded vision', !!s0.vision.label)
  s0.addDayItem('test note')
  const items = useBoardStore.getState().dayBoards[date.todayKey()].items
  check('addDayItem works', items.length === 1 && items[0].status === 'open')
  useBoardStore.getState().toggleDayItemDone(items[0].id)
  check('toggleDayItemDone works', useBoardStore.getState().dayBoards[date.todayKey()].items[0].status === 'done')
  useBoardStore.getState().deferDayItem(items[0].id)
  const after = useBoardStore.getState().dayBoards
  check('deferDayItem moves to tomorrow', (after[date.addDays(date.todayKey(), 1)]?.items || []).some((i) => i.status === 'deferred'))
  useBoardStore.getState().setView('year', s0.skillAreas[0].id)
  check('setView year', useBoardStore.getState().view.level === 'year' && useBoardStore.getState().view.skillAreaId === s0.skillAreas[0].id)
  useBoardStore.getState().goBack()
  check('goBack year -> orbit', useBoardStore.getState().view.level === 'orbit')
  const newId = useBoardStore.getState().addSkillArea({
    label: 'Test Craft',
    color: '#c98f8f',
    checkpoints: [{ signal: 's1', targetDate: date.addDays(date.todayKey(), 30) }],
  })
  check('addSkillArea returns id + highlights', newId === useBoardStore.getState().highlightSkillId)
  check('addSkillArea appended', useBoardStore.getState().skillAreas.length === 4)

  // month panel render path (only visible at the month zoom level)
  const sk = s0.skillAreas[0]
  const cp = sk.checkpoints[0]
  useBoardStore.getState().setView('month', sk.id, cp.id)
  const monthHtml = renderToStaticMarkup(<App />)
  check('month panel renders at month level', monthHtml && monthHtml.length > 500)
  useBoardStore.getState().setView('orbit')

  // dates
  check(
    'date helpers',
    date.fmtShort(date.todayKey()).length > 0 &&
      date.monthsBetween(date.addDays(date.todayKey(), -30), date.todayKey()) < 1.2
  )

  console.log(results.join('\n'))
  console.log(`\n${results.filter((r) => r.startsWith('PASS')).length}/${results.length} checks passed`)
}

main()
