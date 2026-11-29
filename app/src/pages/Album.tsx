import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { api, type GroupDetail } from '../api'
import { useAuth } from '../auth'
import LifeGraph from '../components/LifeGraph'
import { lineColorOf } from '../content'
import { formatDate } from '../store'

/** 모임 앨범 (/groups/:id/album): 나눈 선들을 폴라로이드처럼 한 벽에 — 인쇄하면 모임 사진첩 */
export default function Album() {
  const { id = '' } = useParams()
  const { user } = useAuth()
  const [group, setGroup] = useState<GroupDetail | null | undefined>(undefined)
  const [book, setBook] = useState(false) // 1.3.2: 책으로 인쇄 (표지 + 한 장에 한 선)
  const [sortBy, setSortBy] = useState<'time' | 'name'>('time') // 1.3.2: 나눈 순 · 이름순
  useEffect(() => { if (user) api.group(id).then(setGroup, () => setGroup(null)) }, [id, user])
  useEffect(() => { const off = () => setBook(false); window.addEventListener('afterprint', off); return () => window.removeEventListener('afterprint', off) }, [])
  if (!user) return <section className="container page empty-state"><p className="serif big">모임 앨범은 로그인하면 볼 수 있어요.</p><Link to={`/login?next=/groups/${id}/album`} className="btn btn-primary">로그인</Link></section>
  if (group === undefined) return <p className="container page loading serif is-loading">앨범을 펼치는 중이에요…</p>
  if (!group) return <section className="container page empty-state"><h1>모임을 찾을 수 없어요</h1><Link to="/share" className="btn btn-primary">함께 나누기로</Link></section>
  const posts = [...group.posts].sort((a, b) => (sortBy === 'name' ? a.nickname.localeCompare(b.nickname, 'ko') || a.createdAt.localeCompare(b.createdAt) : a.createdAt.localeCompare(b.createdAt)))
  return (
    <section className={`container page album-page${book ? ' album-book' : ''}`}>
      <header className="page-head">
        <div>
          <Link to={`/groups/${group.id}`} className="btn btn-text btn-sm no-print back-top">← 모임</Link>
          <p className="eyebrow en">OUR ALBUM</p>
          <h1 className="page-title">{group.name} 앨범</h1>
          <p className="muted">{posts.length ? `나눈 선 ${posts.length}장 · ${sortBy === 'name' ? '이름순이에요' : '먼저 나눈 순서예요'}. 누가 더 낫다는 건 없어요.` : '아직 나눈 선이 없어요.'}</p>
        </div>
        {posts.length > 0 && (
          <div className="album-tools no-print">
            <span className="seg-group" role="group" aria-label="순서">
              <label className="seg"><input type="radio" name="album-sort" checked={sortBy === 'time'} onChange={() => setSortBy('time')} /><span>나눈 순</span></label>
              <label className="seg"><input type="radio" name="album-sort" checked={sortBy === 'name'} onChange={() => setSortBy('name')} /><span>이름순</span></label>
            </span>
            <button type="button" className="btn btn-ghost" onClick={() => window.print()}>인쇄 · PDF로 저장</button>
            <button type="button" className="btn btn-primary" onClick={() => { setBook(true); setTimeout(() => window.print(), 700) }}>책으로 인쇄 · 한 장에 한 선</button>
          </div>
        )}
      </header>
      {book && posts.length > 0 && (
        <section className="album-cover print-only">
          <p className="eyebrow en">OUR ALBUM</p>
          <h2 className="serif">{group.name}</h2>
          <p>나눈 선 {posts.length}장 · {formatDate(posts[0].createdAt)} ~ {formatDate(posts[posts.length - 1].createdAt)}</p>
          <p className="muted small">그려봄 · 서로의 선을 판단하지 않고 바라봐요</p>
        </section>
      )}
      <ul className="album-grid">
        {posts.map((p, i) => (
          <li key={p.id} className="album-photo" style={{ '--tilt': `${((i % 3) - 1) * 1.2}deg` } as React.CSSProperties}>
            <div className="album-pic">
              <LifeGraph compact tone={lineColorOf(p.graph.tone)} points={p.graph.entries.map((e, k) => ({ ...e, id: `a${k}` }))} timeScale={p.graph.timeScale} start={p.graph.startPoint} end={p.graph.currentPoint} />
            </div>
            <p className="album-cap serif">{p.graph.title || '작은 인생 이야기'}</p>
            <p className="muted small">{p.nickname} · {formatDate(p.createdAt)}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
