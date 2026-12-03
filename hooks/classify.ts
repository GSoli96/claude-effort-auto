export type Level = 'low' | 'medium' | 'high' | 'xhigh'

// Words that signal heavy work (Italian and English).
const HEAVY =
  /\b(architettur\w*|refactor\w*|riscriv\w*|ristruttur\w*|progett\w*|design|from scratch|da zero|race condition|deadlock|memory leak|ottimizz\w*|optimi[sz]\w*|migra\w*|audit|vulnerabilit\w*|security|sicurezza|root cause|causa radice|analizz\w* a fondo|in profondit\w*|deep dive|trade-?off|strategi\w*|piano dettagliato|implementation plan|ultrathink)\b/i

// Words that signal ordinary coding work.
const WORK =
  /\b(implementa\w*|aggiung\w*|crea\w*|scrivi|modific\w*|correggi|fix|bug|errore|error|debug\w*|test\w*|build|compil\w*|installa\w*|configura\w*|script|funzione|function|class|api|deploy|review|revisiona|cerca|search|confronta|compare|spiega perch\w*|explain why)\b/i

// Chit-chat and tiny replies.
const TRIVIAL =
  /^(ok|okay|si|sì|no|va bene|perfetto|grazie|thanks|thx|ciao|hi|hello|continua|continue|vai|go|fatto|done|yes|yep|nope|\?+)[\s.!]*$/i

const SIMPLE_Q =
  /^(cos[’']?\s?è|che cos[’']?\s?è|cosa significa|what is|what's|what does|come si dice|quanto fa|dimmi|quale|which|where is|dov[’']?è|chi è|who is|spiegami brevemente|in breve|briefly)\b/i

const CODE_FENCES = /```/g
const STACK_TRACE = /(Traceback \(most recent|\bat .+:\d+:\d+\)|Exception in thread|panic:|^\s+at\s)/m

/** Pick an effort level from the text of one prompt. Pure and deterministic. */
export function classify(raw: string): Level {
  const text = raw.trim()
  if (text === '') return 'low'

  const length = text.length
  const fences = (text.match(CODE_FENCES) ?? []).length / 2
  const lines = text.split('\n').length
  const hasTrace = STACK_TRACE.test(text)

  if (TRIVIAL.test(text)) return 'low'

  // Score: more points, more effort.
  let score = 0
  if (HEAVY.test(text)) score += 3
  if (WORK.test(text)) score += 1
  if (length > 400) score += 1
  if (length > 1200) score += 1
  if (length > 3000) score += 1
  if (fences >= 1) score += 1
  if (fences >= 3) score += 1
  if (hasTrace) score += 1
  if (lines > 15) score += 1
  if ((text.match(/\?/g) ?? []).length >= 3) score += 1

  // Short question with no work words: lowest effort.
  if (score === 0 && length <= 160) return 'low'
  if (score === 0 && SIMPLE_Q.test(text) && length <= 400) return 'low'

  if (score >= 5) return 'xhigh'
  if (score >= 3) return 'high'
  return 'medium'
}
