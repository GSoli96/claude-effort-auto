import { expect, test } from 'claude-code/testing'
import { classify } from './classify'

test('simple questions and chit-chat get low', async () => {
  expect(classify('ciao')).toBe('low')
  expect(classify('grazie')).toBe('low')
  expect(classify('che cos’è un hook?')).toBe('low')
  expect(classify('what is a monad?')).toBe('low')
})

test('ordinary work gets medium or high', async () => {
  const fix = classify('correggi il bug nel file login.ts, il test fallisce con errore 500')
  expect(['medium', 'high']).toContain(fix)
})

test('heavy tasks get high or xhigh', async () => {
  const heavy = classify(
    'Progetta l’architettura per migrare il backend e ottimizza le query. Fai un refactor completo e analizza a fondo i trade-off di sicurezza.',
  )
  expect(['high', 'xhigh']).toContain(heavy)
  expect(classify('x'.repeat(3500) + ' refactor architettura ```a``` ```b``` ```c``` ```d```')).toBe('xhigh')
})
