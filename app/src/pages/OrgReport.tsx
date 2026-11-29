import type { CSSProperties } from 'react'
import { confirmDialog } from '../components/confirm'
import { useEffect, useRef, useState } from 'react'
import CountUp from '../components/CountUp'
import ErrNote from '../components/ErrNote'
import NearLimit from '../components/NearLimit'
import { Link, useParams, useSearchParams } from 'react-router'
import { useNavigate } from '../nav'
import { api, shareBase, type GroupSummary, type MyOrg } from '../api'
import { useAuth } from '../auth'
import { useLabs } from '../labs'
import { ORG_NOTICE } from '../content'
import { ONE_LINE } from './Activities'

const pct = (n: number, of: number) => (of ? Math.round((n / of) * 100) : 0)

/**
 * 실험: 동아리 (/org) — 내가 담당자인 동아리 목록과 ‘동아리 등록하기’.
 * 동아리는 담당자만 본다 (모임 회원에게는 동아리가 있는지도 보이지 않는다).
 */
export default function OrgHome() {
  const labs = useLabs('org')
  const { user } = useAuth()
  const navigate = useNavigate()
  const [orgs, setOrgs] = useState<MyOrg[] | null>(null)
  const [name, setName] = useState('')
  const [checks, setChecks] = useState(() => ORG_NOTICE.map(() => false))
  const [err, setErr] = useState('')
  useEffect(() => {
    if (labs && user) api.myOrgs().then(setOrgs, (e) => { setOrgs([]); setErr(e.message) })
  }, [labs, user])
  if (!labs) return null
  if (!user) return <section className="container page empty-state"><p className="serif big">로그인하면 볼 수 있어요.</p><Link to="/login?next=/org" className="btn btn-primary">로그인</Link></section>
  const register = async () => {
    setErr('')
    try {
      navigate(`/org/${(await api.createOrg(name.trim(), true)).id}`)
    } catch (e) {
      setErr(e instanceof Error ? e.message : '등록하지 못했어요.')
    }
  }
  const agreed = checks.every(Boolean)
  return (
    <section className="container page org-page">
      <header className="page-head">
        <div>
          <h1 className="page-title">동아리</h1>
          <p className="muted">수련관 · 학교 · 복지관처럼 여러 모임을 꾸리는 곳이에요.</p>
        </div>
      </header>
      <div className="org-home">
        <div className="org-home-main">
          {orgs === null ? <p className="muted serif">불러오는 중이에요…</p> : (
            orgs.length > 0 && <ul className="card org-cards">
              {orgs.map((o) => (
                <li key={o.id}>
                  <Link to={`/org/${o.id}`} className="org-card-link">
                    <span className="org-card-name">{o.name}</span>
                    <span className="org-card-meta">모임 {o.total.groups}개 · 함께하는 사람 {o.total.members}명 · 담당자 {o.managers.length}명</span>
                    <span className="org-card-go" aria-hidden="true">›</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {/* 이미 동아리가 있으면: 확인 줄까지 늘 펼쳐진 등록 양식 대신 접힌 한 줄 */}
          {orgs?.length ? (
            <details className="org-more">
              <summary className="btn btn-text">+ 동아리 하나 더 등록하기</summary>
          <form className="card form-card org-register" onSubmit={(e) => { e.preventDefault(); if (name.trim() && agreed) register() }}>
            <h2 className="card-title">{orgs?.length ? '동아리 하나 더 등록하기' : '동아리 등록하기'}</h2>
            <fieldset className="org-notice">
              <legend>동아리 등록 전에 확인해 주세요</legend>
              <label className="check check-all"><input type="checkbox" checked={agreed} onChange={(e) => setChecks((c) => c.map(() => e.target.checked))} /><span><strong>모두 확인했어요</strong> <small className="muted">· 여섯 줄을 읽었다면 한 번에</small></span></label>
              {ORG_NOTICE.map((t, i) => (
                <label key={i} className="check">
                  <input type="checkbox" checked={checks[i]} onChange={(e) => setChecks((c) => c.map((x, k) => (k === i ? e.target.checked : x)))} />
                  <span>{t}</span>
                </label>
              ))}
            </fieldset>
            <p className="org-alt muted small">수련관 · 학교가 아니라 친구끼리 그냥 모이는 거라면 <Link to="/share">모임 만들기 ›</Link></p>
            <div className="inline-form">
              <input value={name} maxLength={40} placeholder="예) ○○시 청소년수련관" aria-label="동아리 이름" onChange={(e) => setName(e.target.value)} />
              <button type="submit" className="btn btn-primary btn-sm" disabled={!name.trim() || !agreed}>등록하기</button>
            </div>
            <ErrNote err={err} />
          </form>
            </details>
          ) : (
          <form className="card form-card org-register" onSubmit={(e) => { e.preventDefault(); if (name.trim() && agreed) register() }}>
            <h2 className="card-title">{orgs?.length ? '동아리 하나 더 등록하기' : '동아리 등록하기'}</h2>
            <fieldset className="org-notice">
              <legend>동아리 등록 전에 확인해 주세요</legend>
              <label className="check check-all"><input type="checkbox" checked={agreed} onChange={(e) => setChecks((c) => c.map(() => e.target.checked))} /><span><strong>모두 확인했어요</strong> <small className="muted">· 여섯 줄을 읽었다면 한 번에</small></span></label>
              {ORG_NOTICE.map((t, i) => (
                <label key={i} className="check">
                  <input type="checkbox" checked={checks[i]} onChange={(e) => setChecks((c) => c.map((x, k) => (k === i ? e.target.checked : x)))} />
                  <span>{t}</span>
                </label>
              ))}
            </fieldset>
            <p className="org-alt muted small">수련관 · 학교가 아니라 친구끼리 그냥 모이는 거라면 <Link to="/share">모임 만들기 ›</Link></p>
            <div className="inline-form">
              <input value={name} maxLength={40} placeholder="예) ○○시 청소년수련관" aria-label="동아리 이름" onChange={(e) => setName(e.target.value)} />
              <button type="submit" className="btn btn-primary btn-sm" disabled={!name.trim() || !agreed}>등록하기</button>
            </div>
            <ErrNote err={err} />
          </form>
          )}
        </div>
        <aside className="card org-guide" aria-label="동아리 쓰는 법">
          <h2 className="card-title">동아리는 이렇게 써요</h2>
          <ol className="org-steps">
            <li><strong>동아리 등록</strong><span className="muted small">등록한 사람이 첫 담당자가 돼요.</span></li>
            <li><strong>모임 잇기</strong><span className="muted small">내 모임을 더하거나, 다른 모임장에게 동아리의 ‘연결 코드’ 를 알려 주면 그 모임장이 이어요.</span></li>
            <li><strong>동아리 리포트</strong><span className="muted small">묶인 모임의 흐름을 개인을 알 수 없는 통계로 모아 봐요.</span></li>
          </ol>
          <div className="org-sees">
            <p><strong>담당자가 볼 수 있는 것</strong><span className="muted small">모임 수 · 참여 인원 · 나눈 순간의 마음 분포 같은 전체 통계</span></p>
            <p><strong>볼 수 없는 것</strong><span className="muted small">누가 무엇을 그렸는지, 그때의 마음 · 지금의 나</span></p>
          </div>
        </aside>
      </div>
    </section>
  )
}

type Tab = 'report' | 'groups' | 'people'

/** 동아리 하나 (/org/:id) — 리포트 · 모임 · 담당자와 설정. 담당자만 */
export function OrgDetail() {
  const { id = '' } = useParams()
  const labs = useLabs('org')
  const { user } = useAuth()
  const navigate = useNavigate()
  const [org, setOrg] = useState<MyOrg | null | undefined>(undefined)
  const [tab, setTab] = useState<Tab>('report')
  const [range, setRange] = useState<[string, string] | null>(null)
  // 1.3.2: 월간 리포트 링크 (/org/:id?from=…&to=…&print=1) — 기간을 맞추고, print 면 인쇄 창까지 한 번
  const [sp] = useSearchParams()
  const printed = useRef(false)
  const [loadedFor, setLoadedFor] = useState('') // 어느 기간의 자료가 와 있는지 (인쇄 타이밍)
  useEffect(() => {
    const f = sp.get('from'), t = sp.get('to')
    if (f && t && /^\d{4}-\d{2}-\d{2}$/.test(f) && /^\d{4}-\d{2}-\d{2}$/.test(t)) { setRange([f, t]); setTab('report') }
  }, [sp])
  useEffect(() => {
    // 1.3.2 점검: 기간 자료가 오고 글꼴 · 그림이 그려진 뒤에 인쇄 창 (전에는 900ms 뒤 무조건이라 빈 표가 찍힐 수 있었음)
    if (!org || !range || loadedFor !== range.join('~') || sp.get('print') !== '1' || printed.current) return
    printed.current = true
    let h = 0
    const ready = 'fonts' in document ? document.fonts.ready : Promise.resolve()
    ready.then(() => requestAnimationFrame(() => requestAnimationFrame(() => { h = window.setTimeout(() => window.print(), 250) })))
    return () => clearTimeout(h)
  }, [org, range, loadedFor, sp])
  const load = () => { const key = range ? range.join('~') : ''; return api.myOrgs(range?.[0], range?.[1]).then((l) => { setOrg(l.find((o) => o.id === id) ?? null); setLoadedFor(key) }, () => setOrg((o) => o ?? null)) }
  useEffect(() => {
    if (labs && user) load()
  }, [labs, user, id, range])
  if (!labs) return null
  if (!user) return <section className="container page empty-state"><p className="serif big">로그인하면 볼 수 있어요.</p><Link to={`/login?next=/org/${id}`} className="btn btn-primary">로그인</Link></section>
  if (org === undefined) return <p className="container page loading serif">불러오는 중이에요…</p>
  if (!org) return <section className="container page empty-state"><p className="serif big">맡은 동아리가 아니거나 없어진 동아리예요.</p><Link to="/org" className="btn btn-primary">내가 맡은 동아리</Link></section>
  return (
    <section className="container page org-page">
      <header className="page-head">
        <div>
          <Link to="/org" className="btn btn-text btn-sm no-print back-top">← 동아리</Link>
          <h1 className="page-title">{org.logo && <span className="org-logo" aria-hidden="true">{org.logo} </span>}{org.name}</h1>
          <p className="muted">모임 {org.total.groups}개 · 함께하는 사람 {org.total.members}명 · 담당자 {org.managers.map((m) => m.nickname).join(', ')}</p>
        </div>
        {tab === 'report' && org.groups.length > 0 && <button type="button" className="btn btn-ghost no-print" onClick={() => window.print()}>인쇄 · PDF로 저장</button>}
      </header>
      <div className="org-tabs no-print" role="tablist">
        {([['report', '리포트'], ['groups', `모임 ${org.groups.length}`], ['people', '담당자 · 설정']] as const).map(([k, label]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className="admin-subtab" onClick={() => setTab(k)}>{label}</button>
        ))}
      </div>
      {tab === 'report' ? <OrgReportView org={org} range={range} setRange={setRange} onGroups={() => setTab('groups')} />
        : tab === 'groups' ? <OrgGroups org={org} onChange={load} />
        : <OrgPeople org={org} onChange={load} onGone={() => navigate('/org')} />}
    </section>
  )
}

function OrgReportView({ org, range, setRange, onGroups }: { org: MyOrg; range: [string, string] | null; setRange: (r: [string, string] | null) => void; onGroups: () => void }) {
  const now = new Date()
  const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  const q = Math.floor(now.getMonth() / 3)
  const presets: [string, [string, string]][] = [
    ['이번 달', [ymd(new Date(now.getFullYear(), now.getMonth(), 1)), ymd(now)]],
    ['지난달', [ymd(new Date(now.getFullYear(), now.getMonth() - 1, 1)), ymd(new Date(now.getFullYear(), now.getMonth(), 0))]],
    ['이번 분기', [ymd(new Date(now.getFullYear(), q * 3, 1)), ymd(now)]],
    ['올해', [`${now.getFullYear()}-01-01`, ymd(now)]],
    // 1.3.2: 학기 단위 (3월 시작)
    ['1학기', [`${now.getMonth() >= 2 ? now.getFullYear() : now.getFullYear() - 1}-03-01`, `${now.getMonth() >= 2 ? now.getFullYear() : now.getFullYear() - 1}-08-31`]],
    ['2학기', [`${now.getMonth() >= 2 ? now.getFullYear() : now.getFullYear() - 1}-09-01`, ymd(new Date((now.getMonth() >= 2 ? now.getFullYear() + 1 : now.getFullYear()), 2, 0))]],
  ]
  /** 1.3.2: 한 달 넘게 나눈 글이 없는 모임 */
  const quiet = (g: MyOrg['groups'][number]) => !g.report.lastPostAt || Date.now() - Date.parse(g.report.lastPostAt) > 30 * 864e5
  // 1.3.2: CSV 내려받기 (엑셀에서 바로 열리게 BOM) · 월간 리포트 링크
  const csv = (periodOnly = false) => {
    const esc = (v: string | number) => `"${(/^[=+\-@\t\r]/.test(String(v)) ? `'${v}` : String(v)).replace(/"/g, '""')}"` // 수식 주입 방지
    const rows: (string | number)[][] = periodOnly ? [] : [['모임', '사람', '나눈 사람', '다 그린 선', '그리는 중', '나눈 순간', '응원', '이번 주 새 글'], ...org.groups.map((g) => [g.name, g.report.members, g.report.sharers, g.report.done, g.report.drawing, g.report.moments, g.report.cheers, g.report.newPosts])]
    if (range) rows.push(...(periodOnly ? [] : [[]]), [`${range[0]} ~ ${range[1]}`, '새로 들어온 사람', '모임에서 그린 그래프', '나눈 글', '응원', '활동', '참여(연인원)'], ...org.groups.map((g) => [g.name, g.period?.joined ?? 0, g.period?.graphs ?? 0, g.period?.posts ?? 0, g.period?.cheers ?? 0, g.period?.events ?? 0, g.period?.attended ?? 0]))
    const blob = new Blob(['\uFEFF' + rows.map((r) => r.map(esc).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${org.name}-리포트-${ymd(now)}.csv`; a.click(); URL.revokeObjectURL(a.href)
  }
  const [month, setMonth] = useState(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`)
  const [msg, setMsg] = useState('')
  const monthLink = () => {
    const [y, m] = month.split('-').map(Number)
    if (!y || !m) return
    const url = `${location.origin}/org/${org.id}?from=${month}-01&to=${ymd(new Date(y, m, 0))}&print=1`
    navigator.clipboard?.writeText(url).then(() => setMsg(`${y}년 ${m}월 리포트 링크를 복사했어요. 담당자가 열면 그 달 리포트가 인쇄 창과 함께 떠요.`), () => setMsg(url))
  }
  const td = (v: number, label: string) => <td data-label={label} className={v === 0 ? 'is-zero' : undefined}>{v}</td>
  // 빈 화면: 지금 상태 + 첫 동작 버튼 (인쇄 버튼보다 이것이 먼저 눈에 들게)
  if (!org.groups.length) {
    return (
      <div className="card empty-state org-empty">
        <p className="muted">아직 묶인 모임이 없어요. ‘모임’ 탭에서 내 모임을 더하거나, 연결 코드를 모임장에게 알려 주세요.</p>
        <button type="button" className="btn btn-primary" onClick={onGroups}>모임 잇기</button>
      </div>
    )
  }
  return (
    <>
      <div className="stats-range org-range no-print">
        <span className="stats-presets">
          <button type="button" className="chip" aria-pressed={!range} onClick={() => setRange(null)}>누적만</button>
          <button type="button" className="btn btn-ghost btn-sm org-month-pdf" onClick={() => { setRange(presets[0][1]); setTimeout(() => window.print(), 700) }}>이번 달 리포트 PDF</button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => csv()}>CSV 내려받기</button>
          {range && <button type="button" className="btn btn-ghost btn-sm" onClick={() => csv(true)}>기간 표만 CSV</button>}
          {presets.map(([label, r]) => <button key={label} type="button" className="chip" aria-pressed={range?.[0] === r[0] && range?.[1] === r[1]} onClick={() => setRange(r)}>{label}</button>)}
        </span>
        <input type="date" value={range?.[0] ?? ''} aria-label="시작 날짜" onChange={(e) => e.target.value && setRange([e.target.value, range?.[1] ?? ymd(now)])} />
        <span className="muted">~</span>
        <input type="date" value={range?.[1] ?? ''} aria-label="끝 날짜" onChange={(e) => e.target.value && setRange([range?.[0] ?? e.target.value, e.target.value])} />
      </div>
      <div className="org-month-link no-print">
        <span className="muted small">월간 리포트 링크</span>
        <input type="month" value={month} aria-label="월간 리포트 달" onChange={(e) => setMonth(e.target.value)} />
        <button type="button" className="btn btn-ghost btn-sm" onClick={monthLink}>링크 복사</button>
        {msg && <span className="muted small" role="status">{msg}</span>}
      </div>
      {/* 1.3.2: 월간 리포트 서랍 — 지난 12달 링크를 한곳에 */}
      <details className="report-drawer no-print">
        <summary className="muted small">월간 리포트 서랍 · 지난 12달</summary>
        <ul className="report-drawer-list">
          {Array.from({ length: 12 }, (_, i) => { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); const mm = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; const from = `${mm}-01`, to = ymd(new Date(d.getFullYear(), d.getMonth() + 1, 0)); return (
            <li key={mm}><span>{d.getFullYear()}년 {d.getMonth() + 1}월</span><Link to={`/org/${org.id}?from=${from}&to=${to}`} className="btn btn-text btn-sm" onClick={() => setRange([from, to])}>열기</Link><button type="button" className="btn btn-text btn-sm" onClick={() => navigator.clipboard?.writeText(`${location.origin}/org/${org.id}?from=${from}&to=${to}&print=1`).then(() => setMsg(`${d.getMonth() + 1}월 리포트 링크를 복사했어요.`), () => {})}>링크 복사</button></li>
          ) })}
        </ul>
      </details>
      <div className="print-only org-print-head"><strong>{org.logo ? `${org.logo} ` : ''}{org.name}</strong> · {range ? `${range[0]} ~ ${range[1]}` : '누적'} · 발행 {ymd(now)} · 그려봄 동아리 리포트 (누가 무엇을 그렸는지는 담기지 않아요)</div>
      <OrgWeek org={org} onGroups={onGroups} />
      <article className="card org-card">
        <h2 className="card-title org-report-title">{org.name} <small className="muted"><span>{new Date().toLocaleDateString('ko-KR')} 기준</span> · <span>누가 무엇을 그렸는지는 보이지 않아요</span></small></h2>
        <ul className="stats-total">
          <li><strong><CountUp n={org.total.groups} /></strong><span className="muted small">모임</span></li>
          <li><strong><CountUp n={org.total.members} /></strong><span className="muted small">함께하는 사람</span></li>
          <li><strong>{pct(org.total.sharers, org.total.members)}%</strong><span className="muted small">선을 나눈 사람</span></li>
          <li><strong><CountUp n={org.total.done} /></strong><span className="muted small">다 그린 선</span></li>
          <li><strong>{org.total.moments}</strong><span className="muted small">나눈 순간</span></li>
          <li><strong>{org.total.cheers}</strong><span className="muted small">오간 응원</span></li>
        </ul>
        <div className="stats-table-wrap">
          <table className="stats-table">
            <thead><tr><th>모임</th><th>사람</th><th>나눈 사람</th><th>다 그린 선</th><th>그리는 중</th><th>나눈 순간</th><th>응원</th><th>이번 주 새 글</th></tr></thead>
            <tbody>
              {org.groups.map((g, i) => (
                <tr key={g.id} style={{ '--i': i } as CSSProperties}><td data-label="모임">{g.name}{g.newsOff && <span className="org-off" title="모임장이 모임 소식을 꺼 두었어요. 동아리 소식이 가지 않아요">소식 꺼짐</span>}{quiet(g) && <span className="org-off is-quiet" title="한 달 넘게 나눈 글이 없어요">조용</span>}</td>{td(g.report.members, '사람')}<td data-label="나눈 사람" className={g.report.sharers ? undefined : 'is-zero'}>{g.report.sharers} ({pct(g.report.sharers, g.report.members)}%)<span className="org-bar" aria-hidden="true"><i style={{ width: `${pct(g.report.sharers, g.report.members)}%` }} /></span></td>{td(g.report.done, '다 그린 선')}{td(g.report.drawing, '그리는 중')}{td(g.report.moments, '나눈 순간')}{td(g.report.cheers, '응원')}{td(g.report.newPosts, '이번 주 새 글')}</tr>
              ))}
            </tbody>
          </table>
        </div>
        {range && (
          <>
            <h3 className="field-label">{range[0]} ~ {range[1]} 동안</h3>
            <div className="stats-table-wrap">
              <table className="stats-table">
                <thead><tr><th>모임</th><th>새로 들어온 사람</th><th>모임에서 그린 그래프</th><th>나눈 글</th><th>응원</th><th>활동</th><th>참여(연인원)</th></tr></thead>
                <tbody>
                  {org.groups.map((g) => g.period && (
                    <tr key={g.id}><td data-label="모임">{g.name}{g.newsOff && <span className="org-off" title="모임장이 모임 소식을 꺼 두었어요. 동아리 소식이 가지 않아요">소식 꺼짐</span>}</td>{td(g.period.joined, '새로 들어온 사람')}{td(g.period.graphs, '모임에서 그린 그래프')}{td(g.period.posts, '나눈 글')}{td(g.period.cheers, '응원')}{td(g.period.events, '활동')}{td(g.period.attended, '참여(연인원)')}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
        <OrgNews org={org} />
      </article>
    </>
  )
}

/** 동아리의 모임: 내 모임 더하기 · 빼기, 다른 모임은 연결 코드로 */
/** 동아리 담당자의 이번 주 할 일 (1.3.0): 리포트 숫자에서 바로 읽어 낸 세 가지 안팎 — 없으면 ‘안부 한 줄’ */
function OrgWeek({ org, onGroups }: { org: MyOrg; onGroups: () => void }) {
  const sum = (k: 'newPosts' | 'drawing') => org.groups.reduce((n, g) => n + (g.report[k] ?? 0), 0)
  const quiet = org.groups.filter((g) => !g.report.lastPostAt || Date.now() - Date.parse(g.report.lastPostAt) > 30 * 864e5) // 1.3.2: 한 달 넘게 조용
  const off = org.groups.filter((g) => g.newsOff)
  const [copied, setCopied] = useState(false)
  const hello = '안녕하세요, 동아리 담당자예요. 요즘 모임은 어떻게 지내나요? 바쁘면 ‘이번 주 한 선’ 10분 활동 하나만 함께 해 봐도 좋아요. 필요한 게 있으면 언제든 말해 주세요.'
  const items: [string, string, (() => void) | null][] = [
    ...(sum('newPosts') > 0 ? [[`새로 나눈 그래프 ${sum('newPosts')}개 살펴보기`, '아래 리포트의 ‘새로 나눔’ 줄', null] as [string, string, (() => void) | null]] : []),
    ...(sum('drawing') > 0 ? [[`그리는 중인 사람 ${sum('drawing')}명`, '다음 모임 때 마무리할 시간을 10분쯤', null] as [string, string, (() => void) | null]] : []),
    ...(quiet.length ? [[`한 달 넘게 조용한 모임 ${quiet.length}곳`, quiet.map((g) => g.name).join(' · ') + ' — 모임장에게 안부 한 줄', onGroups] as [string, string, (() => void) | null]] : []),
    ...(off.length ? [[`모임 소식을 꺼 둔 모임 ${off.length}곳`, '소식 한 번에 올리기에서 건너뛰어요', onGroups] as [string, string, (() => void) | null]] : []),
  ]
  return (
    <section className="card leader-check org-week no-print" aria-label="이번 주 할 일">
      <div className="leader-check-head">
        <div>
          <p className="eyebrow en">THIS WEEK</p>
          <h2 className="card-title">이번 주 할 일 <small className="muted">{items.length ? `${items.length}가지` : '없음'}</small></h2>
        </div>
        {quiet.length > 0 && <button type="button" className="btn btn-text btn-sm" onClick={() => navigator.clipboard?.writeText(hello).then(() => setCopied(true), () => {})}>{copied ? '안부 문구를 복사했어요 ✓' : '모임장에게 보낼 안부 문구 복사'}</button>}
      </div>
      {items.length ? (
        <ol className="leader-check-list">
          {items.map(([t, aside, go]) => (
            <li key={t}>
              <span className="leader-check-mark" aria-hidden="true" />
              <span className="leader-check-text">{t}</span>
              <span className="leader-check-aside muted small">{aside}{go && <button type="button" className="btn btn-text btn-sm" onClick={go}>모임 탭 ›</button>}</span>
            </li>
          ))}
        </ol>
      ) : <p className="muted small">이번 주는 특별히 할 일이 없어요. 모임장들에게 안부 한 줄은 어떨까요.</p>}
    </section>
  )
}

function OrgGroups({ org, onChange }: { org: MyOrg; onChange: () => void }) {
  const [mine, setMine] = useState<GroupSummary[]>([])
  const [msg, setMsg] = useState('')
  useEffect(() => {
    api.groups().then((gs) => setMine(gs.filter((g) => (g.role === 'owner' || g.role === 'co') && !g.closedAt)), () => {})
  }, [])
  const inOrg = new Set(org.groups.map((g) => g.id))
  const addable = mine.filter((g) => !inOrg.has(g.id))
  const act = (p: Promise<unknown>, done: string) => p.then(() => { setMsg(done); onChange() }, (e) => setMsg(e.message))
  return (
    <div className="org-section">
      <section className="card">
        <h2 className="card-title">묶인 모임 <small className="muted">{org.groups.length}개</small></h2>
        {org.groups.length ? (
          <ul className="entry-list">
            {org.groups.map((g) => (
              <li key={g.id} className="entry-item">
                <span className="entry-body"><strong>{g.name}</strong><small>{g.report.members}명 · 참여 코드 {g.code}{g.linkedAt && ` · ${g.linkedHow === 'code' ? '연결 코드로' : '담당자가 더함'} ${g.linkedAt.slice(0, 10).replace(/-/g, '. ')}.`}</small><GroupMemo org={org} g={g} onChange={onChange} /></span>
                <span className="entry-actions">
                  {mine.some((m) => m.id === g.id) && <Link to={`/groups/${g.id}`} className="btn btn-text btn-sm">들어가기</Link>}
                  <button type="button" className="btn btn-text btn-sm danger" onClick={async () => await confirmDialog(`‘${g.name}’ 을 동아리에서 뺄까요? 모임은 그대로예요.`) && act(api.orgRemoveGroup(org.id, g.id), '뺐어요.')}>빼기</button>
                </span>
              </li>
            ))}
          </ul>
        ) : <p className="muted">아직 묶인 모임이 없어요.</p>}
      </section>
      <section className="card">
        <h2 className="card-title">이번 주 활동 한 번에 <small className="muted">· 맡은 모임 모두에</small></h2>
        <div className="chips">
          {ONE_LINE.map((a) => <button key={a.key} type="button" className="chip" onClick={() => act(api.orgTask(org.id, a.key), `${org.groups.length}개 모임에 ‘${a.title}’ 을 냈어요.`)}>{a.title} · {a.minutes}분</button>)}
          <button type="button" className="btn btn-text btn-sm" onClick={() => act(api.orgTask(org.id, ''), '모든 모임의 이번 주 활동을 내렸어요.')}>모두 내리기</button>
        </div>
        <p className="muted small">모임마다 모임장이 따로 바꾸거나 다음 주로 미룰 수 있어요. 끝낸 모임은 건너뛰어요.</p>
      </section>
      <section className="card">
        <h2 className="card-title">내 모임 더하기</h2>
        {addable.length ? (
          <div className="chips">{addable.map((g) => <button key={g.id} type="button" className="chip" onClick={() => act(api.orgAddGroup(org.id, g.id), `‘${g.name}’ 을 더했어요.`)}>+ {g.name}</button>)}</div>
        ) : <p className="muted small">내가 모임장 · 공동 모임장인 모임은 모두 묶였어요.</p>}
      </section>
      <section className="card">
        <h2 className="card-title">다른 모임장의 모임 잇기</h2>
        <p className="muted small">이 연결 코드를 모임장에게 알려 주세요. 모임 화면의 ‘동아리에 잇기’ 에 적으면 묶여요. 모임 회원에게는 동아리가 보이지 않아요.</p>
        <p className="org-code"><span className="muted small">연결 코드</span><strong>{org.code}</strong>
          <button type="button" className="btn btn-text btn-sm" onClick={() => navigator.clipboard?.writeText(org.code).then(() => setMsg('연결 코드를 복사했어요.'), () => {})}>복사</button>
          <button type="button" className="btn btn-text btn-sm" onClick={async () => await confirmDialog('연결 코드를 새로 만들까요? 예전 코드는 더 쓸 수 없어요 (이미 묶인 모임은 그대로).') && act(api.newOrgCode(org.id), '새 연결 코드를 만들었어요.')}>새로 만들기</button>
        </p>
      </section>
      {msg && <p className="muted small" role="status">{msg}</p>}
    </div>
  )
}

/** 1.3.2: 모임장 연락 메모 — 담당자만 보는 한 줄 (Enter · 칸을 떠나면 저장) */
function GroupMemo({ org, g, onChange }: { org: MyOrg; g: MyOrg['groups'][number]; onChange: () => void }) {
  const [v, setV] = useState(g.note ?? '')
  const save = () => { if (v.trim() !== (g.note ?? '')) api.orgGroupNote(org.id, g.id, v.trim()).then(onChange, () => {}) }
  return <input className="group-memo" value={v} maxLength={80} placeholder="모임장 연락 메모 (담당자만 봐요)" aria-label={`${g.name} 메모`} onChange={(e) => setV(e.target.value)} onBlur={save} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); (e.target as HTMLInputElement).blur() } }} />
}

/** 담당자 · 설정: 담당자 초대 링크 · 이름 바꾸기 · 그만하기 · 지우기 */
function OrgPeople({ org, onChange, onGone }: { org: MyOrg; onChange: () => void; onGone: () => void }) {
  const [name, setName] = useState(org.name)
  const [logo, setLogo] = useState(org.logo ?? '') // 1.3.2
  const [base, setBase] = useState('')
  const [msg, setMsg] = useState('')
  useEffect(() => {
    shareBase().then(setBase)
  }, [])
  const act = (p: Promise<unknown>, done: string) => p.then(() => { setMsg(done); onChange() }, (e) => setMsg(e.message))
  const url = org.invite ? `${base}/org-invite/${org.invite}` : ''
  return (
    <div className="org-section">
      <section className="card">
        <h2 className="card-title">담당자 <small className="muted">{org.managers.length}명</small></h2>
        <ul className="org-managers">{org.managers.map((m) => <li key={m.id} className="chip chip-static">{m.nickname}{m.me ? ' (나)' : ''}</li>)}</ul>
        <p className="muted small">함께 맡을 사람에게 초대 링크를 보내요. 로그인하고 ‘맡을게요’ 를 누르면 담당자가 되고, 링크는 한 번 쓰면 꺼져요.</p>
        {url ? (
          <div className="share-link">
            <input readOnly value={url} aria-label="담당자 초대 링크" onFocus={(e) => e.target.select()} />
            {org.inviteUntil && <small className="muted invite-until">{new Date(org.inviteUntil).toLocaleDateString('ko-KR')} 까지 · 한 번 쓰면 꺼져요</small>}
            <button type="button" className="btn btn-primary btn-sm" onClick={() => navigator.clipboard?.writeText(url).then(() => setMsg('초대 링크를 복사했어요.'), () => {})}>복사</button>
            <button type="button" className="btn btn-text btn-sm danger" onClick={() => act(api.orgInviteOff(org.id), '링크를 껐어요.')}>끄기</button>
          </div>
        ) : <button type="button" className="btn btn-ghost btn-sm" onClick={() => act(api.orgMakeInvite(org.id), '초대 링크를 만들었어요 (7일 동안 · 한 번만 써요).')}>담당자 초대 링크 만들기</button>}
      </section>
      <form className="card" onSubmit={(e) => { e.preventDefault(); act(api.renameOrg(org.id, name.trim(), logo.trim()), '이름을 바꿨어요.') }}>
        <h2 className="card-title">동아리 이름</h2>
        <div className="inline-form">
          <input className="org-logo-input" value={logo} maxLength={2} placeholder="🏫" aria-label="로고 (이모지 · 글자 2자)" onChange={(e) => setLogo(e.target.value)} />
          <input value={name} maxLength={40} aria-label="동아리 이름" onChange={(e) => setName(e.target.value)} />
          <button type="submit" className="btn btn-ghost btn-sm" disabled={!name.trim() || (name.trim() === org.name && logo.trim() === (org.logo ?? ''))}>바꾸기</button>
        </div>
      </form>
      <section className="card org-danger">
        <h2 className="card-title">동아리 그만두기</h2>
        <p className="muted small">동아리를 지워도 묶인 모임과 회원 · 기록은 그대로 남아요.</p>
        <div className="form-actions">
          {org.managers.length > 1 && <button type="button" className="btn btn-text danger" onClick={async () => await confirmDialog('이 동아리의 담당자를 그만둘까요? 다른 담당자는 그대로예요.') && api.leaveOrg(org.id).then(onGone, (e) => setMsg(e.message))}>담당자 그만두기</button>}
          <button type="button" className="btn btn-text danger" onClick={async () => await confirmDialog(`‘${org.name}’ 동아리를 지울까요? 묶인 모임과 회원 · 기록은 그대로예요.`) && api.deleteOrg(org.id).then(onGone, (e) => setMsg(e.message))}>동아리 지우기</button>
        </div>
      </section>
      {msg && <p className="muted small" role="status">{msg}</p>}
    </div>
  )
}

/** 맡은 모임 모두에 같은 소식을 한 번에 (끝난 모임은 빼고) */
function OrgNews({ org }: { org: MyOrg }) {
  const [from, setFrom] = useState('') // 1.3.2: 예약
  const [text, setText] = useState('')
  const [msg, setMsg] = useState('')
  const [lit, setLit] = useState(0)
  const off = org.groups.filter((g) => g.newsOff)
  const send = async (news: string) => {
    if (!news && !await confirmDialog(`${org.groups.length}개 모임의 소식을 모두 내릴까요?`)) return
    try {
      const r = await api.orgNews(org.id, news, news ? from : '').then((r) => { setFrom(''); return r })
      const skip = r.skipped ? ` 모임 소식을 끈 ${r.skipped}개 모임은 건너뛰었어요.` : ''
      setMsg((news ? `${r.groups}개 모임에 소식을 올렸어요.` : '모든 모임의 소식을 내렸어요.') + skip)
      setLit(news ? r.groups : 0)
      setText('')
    } catch (e) {
      setMsg(e instanceof Error ? e.message : '잠시 문제가 생겼어요.')
    }
  }
  return (
    <details className="org-news no-print">
      <summary className="field-label">모든 모임에 소식 보내기</summary>
      <form onSubmit={(e) => { e.preventDefault(); if (text.trim()) send(text.trim()) }}>
        <textarea rows={3} maxLength={300} value={text} placeholder="예) 다음 주는 휴관이라 모임을 쉬어요." aria-label="모든 모임에 보낼 소식" onChange={(e) => setText(e.target.value)} />
        <NearLimit n={text.length} max={300} />
        <label className="field news-from"><span className="field-label">보이기 시작할 날 <em>(선택)</em></span><input type="date" value={from} min={new Date(Date.now() + 9 * 3600_000 + 864e5).toISOString().slice(0, 10)} onChange={(e) => setFrom(e.target.value)} /><small className="muted">비우면 바로. 날을 정하면 그날부터 모임 사람들에게 보여요.</small></label>
        <p className="muted small">각 모임의 ‘모임 소식’ 을 이 글로 바꿔요 (모임장이 쓴 소식 대신). 끝난 모임에는 가지 않아요. {text.length}/300</p>
        {off.length > 0 && <p className="muted small">모임 소식을 꺼 둔 <b>{off.map((g) => g.name).join(' · ')}</b> ({off.length}개)는 건너뛰어요.</p>}
        <div className="form-actions">
          <button type="submit" className="btn btn-primary btn-sm" disabled={!text.trim()}>{org.groups.length - off.length}개 모임에 올리기</button>
          <button type="button" className="btn btn-text btn-sm danger" onClick={() => send('')}>모두 내리기</button>
        </div>
        {msg && <p className="muted small" role="status">{msg}</p>}
        {lit > 0 && <span className="org-news-dots" aria-hidden="true">{Array.from({ length: Math.min(lit, 12) }, (_, n) => <i key={n} style={{ '--i': n } as CSSProperties} />)}</span>}
      </form>
    </details>
  )
}

/** 동아리 담당자 초대 링크 (/org-invite/:token) — 로그인한 사람이 ‘맡을게요’ 를 누르면 담당자가 된다 */
export function OrgInvite() {
  const { token = '' } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [info, setInfo] = useState<{ name: string; groups: number; already: boolean } | null>(null)
  const [err, setErr] = useState('')
  useEffect(() => {
    api.orgInvite(token).then(setInfo, (e) => setErr(e.message))
  }, [token, user])
  if (err) return <section className="container page empty-state"><p className="serif big">{err}</p></section>
  if (!info) return <p className="container page loading serif">확인하는 중이에요…</p>
  const accept = () => api.acceptOrgInvite(token).then((r) => navigate(`/org/${r.id}`), (e) => setErr(e.message))
  return (
    <section className="container page auth-page">
      <div className="card form-card auth-card">
        <p className="eyebrow">동아리 담당자 초대</p>
        <h1 className="card-title">‘{info.name}’ 의 담당자가 되어 주세요</h1>
        <p className="muted">모임 {info.groups}개의 리포트를 모아 볼 수 있어요. 누가 무엇을 그렸는지, 그때의 마음은 보이지 않아요.</p>
        {info.already ? (
          <Link to="/org" className="btn btn-primary btn-block">이미 담당자예요 · 동아리 보기</Link>
        ) : user ? (
          <button type="button" className="btn btn-primary btn-block" onClick={accept}>{user.nickname} 계정으로 맡을게요</button>
        ) : (
          <Link to={`/login?next=${encodeURIComponent(`/org-invite/${token}`)}`} className="btn btn-primary btn-block">로그인하고 맡기</Link>
        )}
        <p className="muted small">이 링크는 한 번 쓰면 꺼져요.</p>
      </div>
    </section>
  )
}
