/** 글자 수가 제한의 80% 를 넘으면 ‘n/max’ 를 보여 준다 (1.3.2: 모든 긴 입력 칸이 같은 규칙) */
export default function NearLimit({ n, max = 1000 }: { n: number; max?: number }) {
  return n >= max * 0.8 ? <small className="muted field-count">{n}/{max}</small> : null
}
