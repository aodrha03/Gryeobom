import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import LifeGraph from '../components/LifeGraph'
import { useRepo } from '../auth'
import { lineColorOf } from '../content'
import { formatDate, graphPoints, graphTitle } from '../store'
import type { LifeGraph as Graph } from '../types'

/** 두 장 나란히 (1.3.2 · /my/compare): 내 그래프 둘을 옆에 놓고 본다 (작년 · 올해처럼). 본인만 · 비교는 점수가 아니라 ‘달라진 점’ */
export default function Compare() {
  const repo = useRepo()
  const [params, setParams] = useSearchParams()
  const [graphs, setGraphs] = useState<Graph[] | null>(null)
  useEffect(() => { repo.list().then(setGraphs, () => setGraphs([])) }, [repo])
  if (!graphs) return <p className="container page loading serif is-loading">불러오는 중이에요…</p>
  const done = [...graphs].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  if (done.length < 2) {
    return (
      <section className="container page empty-state">
        <p className="serif big">나란히 보려면 그래프가 두 장은 있어야 해요.</p>
        <Link to="/graph/new" className="btn btn-primary">한 장 더 그리기</Link>
      </section>
    )
  }
  const a = done.find((g) => g.id === params.get('a')) ?? done[1]
  const b = done.find((g) => g.id === params.get('b')) ?? done[0]
  const pick = (k: 'a' | 'b', id: string) => { const p = new URLSearchParams(params); p.set('a', k === 'a' ? id : a.id); p.set('b', k === 'b' ? id : b.id); setParams(p, { replace: true }) }
  const side = (g: Graph, k: 'a' | 'b') => (
    <article className="card compare-side">
      <select aria-label={k === 'a' ? '왼쪽 그래프' : '오른쪽 그래프'} value={g.id} onChange={(e) => pick(k, e.target.value)}>
        {done.map((x) => <option key={x.id} value={x.id}>{graphTitle(x)} · {formatDate(x.updatedAt)}</option>)}
      </select>
      <div className="compare-pic">
        <LifeGraph compact tone={lineColorOf(g.lineColor)} points={graphPoints(g)} timeScale={g.timeScale} start={g.startPoint} end={g.currentPoint} />
      </div>
      <p className="serif compare-title">{graphTitle(g)}</p>
      <p className="muted small">순간 {g.entries.length}개{g.currentReflection.word ? ` · 지금의 나 ‘${g.currentReflection.word}’` : ''}{g.currentReflection.oneLine ? ` · ${g.currentReflection.oneLine}` : ''}</p>
      <Link to={`/graph/${g.id}`} className="btn btn-text btn-sm">자세히 ›</Link>
    </article>
  )
  return (
    <section className="container page compare-page">
      <header className="page-head">
        <div>
          <Link to="/my" className="btn btn-text btn-sm back-top">← 기록</Link>
          <p className="eyebrow en">SIDE BY SIDE</p>
          <h1 className="page-title">두 장 나란히</h1>
          <p className="muted">작년과 올해처럼, 내 선 둘을 옆에 놓고 봐요. 어느 쪽이 낫다가 아니라 무엇이 달라졌는지만. 나만 볼 수 있어요.</p>
        </div>
      </header>
      <div className="compare-grid">
        {side(a, 'a')}
        {side(b, 'b')}
      </div>
    </section>
  )
}
