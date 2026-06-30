import { useState, useMemo } from 'react'
import { S, monthKey, getStatus, STATUS_COLOR } from '../utils'
import { Counter, StatusBadge } from './UI'

export default function AttendView({ members, attendance, extras, selYear, selMonth, onAttChange, onClickMember }) {
  const [search,      setSearch]      = useState('')
  const [filterGrade, setFilterGrade] = useState('전체')
  const [filterStatus,setFilterStatus]= useState('전체')

  const mk = monthKey(selYear, selMonth)
  function getAtt(id) { return attendance[`${id}-${mk}`] || { regular: 0, lightning: 0 } }

  const filtered = useMemo(() => members.filter(m => {
    if (filterGrade !== '전체' && m.grade !== filterGrade) return false
    if (filterStatus !== '전체') {
      const s = getStatus(m, getAtt(m.id), extras)
      if (s !== filterStatus) return false
    }
    if (search && !m.name.includes(search)) return false
    return true
  }), [members, attendance, extras, mk, filterGrade, filterStatus, search])

  return (
    <div>
      {/* 필터 바 */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          placeholder="이름 검색..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ background: S.card, border: `1px solid ${S.border}`, color: S.text, borderRadius: 8, padding: '7px 12px', fontSize: 14, width: 150 }}
        />
        <div style={{ display: 'flex', gap: 4 }}>
          {['전체', '운영진', '정회원', '준회원'].map(g => (
            <button key={g} onClick={() => setFilterGrade(g)}
              style={{ padding: '6px 12px', borderRadius: 20, border: 'none', cursor: 'pointer', fontSize: 13,
                background: filterGrade === g ? S.accent : '#1e1e30',
                color: filterGrade === g ? '#fff' : S.muted }}>
              {g}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          {['전체', '충족', '위험', '미충족', '앰블'].map(g => (
            <button key={g} onClick={() => setFilterStatus(g)}
              style={{ padding: '5px 10px', borderRadius: 20, border: `1px solid ${S.border}`, cursor: 'pointer', fontSize: 13,
                background: filterStatus === g ? '#1e3a5a' : 'transparent',
                color: filterStatus === g ? '#60a5fa' : S.muted }}>
              {g}
            </button>
          ))}
        </div>
        <span style={{ marginLeft: 'auto', fontSize: 13, color: S.muted }}>{filtered.length}명</span>
      </div>

      {/* 카드 목록 */}
      <div style={{ display: 'grid', gap: 8 }}>
        {filtered.map(m => {
          const att   = getAtt(m.id)
          const total = att.regular + att.lightning
          const s     = getStatus(m, att, extras)
          const sc    = STATUS_COLOR[s]
          const req   = m.grade === '정회원' ? 3 : m.grade === '준회원' ? 2 : null
          const ex    = extras[m.id] || {}

          return (
            <div key={m.id}
              style={{ background: S.card, borderRadius: 10, padding: '12px 14px', border: `1px solid ${S.border}`, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>

              {/* 이름 영역 */}
              <div style={{ flex: 1, minWidth: 110, cursor: 'pointer' }} onClick={() => onClickMember(m.id)}>
                <div style={{ fontWeight: 700, fontSize: 15 }}>
                  {m.name}
                  {m.birth && <span style={{ fontSize: 11, color: '#555', marginLeft: 4 }}>'{m.birth}</span>}
                  {m.role  && <span style={{ fontSize: 11, color: S.accent2, marginLeft: 6 }}>👑</span>}
                </div>
                <div style={{ fontSize: 12, color: '#555', marginTop: 1 }}>{m.grade}</div>
                <div style={{ display: 'flex', gap: 4, marginTop: 4, flexWrap: 'wrap' }}>
                  {ex.noshow > 0 && <span style={{ fontSize: 10, background: '#3a1a1a', color: '#f87171', borderRadius: 4, padding: '1px 6px' }}>노쇼 {ex.noshow}</span>}
                  {ex.late   > 0 && <span style={{ fontSize: 10, background: '#2a2a1a', color: '#fbbf24', borderRadius: 4, padding: '1px 6px' }}>지각 {ex.late}</span>}
                  {s === '앰블'  && <span style={{ fontSize: 10, background: '#1a1a3a', color: '#a78bfa', borderRadius: 4, padding: '1px 6px' }}>🏥 앰블</span>}
                </div>
              </div>

              {/* 카운터 */}
              {m.grade !== '운영진' && s !== '앰블' && (
                <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 10, color: '#7dd3fc', marginBottom: 4, fontWeight: 600 }}>정규런</div>
                    <Counter
                      value={att.regular}
                      onChange={v => onAttChange(m.id, mk, { ...att, regular: v })}
                      color="#7dd3fc"
                    />
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 10, color: '#86efac', marginBottom: 4, fontWeight: 600 }}>번개런</div>
                    <Counter
                      value={att.lightning}
                      onChange={v => onAttChange(m.id, mk, { ...att, lightning: v })}
                      color="#86efac"
                    />
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 10, color: S.muted, marginBottom: 4 }}>합계</div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: sc }}>{total}<span style={{ fontSize: 11, color: '#555' }}>/{req}</span></div>
                  </div>
                </div>
              )}
              {m.grade === '운영진' && <span style={{ fontSize: 13, color: '#60a5fa' }}>출석 기준 없음</span>}
              {s === '앰블'         && <span style={{ fontSize: 13, color: '#a78bfa' }}>🏥 앰블 유예 중</span>}

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
                <StatusBadge status={s} color={sc} />
                <button onClick={() => onClickMember(m.id)}
                  style={{ fontSize: 11, padding: '3px 9px', borderRadius: 8, border: `1px solid ${S.border}`, background: 'transparent', color: S.muted, cursor: 'pointer' }}>
                  상세 편집
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
