import React from 'react'

export default function NavBar({ pages, activePage, onSelect }) {
  return (
    <nav style={{
      background: '#ffffff',
      borderBottom: '2.5px solid #00462A',
      display: 'flex',
      overflowX: 'auto',
      padding: '0 40px',
    }}>
      {pages.map(p => {
        const active = p.id === activePage
        return (
          <button
            key={p.id}
            onClick={() => onSelect(p.id)}
            style={{
              padding: '15px 24px',
              fontSize: 14,
              fontWeight: active ? 600 : 400,
              color: active ? '#00462A' : '#4b5563',
              background: 'none',
              border: 'none',
              borderBottom: active ? '3px solid #00462A' : '3px solid transparent',
              marginBottom: -2.5,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              fontFamily: 'var(--font-sans)',
              letterSpacing: '-0.01em',
              transition: 'color 0.15s, border-color 0.15s',
            }}
          >
            {p.label}
          </button>
        )
      })}
    </nav>
  )
}
