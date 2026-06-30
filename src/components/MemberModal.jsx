import { useState } from 'react'
import { S, monthKey, fmtMonth, todayStr, addWeeks, isAmblActive } from '../utils'
import { Btn, Counter, Input, Select, Section, Label } from './UI'

const now = new Date()
const CUR_YEAR  = now.getFullYear()
const CUR_MONTH = now.getMonth() + 1

export default function MemberModal({ member, attData, extras, onClose, onSaveAtt, onSaveExtras, onSaveMember }) {
  const mk  = monthKey(CUR_YEAR, CUR_MONTH)
  const att = attData[`${member.id}-${mk}`] || { regular: 0, lightning: 0 }
  const ex  = extras[member.id] || {}

  const [localAtt, setLocalAtt] = useState({ ...att })
  const [name,  setName]  = useState(member.name)
  const [birth, setBirth] = useState(member.birth || '')
  const [grade, setGrade] = useState(member.grade)
  const [role,  setRole]  = useState(member.role || '')

  const [noshow, setNoshow] = useState(ex.noshow ?? 0)
  const [late,   setLate]   = useState(ex.late   ?? 0)
  const [warn,   setWarn]   = useState(ex.warn   ?? 0)
  const [memo,   setMemo]   = useState(ex.memo   ?? '')

  const [amblActive, setAmblActive] = useState(ex.ambl?.active   ?? false)
  const [amblStart,  setAmblStart]  = useState(ex.ambl?.startDate ?? todayStr())
  const [amblEnd,    setAmblEnd]    = useState(ex.ambl?.endDate   ?? addWeeks(todayStr(), 2))
  const [amblReason, setAmblReason] = useState(ex.ambl?.reason   ?? '')

  const isAmbl = amblActive && new Date() <= new Date(amblEnd)

  // 징계 알림 계산
  const sanctions = []
  if (noshow >= 2) sanctions.push({ label: '⚠️ 노쇼 2회 → 강퇴 대상', color: '#f87171' })
  else if (noshow === 1) sanctions.push({ label: '노쇼 1회 → 강등 대상', color: '#fbbf24' })
  if (late >= 3) sanctions.push({ label: '지각 3회 → 강등 대상', color: '#fbbf24' })
  else if (late >= 2) sanctions.push({ label: '지각 2회 → 경고', color: '#fb923c' })
  if (warn >= 1) sanctions.push({ label: `경고 ${warn}회 누적`, color: '#fb923c' })

  function save() {
    onSaveMember({ ...member, name: name.trim() || member.name, birth: birth.trim() || null, grade, role })
    onSaveAtt(member.id, mk, localAtt)
    onSaveExtras(member.id, {
      noshow, late, warn, memo,
      ambl: { active: amblActive, startDate: amblStart, endDate: amblEnd, reason: amblReason },
    })
    onClose()
  }

  return (
    <div
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, padding: 16 }}
    >
      <div style={{ background: S.card, borderRadius: 16, width: '100%', maxWidth: 500, maxHeight: '90vh', overflowY: 'auto', border: `1px solid ${S.border}`, padding: 24 }}>

        {/* 헤더 */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: `linear-gradient(135deg,${S.accent},${S.accent2})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 800, color: '#fff' }}>
              {member.name[0]}
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 18 }}>{member.name}</div>
              <div style={{ fontSize: 12, color: S.muted }}>{member.grade}{member.birth ? ` · '${member.birth}생` : ''}</div>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: S.muted, fontSize: 22, cursor: 'pointer', lineHeight: 1 }}>✕</button>
        </div>

        {/* 제재 알림 */}
        {sanctions.length > 0 && (
          <div style={{ marginBottom: 16, padding: '10px 14px', borderRadius: 10, background: '#2a1a1a', border: '1px solid #4a2a2a' }}>
            {sanctions.map((s, i) => (
              <div key={i} style={{ color: s.color, fontSize: 13, fontWeight: 700 }}>{s.label}</div>
            ))}
          </div>
        )}

        {/* 앰블 상태 배너 */}
        {isAmbl && (
          <div style={{ marginBottom: 16, padding: '10px 14px', borderRadius: 10, background: '#1a2a1a', border: '1px solid #2a4a2a', display: 'flex', gap: 10, alignItems: 'center' }}>
            <span style={{ fontSize: 20 }}>🏥</span>
            <div>
              <div style={{ color: '#86efac', fontWeight: 700, fontSize: 13 }}>앰블 중 · 출석 유예</div>
              <div style={{ color: S.muted, fontSize: 12 }}>{amblStart} ~ {amblEnd}{amblReason ? ` · ${amblReason}` : ''}</div>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* ① 기본 정보 */}
          <Section title="기본 정보">
            <Label>이름</Label>
            <Input value={name} onChange={setName} placeholder="이름" />
            <Label mt>출생연도 끝 2자리</Label>
            <Input value={birth} onChange={setBirth} placeholder="예: 95" />
            <Label mt>등급</Label>
            <Select value={grade} onChange={setGrade} options={['운영진', '정회원', '준회원']} />
            <Label mt>역할 (선택)</Label>
            <Input value={role} onChange={setRole} placeholder="예: 크루장, 부크루장" />
          </Section>

          {/* ② 이번 달 출석 */}
          {grade !== '운영진' && (
            <Section title={`${fmtMonth(CUR_YEAR, CUR_MONTH)} 출석`}>
              <div style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontSize: 11, color: '#7dd3fc', marginBottom: 6, fontWeight: 600 }}>정규런</div>
                  <Counter value={localAtt.regular} onChange={v => setLocalAtt(p => ({ ...p, regular: v }))} color="#7dd3fc" />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#86efac', marginBottom: 6, fontWeight: 600 }}>번개런 / 마라톤</div>
                  <Counter value={localAtt.lightning} onChange={v => setLocalAtt(p => ({ ...p, lightning: v }))} color="#86efac" />
                </div>
                <div>
                  <div style={{ fontSize: 11, color: S.muted, marginBottom: 6 }}>합계</div>
                  <div style={{ fontSize: 26, fontWeight: 800 }}>{localAtt.regular + localAtt.lightning}</div>
                </div>
              </div>
              <div style={{ marginTop: 10, fontSize: 12, color: S.muted }}>
                {grade === '정회원' ? '기준: 총 3회 이상 + 정규런 1회 이상' : '기준: 총 2회 이상 + 정규런 1회 이상'}
              </div>
            </Section>
          )}

          {/* ③ 앰블 */}
          <Section title="🏥 앰블 (부상 · 건강 사유)">
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginBottom: amblActive ? 12 : 0 }}>
              <input
                type="checkbox"
                checked={amblActive}
                onChange={e => setAmblActive(e.target.checked)}
                style={{ width: 16, height: 16, accentColor: S.accent }}
              />
              <span style={{ fontWeight: 600, fontSize: 14 }}>앰블 적용</span>
              {isAmbl && <span style={{ fontSize: 12, color: '#86efac', fontWeight: 700 }}>🟢 진행 중</span>}
              {amblActive && !isAmbl && <span style={{ fontSize: 12, color: S.muted }}>종료됨</span>}
            </label>

            {amblActive && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', gap: 8 }}>
                  <div style={{ flex: 1 }}>
                    <Label>시작일</Label>
                    <input type="date" value={amblStart} onChange={e => setAmblStart(e.target.value)}
                      style={{ background: S.input, border: `1px solid ${S.border}`, color: S.text, borderRadius: 8, padding: '7px 10px', fontSize: 14, width: '100%', boxSizing: 'border-box' }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <Label>종료일</Label>
                    <input type="date" value={amblEnd} onChange={e => setAmblEnd(e.target.value)}
                      style={{ background: S.input, border: `1px solid ${S.border}`, color: S.text, borderRadius: 8, padding: '7px 10px', fontSize: 14, width: '100%', boxSizing: 'border-box' }} />
                  </div>
                </div>
                {/* 빠른 기간 설정 */}
                <div style={{ display: 'flex', gap: 6 }}>
                  {[2, 4, 6, 8].map(w => (
                    <button key={w} onClick={() => setAmblEnd(addWeeks(amblStart, w))}
                      style={{ flex: 1, padding: '5px 0', borderRadius: 8, border: `1px solid ${S.border}`, background: S.card, color: S.muted, cursor: 'pointer', fontSize: 12 }}>
                      {w}주
                    </button>
                  ))}
                </div>
                <Input value={amblReason} onChange={setAmblReason} placeholder="사유 (예: 무릎 부상, 발목 인대)" />
                <div style={{ fontSize: 11, color: S.muted }}>최소 2주 ~ 최대 2개월 · 앰블 기간 중 러닝 참여 금지 (제10조)</div>
              </div>
            )}
          </Section>

          {/* ④ 이달 징계 */}
          <Section title="⚠️ 이달 징계 현황">
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: 11, color: '#f87171', marginBottom: 6, fontWeight: 600 }}>노쇼</div>
                <Counter value={noshow} onChange={setNoshow} color="#f87171" />
                <div style={{ fontSize: 10, color: S.muted, marginTop: 4 }}>1회→강등 / 2회→강퇴</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#fbbf24', marginBottom: 6, fontWeight: 600 }}>지각</div>
                <Counter value={late} onChange={setLate} color="#fbbf24" />
                <div style={{ fontSize: 10, color: S.muted, marginTop: 4 }}>2회→경고 / 3회→강등</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#fb923c', marginBottom: 6, fontWeight: 600 }}>경고</div>
                <Counter value={warn} onChange={setWarn} color="#fb923c" />
                <div style={{ fontSize: 10, color: S.muted, marginTop: 4 }}>누적 관리</div>
              </div>
            </div>
          </Section>

          {/* ⑤ 메모 */}
          <Section title="📝 운영진 메모">
            <textarea
              value={memo}
              onChange={e => setMemo(e.target.value)}
              placeholder="특이사항, 이의제기 내용, 승급 대기 등 자유롭게 기록"
              style={{ background: 'transparent', border: 'none', color: S.text, fontSize: 14, width: '100%', minHeight: 80, resize: 'vertical', outline: 'none', fontFamily: 'inherit' }}
            />
          </Section>

        </div>

        <div style={{ display: 'flex', gap: 8, marginTop: 24 }}>
          <Btn variant="ghost" onClick={onClose} style={{ flex: 1 }}>취소</Btn>
          <Btn onClick={save} style={{ flex: 2 }}>저장</Btn>
        </div>
      </div>
    </div>
  )
}
