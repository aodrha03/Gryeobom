import { useEffect, useState } from 'react'
import { getPhoto, putPhoto, removePhoto } from '../photos'

/** 순간에 붙인 사진 한 장 (1.3.2) — 이 기기에만. edit 이면 고르기 · 지우기, 아니면 있을 때만 보여 준다 */
export default function EntryPhoto({ entryId, edit }: { entryId: string; edit?: boolean }) {
  const [src, setSrc] = useState<string | undefined>()
  const [err, setErr] = useState('')
  useEffect(() => { let on = true; getPhoto(entryId).then((u) => on && setSrc(u)); return () => { on = false } }, [entryId])
  if (!edit && !src) return null
  return (
    <div className="entry-photo">
      {src && <img src={src} alt="이 순간의 사진" />}
      {edit && (
        <div className="entry-photo-tools">
          <label className="btn btn-text btn-sm">
            {src ? '사진 바꾸기' : '+ 사진 한 장 붙이기'}
            <input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; e.target.value = ''; if (!f) return; setErr(''); try { setSrc(await putPhoto(entryId, f)) } catch (x) { setErr(x instanceof Error ? x.message : '사진을 저장하지 못했어요.') } }} />
          </label>
          {src && <button type="button" className="btn btn-text btn-sm danger" onClick={() => removePhoto(entryId).then(() => setSrc(undefined))}>지우기</button>}
          <small className="muted">이 기기에만 남고, 나눌 때는 빠져요.</small>
          {err && <small className="alert">{err}</small>}
        </div>
      )}
    </div>
  )
}
