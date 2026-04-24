import React, { useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Card, SectionHeader, NumberRow, MetricCard, Badge, fmt } from '../components/UI.jsx'

function n(v) { return isNaN(v) || v === '' ? 0 : Number(v) }

const EVENT_PRESETS = [
  { id: 'wedding',   icon: '💍', name: '결혼',        defaultYears: 3,  defaultCost: 6000,  hint: '예식·혼수·신혼여행 포함' },
  { id: 'house',     icon: '🏡', name: '내 집 마련',  defaultYears: 7,  defaultCost: 50000, hint: '취득세·중개비 포함' },
  { id: 'child',     icon: '🎓', name: '자녀 교육',   defaultYears: 10, defaultCost: 15000, hint: '유아~대학 총 교육비' },
  { id: 'retire',    icon: '🏖️', name: '은퇴',        defaultYears: 25, defaultCost: 0,     hint: '월 생활비 기반 계산', isRetire: true },
  { id: 'car',       icon: '🚗', name: '자동차 구입', defaultYears: 4,  defaultCost: 5000,  hint: '취득세 포함' },
  { id: 'travel',    icon: '✈️', name: '해외여행',    defaultYears: 2,  defaultCost: 500,   hint: '연 1회 기준' },
  { id: 'medical',   icon: '🏥', name: '의료비 준비', defaultYears: 20, defaultCost: 10000, hint: '노후 의료비' },
]

const SCENARIOS = [
  { key: 'optimistic',  label: '낙관적',    returnAdj: 2,  inflAdj: -0.5, color: '#00462A' },
  { key: 'base',        label: '기본',      returnAdj: 0,  inflAdj: 0,    color: '#185FA5' },
  { key: 'pessimistic', label: '보수적',    returnAdj: -2, inflAdj: 1,    color: '#854F0B' },
  { key: 'crash',       label: '침체 반영', returnAdj: -3, inflAdj: 0.5,  color: '#dc2626' },
]

