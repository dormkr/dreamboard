// ============================================================
// The Skill-to-Timeline Engine
//
// The engine *informs, never controls*: it suggests checkpoints,
// reverse-engineers monthly intentions, and decides when to surface
// a single daily nudge. Nothing it produces is ever written to the
// board without the user's hand on it.
// ============================================================

import { addMonths, daysBetween, monthsBetween, todayKey } from './date'

// ---------- Path B: checkpoint breakdown suggestions ----------
// Local heuristic engine. Every suggestion it produces is handed back
// as a fully editable draft — the final structure belongs to the user.

const CATALOG = [
  {
    match: /pattern|sewing|sew|drap|garment|tailor|draft|block|stitch/i,
    checkpoints: [
      { signal: "I can draft a basic block without referencing a guide", months: 2 },
      { signal: "I can draft a full pattern with seam allowance and notches", months: 4 },
      { signal: "I complete a toile and record every fit correction", months: 6 },
      { signal: "I construct a finished garment from my own blocks", months: 8 },
      { signal: "I make the same garment twice — the second is noticeably better", months: 10 },
    ],
  },
  {
    match: /business|studio|sell|pricing|market|finance|money|client|shop/i,
    checkpoints: [
      { signal: "I can price a product to cover cost and labour", months: 2 },
      { signal: "I know my monthly baseline costs to the cent", months: 3 },
      { signal: "I publish an offer to the public", months: 6 },
      { signal: "First sale from a stranger", months: 8 },
      { signal: "A month where revenue beats expenses", months: 11 },
    ],
  },
  {
    match: /health|fit|run|strength|body|train|sleep|stretch|yoga|gym/i,
    checkpoints: [
      { signal: "Three deliberate sessions a week for a full month", months: 1 },
      { signal: "I hit one measurable milestone (run / strength / weight)", months: 3 },
      { signal: "A rest and recovery rhythm that feels sustainable", months: 5 },
      { signal: "I go a full month without missing a planned session", months: 7 },
      { signal: "A baseline metric improved from last season", months: 9 },
    ],
  },
  {
    match: /draw|illustrat|sketch|art|paint|animate/i,
    checkpoints: [
      { signal: "I draw something every day for a month", months: 1 },
      { signal: "I finish a piece I would show someone without apologising", months: 3 },
      { signal: "I study a master's work and learn three concrete lessons", months: 5 },
      { signal: "I complete a series of pieces on a single theme", months: 7 },
      { signal: "Someone I don't know asks to use my work", months: 10 },
    ],
  },
  {
    match: /write|writing|journal|author|essay|blog|novel/i,
    checkpoints: [
      { signal: "I write for 25 minutes, five days a week", months: 1 },
      { signal: "I finish a first draft of something longer than an essay", months: 4 },
      { signal: "I revise a piece until it reads like I meant it", months: 6 },
      { signal: "I share a finished piece with an audience", months: 8 },
      { signal: "I receive feedback that improves the next piece", months: 10 },
    ],
  },
  {
    match: /code|develop|program|build|software|dev|app|web/i,
    checkpoints: [
      { signal: "I ship a small, complete project from scratch", months: 2 },
      { signal: "I read code I didn't write and explain it aloud", months: 3 },
      { signal: "I contribute a fix or feature to an existing codebase", months: 5 },
      { signal: "I build something that solves a real problem I have", months: 7 },
      { signal: "I teach a beginner the thing I just learned", months: 9 },
    ],
  },
  {
    match: /music|piano|guitar|play|sing|voice|violin|practice|instrument/i,
    checkpoints: [
      { signal: "I practise deliberately, four days a week", months: 1 },
      { signal: "I play a piece I used to find hard, comfortably", months: 3 },
      { signal: "I learn a piece entirely by ear", months: 5 },
      { signal: "I perform for one other person", months: 7 },
      { signal: "I record a take I am proud to keep", months: 9 },
    ],
  },
  {
    match: /language|spanish|french|japanese|fluent|vocab|grammar/i,
    checkpoints: [
      { signal: "I can hold a five-minute conversation on daily topics", months: 3 },
      { signal: "I read a page of native material without a dictionary", months: 5 },
      { signal: "I watch a show in the language and follow the plot", months: 7 },
      { signal: "I have a full conversation with a native speaker", months: 9 },
      { signal: "I think in the language for at least an hour", months: 11 },
    ],
  },
  {
    match: /read|book|study|course|learn|knowledge/i,
    checkpoints: [
      { signal: "I finish one book end to end with notes", months: 1 },
      { signal: "I can explain the subject to someone in plain words", months: 3 },
      { signal: "I complete a structured course on the subject", months: 5 },
      { signal: "I apply what I learned to a real situation", months: 7 },
      { signal: "I teach a short lesson on the subject", months: 9 },
    ],
  },
  {
    match: /cook|cooking|kitchen|chef|bake|bread|knife/i,
    checkpoints: [
      { signal: "I cook from scratch five times a week without recipes", months: 2 },
      { signal: "I nail one dish people request again", months: 4 },
      { signal: "I cook a full meal for guests without stress", months: 6 },
      { signal: "I improvise a dish from what is in the fridge", months: 8 },
      { signal: "I develop one original recipe of my own", months: 10 },
    ],
  },
]

