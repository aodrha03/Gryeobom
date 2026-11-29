import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

// 약관 문서(Legal.tsx)의 시행일과 서버 점검(app.ts)의 시행일 상수가 어긋나지 않게 (1.3.2)
it('약관 시행일: Legal.tsx POLICY_DATE 와 server/app.ts POLICY_DATE_ISO 가 같은 날', () => {
  const legal = readFileSync(new URL('../src/pages/Legal.tsx', import.meta.url), 'utf8').match(/POLICY_DATE = '(\d{4})년 (\d{1,2})월 (\d{1,2})일'/)!
  const server = readFileSync(new URL('./app.ts', import.meta.url), 'utf8').match(/POLICY_DATE_ISO = '(\d{4}-\d{2}-\d{2})'/)!
  expect(`${legal[1]}-${legal[2].padStart(2, '0')}-${legal[3].padStart(2, '0')}`).toBe(server[1])
})
