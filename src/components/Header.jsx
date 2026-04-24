import React from 'react'

const s = {
  topBar: {
    background: '#00462A',
    padding: '6px 40px',
    display: 'flex',
    justifyContent: 'flex-end',
    gap: 24,
  },
  topLink: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 12,
    textDecoration: 'none',
    letterSpacing: '0.02em',
    cursor: 'pointer',
  },
  main: {
    background: '#ffffff',
    borderBottom: '1px solid #e5e7eb',
    padding: '16px 40px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logoArea: { display: 'flex', alignItems: 'center', gap: 14 },
  badge: {
    width: 46,
    height: 46,
    background: '#00462A',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#fff',
    fontSize: 11,
    fontWeight: 700,
    lineHeight: 1.3,
    letterSpacing: '0.05em',
    textAlign: 'center',
    fontFamily: 'var(--font-serif)',
  },
  logoTitle: { fontSize: 17, fontWeight: 700, color: '#00462A', letterSpacing: '-0.01em' },
  logoSub: { fontSize: 11, color: '#6b7280', marginTop: 1 },
  actions: { display: 'flex', alignItems: 'center', gap: 12 },
  btnOutline: {
    fontSize: 13,
    color: '#374151',
    border: '1px solid #d1d5db',
    padding: '7px 18px',
    borderRadius: 8,
    background: 'transparent',
    cursor: 'pointer',
    fontFamily: 'var(--font-sans)',
    transition: 'background 0.15s, border-color 0.15s',
  },
  btnPrimary: {
    fontSize: 13,
    color: '#fff',
    border: 'none',
    padding: '7px 18px',
    borderRadius: 8,
    background: '#00462A',
    cursor: 'pointer',
    fontFamily: 'var(--font-sans)',
    fontWeight: 500,
  },
}

export default function Header() {
  return (
    <>
      <div style={s.topBar}>
        {['고객센터', 'PB 상담 예약', '포털', 'ENGLISH'].map(t => (
          <span key={t} style={s.topLink}>{t}</span>
        ))}
      </div>
      <div style={s.main}>
        <div style={s.logoArea}>
          <div style={s.badge}>CFO<br/>AI</div>
          <div>
            <div style={s.logoTitle}>차세대 개인 CFO 플랫폼</div>
            <div style={s.logoSub}>HNWI 전문 자산 관리 서비스</div>
          </div>
        </div>
        <div style={s.actions}>
          <button style={s.btnOutline}>로그인</button>
          <button style={s.btnPrimary}>PB 상담 예약</button>
        </div>
      </div>
    </>
  )
}