export function suggestCheckpoints(label, anchor = todayKey()) {
  const l = label.toLowerCase()
  const hit = CATALOG.find((c) => c.match.test(l))
  const base = hit
    ? hit.checkpoints
    : [
        { signal: `I understand the fundamentals of ${label}`, months: 1.5 },
        { signal: `I complete a small first project in ${label}`, months: 3 },
        { signal: `I practise ${label} deliberately, twice a week`, months: 4.5 },
        { signal: `I get honest feedback on my ${label} work`, months: 6 },
        { signal: `I create an original piece that stands on its own`, months: 8 },
        { signal: `I can teach a beginner the basics of ${label}`, months: 10 },
      ]
  return base.map((b) => ({
    signal: b.signal,
    targetDate: addMonths(anchor, b.months),
  }))
}

// ---------- Cascading: monthly intentions from a checkpoint ----------

export function topicFromSignal(signal) {
  let s = signal.replace(/^I can /i, '').replace(/^I have /i, '').replace(/^I will /i, '').trim()
  s = s.replace(/\s+without\s+.*$/i, '').replace(/\s+to\s+.*$/i, '')
  s = s.replace(/\s+for\s+.*$/i, '')
  const words = s.split(' ')
  if (words.length > 1) words.shift() // drop leading verb
  s = words.join(' ').replace(/^(the|a|an)\s+/i, '').trim()
  return s || 'this checkpoint'
}

export function suggestMonthlyIntentions(checkpoint, today = todayKey()) {
  const monthsLeft = monthsBetween(today, checkpoint.targetDate)
  const topic = topicFromSignal(checkpoint.signal)
  if (monthsLeft >= 3) {
    return [
      `Spend most time this month on the fundamentals of ${topic}`,
      `Do ${topic} once a week, small and deliberate`,
      `Collect references and examples of ${topic} done well`,
      `Note the one thing that keeps tripping you up`,
    ]
  }
  if (monthsLeft >= 1) {
    return [
      `Push ${topic} past your comfort zone — one hard session a week`,
      `Do an unassisted run of ${topic} and time it`,
      `Ask someone with more experience to look at your ${topic}`,
      `Repeat the hardest part of ${topic} until it feels normal`,
    ]
  }
  return [
    `Make ${topic} the first thing you do each session`,
    `Do a dry run of the signal as if it were the real moment`,
    `Tighten the loose ends in ${topic} — finish, don't start`,
    `Trust the thread: show up for ${topic} and let the day be enough`,
  ]
}

// ---------- The single daily nudge ----------

export function shorten(text, n = 52) {
  if (text.length <= n) return text
  return text.slice(0, n - 1).trimEnd() + '…'
}

export function computeNudge(skillAreas, dayBoards, today = todayKey()) {
  if (!skillAreas.length) return null
  const candidates = []

  // Recency: which threads haven't been touched in a while?
  for (const sa of skillAreas) {
    let lastTouch = null
    const dates = Object.keys(dayBoards)
      .filter((d) => d <= today)
      .sort()
      .reverse()
    for (const d of dates) {
      const items = dayBoards[d]?.items || []
      if (items.some((i) => i.skillAreaId === sa.id && (i.status === 'open' || i.status === 'done'))) {
        lastTouch = d
        break
      }
    }
    if (lastTouch) {
      const days = daysBetween(lastTouch, today)
      if (days >= 5) {
        candidates.push({
          type: 'recency',
          skillAreaId: sa.id,
          reason: `You haven't touched ${sa.label} in ${days} days — want to add something today?`,
          urgency: days,
        })
      }
    } else if (sa.checkpoints && sa.checkpoints.length) {
      candidates.push({
        type: 'recency',
        skillAreaId: sa.id,
        reason: `${sa.label} hasn't made it onto a board yet — want to give it some thread today?`,
        urgency: 999,
      })
    }
  }

  // Proximity: checkpoints approaching their target date.
  for (const sa of skillAreas) {
    for (const cp of sa.checkpoints || []) {
      if (cp.confidence === 'solid') continue
      const d = daysBetween(today, cp.targetDate)
      if (d >= 0 && d <= 30) {
        candidates.push({
          type: 'proximity',
          skillAreaId: sa.id,
          checkpointId: cp.id,
          reason: `"${shorten(cp.signal)}" lands in ${d} day${d === 1 ? '' : 's'} — want to make time for it?`,
          urgency: 60 - d,
        })
      }
    }
  }

  if (!candidates.length) return null
  candidates.sort((a, b) => b.urgency - a.urgency)
  const pick = candidates[0]
  return { id: `${today}-${pick.type}-${pick.skillAreaId}`, ...pick }
}

// Aggregate confidence for a skill area drives its thread's visual state.
export function skillConfidence(skillArea) {
  const cps = skillArea.checkpoints || []
  if (!cps.length) return 'building'
  if (cps.every((c) => c.confidence === 'solid')) return 'solid'
  if (cps.some((c) => c.confidence === 'shaky')) return 'shaky'
  return 'building'
}


