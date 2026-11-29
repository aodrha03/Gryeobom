import { useState } from 'react'
import { Link } from 'react-router'
import { useNavigate } from '../nav'
import { useRepo } from '../auth'
import { EMOTIONS } from '../content'
import { newEntry, newGraph } from '../store'
import type { TimeScale } from '../types'

const ROWS = 6
type Row = { when: string; title: string; score: string; emotion: string }
const blank = (): Row => ({ when: '', title: '', score: '0', emotion: '' })

/**
 * 종이 활동지 옮겨 적기 (1.3.2 · /worksheet/type): 활동지(/worksheet) 순서 그대로 빈칸만 채우면 그래프가 된다.
 * 제목 → 순간 표(몇 살 · 순간 · 마음 · 감정) → 지금의 나 한 단어. 저장하면 고치기 화면(2단계)에서 이어서 다듬는다.
 */
export default function Transcribe() {
  const repo = useRepo()
  const navigate = useNavigate()
  const [scale, setScale] = useState<TimeScale>('age')
  const [title, setTitle] = useState('')
  const [rows, setRows] = useState<Row[]>(() => Array.from({ length: ROWS }, blank))
  const [word, setWord] = useState('')
  const [err, setErr] = useState('')
  const set = (i: number, k: keyof Row, v: string) => setRows((rs) => rs.map((r, j) => (j === i ? { ...r, [k]: v } : r)))
  const filled = rows.filter((r) => r.title.trim() && r.when.trim() !== '' && !Number.isNaN(Number(r.when)))
  const [busy, setBusy] = useState(false)
  const save = async () => {
    if (busy) return
    setErr('')
    if (!filled.length) { setErr('순간을 한 줄은 적어 주세요 (몇 살 · 어떤 순간).'); return }
    const g = newGraph()
    const y = new Date().getFullYear()
    g.title = title.trim()
    g.timeScale = scale
    const pts = filled.map((r) => Number(r.when))
    g.startPoint = scale === 'age' ? 0 : Math.min(...pts, y - 1)
    g.currentPoint = scale === 'age' ? Math.max(17, ...pts) : y
    g.entries = filled.map((r) => ({ ...newEntry(Number(r.when), Math.max(-5, Math.min(5, Number(r.score) || 0)), r.title.trim().slice(0, 60)), emotionLabel: r.emotion.trim().slice(0, 12) }))
    g.currentReflection.word = word.trim().slice(0, 60)
    setBusy(true)
    if (await repo.save(g)) navigate(`/graph/${g.id}/edit?step=2`)
    else { setBusy(false); setErr('저장하지 못했어요. 잠시 뒤에 다시 해 볼까요?') }
  }
  return (
    <section className="container page transcribe-page">
      <header className="page-head">
        <div>
          <Link to="/worksheet" className="btn btn-text btn-sm back-top">← 종이 활동지</Link>
          <p className="eyebrow en">FROM PAPER</p>
          <h1 className="page-title">종이 활동지 옮겨 적기</h1>
          <p className="muted">활동지에 적은 순서 그대로 빈칸만 채우면 그래프가 돼요. 다 옮기면 고치기 화면에서 그때의 마음을 이어 적어요.</p>
        </div>
      </header>
      <form className="card form-card" onSubmit={(e) => { e.preventDefault(); save() }}>
        <div className="transcribe-top">
          <label className="field"><span className="field-label">1. 제목 <em>(선택)</em></span><input value={title} maxLength={40} placeholder="예) 열여섯 해의 나" onChange={(e) => setTitle(e.target.value)} /></label>
          <label className="field"><span className="field-label">시간 축</span>
            <select value={scale} onChange={(e) => setScale(e.target.value as TimeScale)}><option value="age">나이 (몇 살)</option><option value="year">연도 (몇 년)</option></select>
          </label>
        </div>
        <fieldset className="field">
          <legend className="field-label">2. 기억에 남는 순간 <small className="muted">적은 줄만 들어가요</small></legend>
          <table className="ws-table transcribe-table">
            <thead><tr><th>{scale === 'age' ? '몇 살' : '몇 년'}</th><th>어떤 순간이었나요?</th><th title="-5 무거웠던 마음 ~ +5 환했던 마음">마음 <small className="muted">−5~+5</small></th><th>감정</th></tr></thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  <td><input inputMode="numeric" aria-label={`${i + 1}번째 순간 · ${scale === 'age' ? '몇 살' : '몇 년'}`} value={r.when} maxLength={4} onChange={(e) => set(i, 'when', e.target.value.replace(/[^\d]/g, ''))} /></td>
                  <td><input aria-label={`${i + 1}번째 순간`} value={r.title} maxLength={60} placeholder={i === 0 ? '예) 처음 무대에 선 날' : ''} onChange={(e) => set(i, 'title', e.target.value)} /></td>
                  <td><input type="number" aria-label={`${i + 1}번째 순간 · 마음`} min={-5} max={5} value={r.score} onChange={(e) => set(i, 'score', e.target.value)} /></td>
                  <td><input list="transcribe-emotions" aria-label={`${i + 1}번째 순간 · 감정`} value={r.emotion} maxLength={12} onChange={(e) => set(i, 'emotion', e.target.value)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          <datalist id="transcribe-emotions">{EMOTIONS.map((e) => <option key={e} value={e} />)}</datalist>
          <button type="button" className="btn btn-text btn-sm" onClick={() => setRows((rs) => [...rs, blank(), blank()])}>+ 두 줄 더</button>
        </fieldset>
        <label className="field"><span className="field-label">4. 지금의 나를 닮은 단어 <em>(선택)</em></span><input value={word} maxLength={60} placeholder="예) 자라는 중" onChange={(e) => setWord(e.target.value)} /></label>
        <p className="muted small">3. ‘그때의 마음’ 은 저장한 뒤 고치기 화면에서 순간마다 이어 적어요.</p>
        {err && <p className="alert" role="alert">{err}</p>}
        <div className="form-actions"><button type="submit" className="btn btn-primary" disabled={!filled.length || busy}>그래프로 만들기 ({filled.length}개 순간)</button></div>
      </form>
    </section>
  )
}
