import { expect, test } from 'vitest'
import { outUrl } from './pages/Legal'

test('밖에 둔 약관 주소: http(s) 이고 지금 화면과 다를 때만 넘어간다', () => {
  const here = 'https://g.example/terms'
  expect(outUrl('https://hatility.example/terms/gryeobom', here)).toBe('https://hatility.example/terms/gryeobom')
  expect(outUrl(undefined, here)).toBeNull()
  expect(outUrl('', here)).toBeNull()
  expect(outUrl('javascript:alert(1)', here)).toBeNull()
  expect(outUrl('https://g.example/terms/', here)).toBeNull() // 제자리 맴돌기 막기
})
