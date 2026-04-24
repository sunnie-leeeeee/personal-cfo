import React from 'react'

export default function PlaceholderPage({ icon, title, desc }) {
  return (
    <div className="fade-up" style={{ textAlign: 'center', padding: '80px 20px' }}>
      <div style={{
        width: 72, height: 72,
        background: '#f0faf5',
        borderRadius: '50%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        margin: '0 auto 20px',
        fontSize: 30,
      }}>
        {icon}
      </div>
      <h2 style={{ fontSize: 22, fontWeight: 700, color: '#00462A', marginBottom: 8 }}>{title}</h2>
      <p style={{ fontSize: 14, color: '#6b7280', marginBottom: 6 }}>{desc}</p>
      <p style={{ fontSize: 13, color: '#9ca3af' }}>곧 만나보실 수 있습니다.</p>
    </div>
  )
}
