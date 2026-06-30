import { S, fmtMonth, monthKey, getStatus, STATUS_COLOR, STATUS_ORDER } from '../utils'

export default function Dashboard({ members, attendance, extras, selYear, selMonth, onClickMember }) {
  const mk = monthKey(selYear, selMonth)

  function getAtt(id) {
    return attendance[`${id}-${mk}`] || { regular: 0, lightning: 0 }
  }

  const byGrade = { 운영진: 0, 정회원: 0, 준회원: 0 }
  let ok = 0, warn = 0, ng = 0, ambl = 0
  members.forEach(m => {
    byGrade[m.grade]++
    const s = getStatus(m, getAtt(m.id), extras)
    if (s === '충족' || s === '정상') ok++
    else if (s === '위험') warn++
    else if (s === '앰블') ambl++
    else ng++
  })

  const sorted = [...members].sort((a, b) =>
    STATUS_ORDER[getStatus(a, getAtt(a.id), extras)] - STATUS_ORDER[getStatus(b, getAtt(b.id), extras)]
  )

  return (
    <div>
      {/* 통계 카드 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 10, marginBottom: 24 }}>
        {[
          { label: '전체 회원', value: members.length, color: '#a78bfa', icon: '👥' },
          { label: '운영진',    value: byGrade['운영진'], color: S.accent2, icon: '⭐' },
          { label: '정회원',    value: byGrade['정회원'], color: '#60a5fa', icon: '🔵' },
          { label: '준회원',    value: byGrade['준회원'], color: '#94a3b8', icon: '⚪' },
          { label: '충족',      value: ok,   color: '#34d399', icon: '✅' },
          { label: '위험',      value: warn, color: '#fbbf24', icon: '⚠️' },
          { label: '미충족',    value: ng,   color: '#f87171', icon: '❌' },
          { label: '앰블',      value: ambl, color: '#a78bfa', icon: '🏥' },
        ].map(s => (
          <div key={s.label} style={{ background: S.card, borderRadius: 12, padding: '14px 16px', border: `1px solid ${S.border}` }}>
            <div style={{ fontSize: 18, marginBottom: 4 }}>{s.icon}</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.value}</div>
            <div style={{ fontSize: 11, color: S.muted, marginTop: 3 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* 현황 리스트 */}
      <div style={{ background: S.card, borderRadius: 12, border: `1px solid ${S.border}`, overflow: 'hidden' }}>
        <div style={{ padding: '14px 18px', borderBottom: `1px solid ${S.border}`, fontWeight: 700, fontSize: 14, display: 'flex', justifyContent: 'space-between' }}>
          <span>📋 {fmtMonth(selYear, selMonth)} 출석 현황</span>
          <span style={{ fontSize: 12, color: S.muted }}>미충족·위험 우선 정렬 · 클릭하여 편집</span>
        </div>
        {sorted.map(m => {
          const att = getAtt(m.id)
          const total = att.regular + att.lightning
          const s  = getStatus(m, att, extras)
          const sc = STATUS_COLOR[s]
          const req = m.grade === '정회원' ? 3 : m.grade === '준회원' ? 2 : null
          return (
            <div
              key={m.id}
              onClick={() => onClickMember(m.id)}
              style={{ display: 'flex', alignItems: 'center', padding: '10px 18px', borderBottom: `1px solid #1f1f35`, gap: 10, cursor: 'pointer', transition: 'background 0.1s' }}
              onMouseEnter={e => e.currentTarget.style.background = '#1e1e38'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: sc, flexShrink: 0 }} />
              <div style={{ flex: 1, fontSize: 14, fontWeight: 600 }}>
                {m.name}
                {m.birth && <span style={{ fontSize: 11, color: '#555', marginLeft: 4 }}>'{m.birth}</span>}
              </div>
              <div style={{ fontSize: 12, color: S.muted, width: 44 }}>{m.grade}</div>
              <div style={{ fontSize: 12, minWidth: 120, textAlign: 'right' }}>
                {m.grade === '운영진'
                  ? <span style={{ color: '#60a5fa' }}>자유 참여</span>
                  : s === '앰블'
                  ? <span style={{ color: '#a78bfa' }}>🏥 앰블 중</span>
                  : <span>
                      <span style={{ color: '#7dd3fc' }}>정규 {att.regular}</span>
                      {' · '}
                      <span style={{ color: '#86efac' }}>번개 {att.lightning}</span>
                      {' / '}
                      <span style={{ color: sc, fontWeight: 700 }}>{total}/{req}</span>
                    </span>
                }
              </div>
              <span style={{ fontSize: 11, fontWeight: 700, color: sc, minWidth: 40, textAlign: 'right' }}>{s}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
