import { S } from '../utils'

export function Btn({ children, onClick, style = {}, variant = 'primary', small }) {
  const base = {
    border: 'none',
    cursor: 'pointer',
    fontWeight: 700,
    borderRadius: small ? 8 : 10,
    padding: small ? '4px 10px' : '8px 18px',
    fontSize: small ? 12 : 14,
    background:
      variant === 'primary' ? `linear-gradient(135deg,${S.accent},${S.accent2})`
      : variant === 'ghost' ? 'transparent'
      : S.card,
    color: variant === 'ghost' ? S.muted : '#fff',
    ...(variant === 'danger' ? { background: 'transparent', color: '#f87171', border: '1px solid #3a1a1a' } : {}),
    ...(variant === 'secondary' ? { background: S.card2, color: S.text } : {}),
  }
  return <button onClick={onClick} style={{ ...base, ...style }}>{children}</button>
}

export function Counter({ value, onChange, color = '#e8e8f0' }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <button
        onClick={() => onChange(Math.max(0, value - 1))}
        style={{ width: 28, height: 28, borderRadius: 6, border: `1px solid ${S.border}`, background: S.input, color: S.text, cursor: 'pointer', fontWeight: 700, fontSize: 18, lineHeight: 1 }}
      >−</button>
      <span style={{ fontSize: 20, fontWeight: 800, color, minWidth: 28, textAlign: 'center' }}>{value}</span>
      <button
        onClick={() => onChange(value + 1)}
        style={{ width: 28, height: 28, borderRadius: 6, border: `1px solid ${S.border}`, background: S.input, color: S.text, cursor: 'pointer', fontWeight: 700, fontSize: 18, lineHeight: 1 }}
      >＋</button>
    </div>
  )
}

export function Input({ value, onChange, placeholder, type = 'text', style = {} }) {
  return (
    <input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      style={{ background: S.input, border: `1px solid ${S.border}`, color: S.text, borderRadius: 8, padding: '8px 12px', fontSize: 14, width: '100%', boxSizing: 'border-box', ...style }}
    />
  )
}

export function Select({ value, onChange, options, style = {} }) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      style={{ background: S.input, border: `1px solid ${S.border}`, color: S.text, borderRadius: 8, padding: '8px 12px', fontSize: 14, ...style }}
    >
      {options.map(o => (
        <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>
      ))}
    </select>
  )
}

export function Section({ title, children }) {
  return (
    <div>
      <div style={{ fontSize: 11, fontWeight: 700, color: S.muted, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>{title}</div>
      <div style={{ background: S.input, borderRadius: 10, padding: 14, border: `1px solid ${S.border}` }}>
        {children}
      </div>
    </div>
  )
}

export function Label({ children, mt }) {
  return <div style={{ fontSize: 12, color: S.muted, marginBottom: 4, marginTop: mt ? 12 : 0 }}>{children}</div>
}

export function Badge({ children, color, bg }) {
  return (
    <span style={{ fontSize: 10, background: bg || color + '22', color, borderRadius: 4, padding: '2px 7px', fontWeight: 600 }}>
      {children}
    </span>
  )
}

export function StatusBadge({ status, color }) {
  return (
    <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, background: color + '22', color }}>
      {status}
    </span>
  )
}
