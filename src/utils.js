export function monthKey(y, m) {
  return `${y}-${String(m).padStart(2, '0')}`
}

export function fmtMonth(y, m) {
  return `${y}년 ${m}월`
}

export function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

export function addWeeks(dateStr, n) {
  const d = new Date(dateStr)
  d.setDate(d.getDate() + n * 7)
  return d.toISOString().slice(0, 10)
}

export function isAmblActive(ambl) {
  if (!ambl || !ambl.active) return false
  return new Date() <= new Date(ambl.endDate)
}

// 출석 상태 계산
export function getStatus(member, att, extras) {
  if (member.grade === '운영진') return '정상'
  const ex = extras[member.id] || {}
  if (isAmblActive(ex.ambl)) return '앰블'
  const total = (att?.regular ?? 0) + (att?.lightning ?? 0)
  const req = member.grade === '정회원' ? { total: 3, regular: 1 } : { total: 2, regular: 1 }
  if (total >= req.total && (att?.regular ?? 0) >= req.regular) return '충족'
  if (total >= req.total - 1) return '위험'
  return '미충족'
}

export const STATUS_COLOR = {
  충족: '#34d399',
  정상: '#60a5fa',
  앰블: '#a78bfa',
  위험: '#fbbf24',
  미충족: '#f87171',
}

export const STATUS_ORDER = { 미충족: 0, 위험: 1, 앰블: 2, 충족: 3, 정상: 4 }

// 테마 색상
export const S = {
  bg: '#0f0f13',
  card: '#1a1a2e',
  card2: '#1e1e30',
  border: '#2a2a4a',
  input: '#0f0f1f',
  text: '#e8e8f0',
  muted: '#888',
  accent: '#ff6b35',
  accent2: '#f7931e',
}