export default function GoalPlanPage() {
  const [currentAge,     setCurrentAge]     = useState('')
  const [currentSavings, setCurrentSavings] = useState('')
  const [monthlySave,    setMonthlySave]    = useState('')
  const [saveRate,       setSaveRate]       = useState('')
  const [inflation,      setInflation]      = useState('')
  const [activeScenario, setActiveScenario] = useState('base')

  const [goals, setGoals] = useState(
    EVENT_PRESETS.map(e => ({
      ...e,
      enabled: ['wedding','house','child'].includes(e.id),
      years:        e.defaultYears,
      cost:         e.defaultCost,
      monthlyRetire: 300,
      retireLife:    30,
    }))
  )
  const [result, setResult] = useState(null)

  function updateGoal(id, field, value) {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, [field]: value } : g))
  }
  function toggleGoal(id) {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, enabled: !g.enabled } : g))
  }

  function calcOne(goal, adjReturn, adjInflation) {
    const mr     = Math.max(0, adjReturn) / 100 / 12
    const months = n(goal.years) * 12
    let neededFV
    if (goal.isRetire) {
      const r = Math.max(0, adjReturn) / 100 / 12
      neededFV = r > 0
        ? n(goal.monthlyRetire) * (1 - Math.pow(1 + r, -n(goal.retireLife) * 12)) / r
        : n(goal.monthlyRetire) * n(goal.retireLife) * 12
    } else {
      neededFV = n(goal.cost) * Math.pow(1 + Math.max(0, adjInflation) / 100, n(goal.years))
    }
    const existFV   = n(currentSavings) * Math.pow(1 + Math.max(0, adjReturn) / 100, n(goal.years))
    const montFV    = mr > 0 ? n(monthlySave) * (Math.pow(1 + mr, months) - 1) / mr : n(monthlySave) * months
    const totalFV   = existFV + montFV
    const shortage  = Math.max(0, neededFV - totalFV)
    const addMonthly = shortage > 0 && mr > 0 ? shortage * mr / (Math.pow(1 + mr, months) - 1) : shortage > 0 ? shortage / months : 0
    const status    = totalFV >= neededFV ? 'ok' : totalFV >= neededFV * 0.7 ? 'warn' : 'bad'
    return { neededFV: Math.round(neededFV), totalFV: Math.round(totalFV), shortage: Math.round(shortage), addMonthly: Math.round(addMonthly), status }
  }

  function handleCalc() {
    const sc = SCENARIOS.find(s => s.key === activeScenario)
    const adjReturn    = n(saveRate)  + sc.returnAdj
    const adjInflation = n(inflation) + sc.inflAdj
    const items = goals.filter(g => g.enabled).map(g => ({
      ...g,
      calc: calcOne(g, adjReturn, adjInflation),
    }))
    const totalNeeded   = items.reduce((s, g) => s + g.calc.neededFV,  0)
    const totalShortage = items.reduce((s, g) => s + g.calc.shortage,   0)
    const totalAdd      = items.reduce((s, g) => s + g.calc.addMonthly, 0)
    setResult({ items, totalNeeded, totalShortage, totalAdd, adjReturn, adjInflation })
  }

  const box = { background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 14, padding: '20px 22px', marginBottom: 20 }

  return (
    <div className="fade-up">
      <SectionHeader title="중장기 재무목표 플래너" sub="생애 이벤트별 필요 자금을 추정하고, 현재 저축으로 달성 가능한지 시나리오별로 점검합니다." />

      {/* 기본 정보 */}
      <div style={box}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 16 }}>나의 재무 기본 정보</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 32px' }}>
          <NumberRow label="현재 나이"           value={currentAge}     onChange={setCurrentAge}     unit="세"  placeholder="예: 30" />
          <NumberRow label="현재 저축 총액"       value={currentSavings} onChange={setCurrentSavings} unit="만원" placeholder="예: 3000" />
          <NumberRow label="월 저축액"            value={monthlySave}    onChange={setMonthlySave}    unit="만원" placeholder="예: 300" />
          <NumberRow label="저축 연 수익률 (기본)" value={saveRate}       onChange={setSaveRate}       unit="%"   placeholder="예: 4" />
          <NumberRow label="물가상승률 (기본)"     value={inflation}      onChange={setInflation}      unit="%"   placeholder="예: 2.5" />
        </div>
      </div>

      {/* 시나리오 */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 10 }}>시나리오 선택</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {SCENARIOS.map(sc => (
            <button key={sc.key} onClick={() => setActiveScenario(sc.key)} style={{
              padding: '8px 18px', borderRadius: 20, fontSize: 13, fontWeight: activeScenario === sc.key ? 600 : 400,
              border: `2px solid ${activeScenario === sc.key ? sc.color : '#e5e7eb'}`,
              background: activeScenario === sc.key ? sc.color : '#fff',
              color: activeScenario === sc.key ? '#fff' : '#374151',
              cursor: 'pointer', fontFamily: 'var(--font-sans)', transition: 'all 0.15s',
            }}>
              {sc.label}
              {activeScenario === sc.key && (
                <span style={{ marginLeft: 6, fontSize: 11, opacity: 0.85 }}>
                  수익률 {Math.max(0, n(saveRate) + sc.returnAdj)}% / 물가 {Math.max(0, n(inflation) + sc.inflAdj)}%
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* 이벤트 설정 */}
      <div style={{ fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 10 }}>생애 이벤트 설정</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
        {goals.map(g => (
          <div key={g.id} style={{
            border: `1.5px solid ${g.enabled ? '#a7d8bc' : '#e5e7eb'}`,
            borderRadius: 14, padding: '16px 20px',
            background: g.enabled ? '#f0faf5' : '#f9fafb',
            transition: 'all 0.2s',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: g.enabled ? 14 : 0 }}>
              <span style={{ fontSize: 22 }}>{g.icon}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#111827' }}>{g.name}</div>
                <div style={{ fontSize: 11, color: '#9ca3af' }}>{g.hint}</div>
              </div>
              <button onClick={() => toggleGoal(g.id)} style={{
                padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 500,
                border: `1.5px solid ${g.enabled ? '#00462A' : '#d1d5db'}`,
                background: g.enabled ? '#00462A' : '#fff',
                color: g.enabled ? '#fff' : '#374151',
                cursor: 'pointer', fontFamily: 'var(--font-sans)',
              }}>
                {g.enabled ? '포함됨 ✓' : '+ 추가'}
              </button>
            </div>
            {g.enabled && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 24px' }}>
                <NumberRow label="목표 시점" value={g.years} onChange={v => updateGoal(g.id, 'years', v)} unit="년 후" placeholder="예: 5" />
                {g.isRetire ? (
                  <>
                    <NumberRow label="은퇴 후 월 생활비"  value={g.monthlyRetire} onChange={v => updateGoal(g.id, 'monthlyRetire', v)} unit="만원" placeholder="예: 300" />
                    <NumberRow label="은퇴 후 생존 기간"  value={g.retireLife}    onChange={v => updateGoal(g.id, 'retireLife',    v)} unit="년"   placeholder="예: 30" />
                  </>
                ) : (
                  <NumberRow label="현재 물가 기준 필요 금액" value={g.cost} onChange={v => updateGoal(g.id, 'cost', v)} unit="만원" placeholder="예: 50000" />
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* 계산 버튼 */}
      <button onClick={handleCalc} style={{
        width: '100%', padding: '14px', marginBottom: 28,
        background: '#00462A', color: '#fff', border: 'none',
        borderRadius: 12, fontSize: 15, fontWeight: 700,
        fontFamily: 'var(--font-sans)', cursor: 'pointer',
      }}
      onMouseOver={e => e.target.style.background = '#005a35'}
      onMouseOut={e  => e.target.style.background = '#00462A'}
      >
        재무목표 달성 가능성 계산하기
      </button>

      {/* 결과 */}
      {result && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginBottom: 20 }}>
            <MetricCard label="총 필요자금 (미래가치)" value={fmt(result.totalNeeded)}   unit="만원" color="#374151" />
            <MetricCard label="총 부족자금"            value={fmt(result.totalShortage)} unit="만원" color={result.totalShortage > 0 ? '#dc2626' : '#00462A'} />
            <MetricCard label="월 추가 저축 필요액"    value={fmt(result.totalAdd)}      unit="만원/월" color="#185FA5" />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
            {result.items.map(g => (
              <Card key={g.id}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                  <span style={{ fontSize: 24 }}>{g.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 15, fontWeight: 600, color: '#111827' }}>{g.name}</div>
                    <div style={{ fontSize: 12, color: '#6b7280' }}>{n(g.years)}년 후 · {n(currentAge) + n(g.years)}세</div>
                  </div>
                  <Badge status={g.calc.status} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8 }}>
                  {[
                    { label: '필요자금', value: `${fmt(g.calc.neededFV)}만원`, color: '#111827', bg: '#f9fafb' },
                    { label: '확보자금', value: `${fmt(g.calc.totalFV)}만원`,  color: '#00462A', bg: '#f0faf5' },
                    { label: '부족자금', value: g.calc.shortage > 0 ? `-${fmt(g.calc.shortage)}만원` : '충분', color: g.calc.shortage > 0 ? '#dc2626' : '#16a34a', bg: g.calc.shortage > 0 ? '#fef2f2' : '#f0fdf4' },
                    { label: '월 추가저축', value: g.calc.shortage > 0 ? `+${fmt(g.calc.addMonthly)}만원` : '불필요', color: '#185FA5', bg: '#eef4fb' },
                  ].map(cell => (
                    <div key={cell.label} style={{ background: cell.bg, borderRadius: 8, padding: '10px 12px' }}>
                      <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 3 }}>{cell.label}</div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: cell.color }}>{cell.value}</div>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>

          {/* Bar chart */}
          <Card>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 6 }}>이벤트별 자금 현황 비교</div>
            <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 14 }}>확보자금(녹색) vs 부족자금(빨간색)</div>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={result.items.map(g => ({
                name: g.name,
                확보자금: Math.min(g.calc.totalFV, g.calc.neededFV),
                부족자금: g.calc.shortage,
              }))} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={v => v >= 10000 ? `${Math.round(v/10000)}억` : `${Math.round(v/1000)}천`} />
                <Tooltip formatter={v => [`${fmt(v)}만원`]} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="확보자금" fill="#5cbf8a" radius={[4,4,0,0]} />
                <Bar dataKey="부족자금" fill="#f87171" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>
      )}
    </div>
  )
}
