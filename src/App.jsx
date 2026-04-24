import React, { useState } from 'react'
import Header from './components/Header.jsx'
import NavBar from './components/NavBar.jsx'
import SimulatorPage from './pages/SimulatorPage.jsx'
import RetirementPage from './pages/RetirementPage.jsx'
import HealthPage from './pages/HealthPage.jsx'
import GoalPlanPage from './pages/GoalPlanPage.jsx'
import CareerPage from './pages/CareerPage.jsx'
import PlaceholderPage from './pages/PlaceholderPage.jsx'

const PAGES = [
  { id: 'simulator', label: '인생 설계 시뮬레이터' },
  { id: 'goalplan',  label: '중장기 재무목표 플래너' },
  { id: 'health',    label: '내 자산 건강 진단' },
  { id: 'retirement',label: '은퇴 후 집중 관리' },
  { id: 'career',    label: '커리어 & 인적자본' },
  { id: 'tax',       label: '세금 & 상속 설계' },
  { id: 'risk',      label: '스마트 리스크 알림' },
]

export default function App() {
  const [activePage, setActivePage] = useState('simulator')
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header />
      <NavBar pages={PAGES} activePage={activePage} onSelect={setActivePage} />
      <main style={{ flex: 1, maxWidth: 1120, width: '100%', margin: '0 auto', padding: '32px 24px' }}>
        {activePage === 'simulator'  && <SimulatorPage />}
        {activePage === 'goalplan'   && <GoalPlanPage />}
        {activePage === 'health'     && <HealthPage />}
        {activePage === 'retirement' && <RetirementPage />}
        {activePage === 'career'     && <CareerPage />}
        {activePage === 'tax'  && <PlaceholderPage icon="📜" title="세금 & 상속 설계" desc="세무 최적화와 자산 승계 전략을 AI가 설계합니다." />}
        {activePage === 'risk' && <PlaceholderPage icon="🔔" title="스마트 리스크 알림" desc="AI가 위험 신호를 먼저 감지하고 실시간으로 알려드립니다." />}
      </main>
    </div>
  )
}
