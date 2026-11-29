import { Link } from 'react-router'

/**
 * 오류 한 줄 + 다음 행동 (1.3.2): 다시 시도(불러오기 실패처럼 다시 할 수 있을 때만) · 문의하기.
 * 글 쓰던 칸의 오류에는 onRetry 를 주지 않는다 (새로 고치면 적던 글이 날아가니까).
 */
export default function ErrNote({ err, onRetry }: { err: string; onRetry?: () => void }) {
  if (!err) return null
  return (
    <p className="alert" role="alert">
      <span>{err}</span>
      <span className="alert-actions">
        {onRetry && <button type="button" className="btn btn-text btn-sm" onClick={onRetry}>다시 시도</button>}
        <Link to="/contact" className="btn btn-text btn-sm">문의하기</Link>
      </span>
    </p>
  )
}
