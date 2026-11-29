import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { api, remoteRepo, type Me } from './api.ts'
import { localRepo } from './store.ts'
import { adoptRemoteView } from './view.ts'

interface Auth { user: Me | null; ready: boolean; /** 1.3.2 점검: 서버에 닿지 못해 로그인 상태를 모르는 중 */ down: boolean; setUser: (u: Me | null) => void }
const AuthContext = createContext<Auth>({ user: null, ready: false, down: false, setUser: () => {} })

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Me | null>(null)
  const [ready, setReady] = useState(false)
  const [down, setDown] = useState(false)
  useEffect(() => {
    // 서버가 잠깐 안 닿으면 세 번(1초 · 3초 뒤) 더 묻고, 그래도 안 되면 ‘연결 안 됨’ 으로 알린다 (로그아웃으로 오해해 기기 저장소에 쓰지 않게)
    const ask = async () => { for (const wait of [0, 1000, 3000]) { if (wait) await new Promise((r) => setTimeout(r, wait)); const r = await api.meFull(); if (!('down' in r && r.down)) return r } return { user: null, view: null, down: true } }
    ask().then(({ user: u, view, ...rest }) => {
      setDown(!!(rest as { down?: boolean }).down)
      setUser(u)
      document.documentElement.dataset.user = u ? '1' : '0' // view.ts 가 계정 저장 여부를 알 수 있게
      adoptRemoteView(view) // 1.3.2: 계정에 저장한 보기 설정
      setReady(true)
    })
  }, [])
  useEffect(() => { document.documentElement.dataset.user = user ? '1' : '0' }, [user])
  return <AuthContext.Provider value={{ user, ready, down, setUser }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)

/** 로그인했으면 내 계정, 아니면 이 기기에 저장한다 */
export const useRepo = () => (useAuth().user ? remoteRepo : localRepo)
