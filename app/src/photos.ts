/**
 * 순간 사진 (1.3.2): 이 기기에만 저장 (IndexedDB). 그래프 데이터 · 서버 · 나누기에는 절대 들어가지 않는다.
 * 고른 사진은 긴 변 720px · JPEG 로 줄여서 순간 id 로 저장한다.
 */
const DB = 'geuryeobom-photos', STORE = 'photos'
function open(): Promise<IDBDatabase> {
  return new Promise((ok, no) => {
    if (typeof indexedDB === 'undefined') return no(new Error('이 브라우저는 사진 저장을 지원하지 않아요.'))
    const r = indexedDB.open(DB, 1)
    r.onupgradeneeded = () => r.result.createObjectStore(STORE)
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error)
  })
}
const tx = async <T,>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> => {
  const db = await open()
  return new Promise((ok, no) => { const q = f(db.transaction(STORE, mode).objectStore(STORE)); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error) })
}
export const getPhoto = (entryId: string) => tx<string | undefined>('readonly', (s) => s.get(entryId)).catch(() => undefined)
export const removePhoto = (entryId: string) => tx('readwrite', (s) => s.delete(entryId)).catch(() => undefined)
/** 파일을 줄여서 저장하고 dataURL 을 돌려준다 */
export async function putPhoto(entryId: string, file: File): Promise<string> {
  const url = await new Promise<string>((ok, no) => { const img = new Image(); img.onload = () => {
    const k = Math.min(1, 720 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
    c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src); ok(c.toDataURL('image/jpeg', 0.82)) }
    img.onerror = () => no(new Error('사진을 읽지 못했어요.')); img.src = URL.createObjectURL(file) })
  await tx('readwrite', (s) => s.put(url, entryId))
  return url
}
