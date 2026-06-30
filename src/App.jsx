import { useState } from 'react'
import { MEMBERS_INIT } from './data/members'
import { useLocalStorage } from './hooks/useLocalStorage'
import { S, fmtMonth, monthKey } from './utils'
import Dashboard   from './components/Dashboard'
import AttendView  from './components/AttendView'
import MembersView from './components/MembersView'
import MemberModal from './components/MemberModal'

const now = new Date()
const CUR_YEAR  = now.getFullYear()
const CUR_MONTH = now.getMonth() + 1

// 월 목록 (최근 12개월)
const MONTHS = (() => {
  const list = []
  for (let y = CUR_YEAR; y >= CUR_YEAR - 1; y--) {
    for (let mo = 12; mo >= 1; mo--) {
      if (y === CUR_YEAR && mo > CUR_MONTH) continue
      list.push({ y, mo })
      if (list.length >= 12) return list
    }
  }
  return list
})()

export default function App() {
  // ── 영구 저장 상태 ─────────────────────────────────────────
  const [members,    setMembers]    = useLocalStorage('mnnr_members',    MEMBERS_INIT)
  const [attendance, setAttendance] = useLocalStorage('mnnr_attendance', {})
  const [extras,     setExtras]     = useLocalStorage('mnnr_extras',     {})

  // ── UI 상태 ────────────────────────────────────────────────
  const [selYear,  setSelYear]  = useState(CUR_YEAR)
  const [selMonth, setSelMonth] = useState(CUR_MONTH)
  const [view,     setView]     = useState('dashboard')
  const [detailId, setDetailId] = useState(null)

  // ── 핸들러 ─────────────────────────────────────────────────
  function handleAttChange(memberId, mk, newAtt) {
    setAttendance(prev => ({ ...prev, [`${memberId}-${mk}`]: newAtt }))
  }

  function handleSaveAtt(memberId, mk, att) {
    setAttendance(prev => ({ ...prev, [`${memberId}-${mk}`]: att }))
  }

  function handleSaveExtras(memberId, data) {
    setExtras(prev => ({ ...prev, [memberId]: data }))
  }

  function handleSaveMember(updated) {
    setMembers(prev => prev.map(m => m.id === updated.id ? updated : m))
  }

  function handleAddMember(m) {
    setMembers(prev => [...prev, m])
  }

  function handleRemoveMember(id) {
    if (!window.confirm('정말 삭제하시겠습니까?')) return
    setMembers(prev => prev.filter(m => m.id !== id))
  }

  function handleReset() {
    if (!window.confirm('⚠️ 모든 데이터를 초기화하시겠습니까?\n(회원 목록, 출석, 앰블 등 전부 삭제됩니다)')) return
    localStorage.removeItem('mnnr_members')
    localStorage.removeItem('mnnr_attendance')
    localStorage.removeItem('mnnr_extras')
    window.location.reload()
  }

  const detailMember = members.find(m => m.id === detailId)

  return (
    <div style={{ fontFamily: "'Pretendard', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif", minHeight: '100vh', background: S.bg, color: S.text }}>

      {/* ── 헤더 ── */}
      <header style={{ background: 'linear-gradient(135deg,#1a1a2e,#16213e)', borderBottom: `1px solid ${S.border}`, padding: '0 20px', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ maxWidth: 960, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 56 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: `linear-gradient(135deg,${S.accent},${S.accent2})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>🏃</div>
            <span style={{ fontWeight: 800, fontSize: 18, letterSpacing: '-0.5px' }}>MNNR</span>
            <span style={{ color: '#555', fontSize: 13 }}>망나니런</span>
          </div>
          <nav style={{ display: 'flex', gap: 4 }}>
            {[['dashboard', '대시보드'], ['attend', '출석체크'], ['members', '회원관리']].map(([k, l]) => (
              <button key={k} onClick={() => setView(k)}
                style={{ padding: '6px 14px', borderRadius: 20, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600,
                  background: view === k ? `linear-gradient(135deg,${S.accent},${S.accent2})` : 'transparent',
                  color: view === k ? '#fff' : '#888' }}>
                {l}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* ── 본문 ── */}
      <main style={{ maxWidth: 960, margin: '0 auto', padding: '24px 16px' }}>

        {/* 월 선택 + 초기화 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
          <span style={{ fontSize: 13, color: S.muted }}>기준 월</span>
          <select value={`${selYear}-${selMonth}`}
            onChange={e => { const [y, m] = e.target.value.split('-'); setSelYear(+y); setSelMonth(+m) }}
            style={{ background: S.card, border: `1px solid ${S.border}`, color: S.text, borderRadius: 8, padding: '6px 12px', fontSize: 14 }}>
            {MONTHS.map(({ y, mo }) => (
              <option key={`${y}-${mo}`} value={`${y}-${mo}`}>{fmtMonth(y, mo)}</option>
            ))}
          </select>
          <button onClick={handleReset}
            style={{ marginLeft: 'auto', fontSize: 12, padding: '5px 12px', borderRadius: 8, border: `1px solid #3a1a1a`, background: 'transparent', color: '#f87171', cursor: 'pointer' }}>
            데이터 초기화
          </button>
        </div>

        {/* 뷰 렌더 */}
        {view === 'dashboard' && (
          <Dashboard
            members={members}
            attendance={attendance}
            extras={extras}
            selYear={selYear}
            selMonth={selMonth}
            onClickMember={setDetailId}
          />
        )}
        {view === 'attend' && (
          <AttendView
            members={members}
            attendance={attendance}
            extras={extras}
            selYear={selYear}
            selMonth={selMonth}
            onAttChange={handleAttChange}
            onClickMember={setDetailId}
          />
        )}
        {view === 'members' && (
          <MembersView
            members={members}
            attendance={attendance}
            extras={extras}
            selYear={selYear}
            selMonth={selMonth}
            onClickMember={setDetailId}
            onAddMember={handleAddMember}
            onRemoveMember={handleRemoveMember}
          />
        )}
      </main>

      {/* 개인 상세 모달 */}
      {detailMember && (
        <MemberModal
          member={detailMember}
          attData={attendance}
          extras={extras}
          onClose={() => setDetailId(null)}
          onSaveAtt={handleSaveAtt}
          onSaveExtras={handleSaveExtras}
          onSaveMember={handleSaveMember}
        />
      )}
    </div>
  )
}
