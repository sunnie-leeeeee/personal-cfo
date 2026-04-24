import React from 'react'

export function Card({ children, style, green }) {
  return (
    <div style={{
      background: green ? '#f0faf5' : '#ffffff',
      border: `1px solid ${green ? '#a7d8bc' : '#e5e7eb'}`,
      borderRadius: 14,
      padding: '20px 22px',
      boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
      ...style,
    }}>
      {children}
    </div>
  )
}

export function MetricCard({ label, value, unit, color }) {
  return (
    <div style={{
      background: '#f9fafb',
      borderRadius: 12,
      padding: '16px 18px',
      border: '1px solid #e5e7eb',
    }}>
      <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 5, letterSpacing: '0.02em' }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 700, color: color || '#00462A', letterSpacing: '-0.02em' }}>
        {value}<span style={{ fontSize: 13, fontWeight: 400, color: '#374151', marginLeft: 3 }}>{unit}</span>
      </div>
    </div>
  )
}

export function SubTabs({ tabs, active, onChange }) {
  return (
    <div style={{
      display: 'flex',
      gap: 4,
      background: '#f0faf5',
      padding: 5,
      borderRadius: 12,
      width: 'fit-content',
      marginBottom: 24,
    }}>
      {tabs.map(t => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          style={{
            padding: '8px 22px',
            fontSize: 13,
            fontWeight: active === t.id ? 600 : 400,
            borderRadius: 8,
            border: 'none',
            background: active === t.id ? '#00462A' : 'transparent',
            color: active === t.id ? '#fff' : '#374151',
            cursor: 'pointer',
            fontFamily: 'var(--font-sans)',
            transition: 'all 0.15s',
            whiteSpace: 'nowrap',
          }}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}

export function SliderRow({ label, id, min, max, value, step, onChange, format }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14, flexWrap: 'wrap' }}>
      <label style={{ fontSize: 13, color: '#4b5563', minWidth: 150 }}>{label}</label>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        step={step}
        onChange={e => onChange(+e.target.value)}
        style={{ flex: 1, minWidth: 120 }}
      />
      <span style={{ fontSize: 13, fontWeight: 600, color: '#00462A', minWidth: 90, textAlign: 'right' }}>
        {format ? format(value) : value}
      </span>
    </div>
  )
}

// 숫자 직접 입력 행 컴포넌트
export function NumberRow({ label, value, onChange, unit, placeholder, hint }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14, flexWrap: 'wrap' }}>
      <label style={{ fontSize: 13, color: '#4b5563', minWidth: 160, lineHeight: 1.4 }}>
        {label}
        {hint && <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>{hint}</div>}
      </label>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 1 }}>
        <input
          type="number"
          value={value}
          onChange={e => onChange(e.target.value === '' ? '' : +e.target.value)}
          placeholder={placeholder || '0'}
          style={{
            width: '100%',
            maxWidth: 180,
            padding: '8px 12px',
            fontSize: 14,
            fontWeight: 500,
            border: '1.5px solid #d1d5db',
            borderRadius: 8,
            outline: 'none',
            fontFamily: 'var(--font-sans)',
            color: '#111827',
            background: '#fff',
            transition: 'border-color 0.15s',
          }}
          onFocus={e => e.target.style.borderColor = '#00462A'}
          onBlur={e => e.target.style.borderColor = '#d1d5db'}
        />
        {unit && <span style={{ fontSize: 13, color: '#6b7280', whiteSpace: 'nowrap' }}>{unit}</span>}
      </div>
    </div>
  )
}

export function InputBox({ children, title }) {
  return (
    <div style={{
      background: '#f9fafb',
      border: '1px solid #e5e7eb',
      borderRadius: 14,
      padding: '20px 22px',
      marginBottom: 20,
    }}>
      {title && <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 16 }}>{title}</div>}
      {children}
    </div>
  )
}

export function Badge({ status }) {
  const cfg = {
    ok:   { bg: '#dcfce7', color: '#14532d', label: '달성 가능' },
    warn: { bg: '#fef9c3', color: '#713f12', label: '주의' },
    bad:  { bg: '#fee2e2', color: '#7f1d1d', label: '불량' },
  }[status]
  return (
    <span style={{
      display: 'inline-block',
      padding: '3px 11px',
      borderRadius: 20,
      fontSize: 12,
      fontWeight: 600,
      background: cfg.bg,
      color: cfg.color,
    }}>
      {cfg.label}
    </span>
  )
}

export function SectionHeader({ title, sub }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, color: '#00462A', letterSpacing: '-0.02em', marginBottom: 4 }}>{title}</h1>
      <p style={{ fontSize: 14, color: '#6b7280' }}>{sub}</p>
    </div>
  )
}

export function fmt(n) {
  return Math.round(n).toLocaleString('ko-KR')
}
