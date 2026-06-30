import { useState, useMemo } from 'react'
import { S, getStatus, STATUS_COLOR } from '../utils'
import { Btn, Input, Select, StatusBadge } from './UI'

export default function MembersView({ members, attendance, extras, selYear, selMonth, onClickMember, onAddMember, onRemoveMember }) {
  const [search,      setSearch]      = useState('')
  const [filterGrade, setFilterGrade] = useState('전체')
  const [addModal,    setAddModal]    = useState(false)
  const [newMember,   setNewMember]   = useState({ name: '', grade: '준회원', birth: '' })

  const mk = `${selYear}-${String(selMonth).padStart(2,'0')}`
  function getAtt(id) { return attendance[`${id}-${mk}`] || { regular: 0, lightning: 0 } }

  const filtered = useMemo(() => members.filter(m => {
    if (filterGrade !== '전체' && m.grade !== filterGrade) return false
    if (search && !m.name.includes(search)) return false
    return true
  }), [members, filterGrade, search])

  function addFn() {
    if (!newMember.name.trim()) return
    onAddMember({ ...newMember, id: Date.now(), role: '', birth: newMember.birth.trim() || null })
    setNewMember({ name: '', grade: '준회원', birth: '' })
    setAddModal(false)
  }

  return (
    <div>
      {/* 필터 바 */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        <input placeholder="이름 검색..." value={search} onChange={e => setSearch(e.target.value)}
          style={{ background: S.card, border: `1px solid ${S.border}`, color: S.text, borderRadius: 8, padding: '7px 12px', fontSize: 14, width: 150 }} />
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
        <Btn onClick={() => setAddModal(true)} style={{ marginLeft: 'auto' }}>+ 회원 추가</Btn>
      </div>

      <div style={{ marginBottom: 10, fontSize: 13, color: S.muted }}>총 {filtered.length}명</div>

      {/* 목록 */}
      <div style={{ display: 'grid', gap: 8 }}>
        {filtered.map(m => {
          const s  = getStatus(m, getAtt(m.id), extras)
          const sc = STATUS_COLOR[s]
          const ex = extras[m.id] || {}
          return (
            <div key={m.id} style={{ background: S.card, borderRadius: 10, padding: '12px 16px', border: `1px solid ${S.border}`, display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 800, color: '#fff',
                background: m.grade === '운영진' ? `linear-gradient(135deg,${S.accent2},${S.accent})` : m.grade === '정회원' ? 'linear-gradient(135deg,#3b82f6,#6366f1)' : '#2a2a3a' }}>
                {m.name[0]}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700 }}>
                  {m.name}
                  {m.birth && <span style={{ fontSize: 11, color: '#555', marginLeft: 4 }}>'{m.birth}생</span>}
                  {m.role  && <span style={{ fontSize: 11, color: S.accent2, marginLeft: 6 }}>👑 {m.role}</span>}
                </div>
                <div style={{ fontSize: 12, color: '#555', marginTop: 2, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <span>{m.grade}</span>
                  {ex.noshow > 0 && <span style={{ color: '#f87171' }}>노쇼 {ex.noshow}</span>}
                  {ex.late   > 0 && <span style={{ color: '#fbbf24' }}>지각 {ex.late}</span>}
                  {s === '앰블'  && <span style={{ color: '#a78bfa' }}>🏥 앰블</span>}
                  {ex.memo       && <span style={{ color: S.muted }}>📝</span>}
                </div>
              </div>
              <StatusBadge status={s} color={sc} />
              <Btn onClick={() => onClickMember(m.id)} variant="secondary" small>편집</Btn>
              <Btn onClick={() => onRemoveMember(m.id)} variant="danger" small>삭제</Btn>
            </div>
          )
        })}
      </div>

      {/* 추가 모달 */}
      {addModal && (
        <div onClick={e => { if (e.target === e.currentTarget) setAddModal(false) }}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div style={{ background: S.card, borderRadius: 16, padding: 28, width: 320, border: `1px solid ${S.border}` }}>
            <h3 style={{ marginBottom: 20, fontWeight: 800, fontSize: 18 }}>회원 추가</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Input value={newMember.name} onChange={v => setNewMember(p => ({ ...p, name: v }))} placeholder="이름" />
              <Input value={newMember.birth} onChange={v => setNewMember(p => ({ ...p, birth: v }))} placeholder="출생연도 끝 2자리 (예: 95)" />
              <Select value={newMember.grade} onChange={v => setNewMember(p => ({ ...p, grade: v }))} options={['준회원', '정회원', '운영진']} />
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 20 }}>
              <Btn variant="ghost" onClick={() => setAddModal(false)} style={{ flex: 1 }}>취소</Btn>
              <Btn onClick={addFn} style={{ flex: 1 }}>추가</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
