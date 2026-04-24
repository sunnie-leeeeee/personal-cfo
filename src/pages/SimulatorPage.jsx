import React, { useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Card, MetricCard, SubTabs, NumberRow, Badge, SectionHeader, fmt } from '../components/UI.jsx'

const TABS = [
  { id: 'capital', label: '나의 미래 몸값 계산' },
  { id: 'goals',   label: '꿈의 목표 체크' },
]

const LIFE_GOALS = [
  { name: '결혼 준비',             icon: '💍', yearOffset: 3,  nominalCost: 6000  },
  { name: '첫째 자녀 교육비 (대학까지)', icon: '🎓', yearOffset: 5,  nominalCost: 15000 },
  { name: '내 집 마련',             icon: '🏡', yearOffset: 7,  nominalCost: 50000 },
  { name: '해외 여행 (연 1회 × 10년)', icon: '✈️', yearOffset: 2,  nominalCost: 5000  },
  { name: '자동차 교체',            icon: '🚗', yearOffset: 4,  nominalCost: 5000  },
  { name: '노후 의료비 준비',        icon: '🏥', yearOffset: 20, nominalCost: 10000 },
]

function n(v) { return isNaN(v) || v === '' ? 0 : Number(v) }

function calcCapitalData(age, retireAge, salary, raise, inflation) {
  const workYears = Math.max(0, n(retireAge) - n(age))
  const rows = []
  let nomTotal = 0, realTotal = 0
  for (let i = 0; i < workYears; i++) {
    const nom  = n(salary) * Math.pow(1 + n(raise) / 100, i)
    const real = nom / Math.pow(1 + n(inflation) / 100, i)
    nomTotal  += nom
    realTotal += real
    rows.push({ age: n(age) + i, 명목연봉: Math.round(nom / 100) / 100, 실질연봉: Math.round(real / 100) / 100 })
  }
  return {
    workYears,
    rows,
    nominalCapital: (Math.round(nomTotal / 1000000) / 100).toFixed(1),
    realCapital:    (Math.round(realTotal / 1000000) / 100).toFixed(1),
  }
}

function calcGoalResults(monthlySave, saveRate, goalInflation) {
  return LIFE_GOALS.map(g => {
    const months = g.yearOffset * 12
    const mr     = n(saveRate) / 100 / 12
    const saved  = mr > 0
      ? n(monthlySave) * (Math.pow(1 + mr, months) - 1) / mr
      : n(monthlySave) * months
    const realCost = g.nominalCost / Math.pow(1 + n(goalInflation) / 100, g.yearOffset)
    const pct    = Math.min(100, Math.round(saved / realCost * 100))
    const status = saved >= realCost ? 'ok' : saved >= realCost * 0.7 ? 'warn' : 'bad'
    const extraNeeded = Math.max(0, realCost - saved) // 부족자금
    const extraMonthly = mr > 0
      ? extraNeeded * mr / (Math.pow(1 + mr, months) - 1)
      : extraNeeded / months
    return { ...g, saved: Math.round(saved), realCost: Math.round(realCost), pct, status, extraMonthly: Math.round(extraMonthly) }
  })
}

const inputStyle = {
  background: '#f9fafb', border: '1px solid #e5e7eb',
  borderRadius: 14, padding: '20px 22px', marginBottom: 20,
}

function CalcButton({ onClick }) {
  return (
    <button onClick={onClick} style={{
      width: '100%', padding: '14px', marginBottom: 24,
      background: '#00462A', color: '#fff', border: 'none',
      borderRadius: 12, fontSize: 15, fontWeight: 700,
      fontFamily: 'var(--font-sans)', cursor: 'pointer',
      letterSpacing: '-0.01em', transition: 'background 0.15s',
    }}
    onMouseOver={e => e.target.style.background = '#005a35'}
    onMouseOut={e  => e.target.style.background = '#00462A'}
    >
      계산하기
    </button>
  )
}

export default function SimulatorPage() {
  const [tab, setTab] = useState('capital')

  // ── 미래 몸값 입력
  const [age,       setAge]       = useState('')
  const [retireAge, setRetireAge] = useState('')
  const [salary,    setSalary]    = useState('')
  const [raise,     setRaise]     = useState('')
  const [inflation, setInflation] = useState('')
  const [capitalResult, setCapitalResult] = useState(null)

  // ── 목표 체크 입력
  const [monthlySave,   setMonthlySave]   = useState('')
  const [saveRate,      setSaveRate]      = useState('')
  const [goalInflation, setGoalInflation] = useState('')
  const [goalResult,    setGoalResult]    = useState(null)

  function handleCalcCapital() {
    setCapitalResult(calcCapitalData(age, retireAge, salary, raise, inflation))
  }

  function handleCalcGoals() {
    setGoalResult(calcGoalResults(monthlySave, saveRate, goalInflation))
  }

  return (
    <div className="fade-up">
      <SectionHeader
        title="인생 설계 시뮬레이터"
        sub="물가상승률을 반영해, 내 미래 몸값과 생애 목표 달성 가능성을 계산합니다."
      />
      <SubTabs tabs={TABS} active={tab} onChange={t => { setTab(t); }} />

      {/* ── TAB 1: 미래 몸값 ─────────────────────────── */}
      {tab === 'capital' && (
        <div>
          <div style={inputStyle}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 16 }}>기본 정보 입력</div>
            <NumberRow label="현재 나이"        value={age}       onChange={setAge}       unit="세"  placeholder="예: 35" />
            <NumberRow label="은퇴 예상 나이"    value={retireAge} onChange={setRetireAge} unit="세"  placeholder="예: 60" />
            <NumberRow label="현재 연봉"         value={salary}    onChange={setSalary}    unit="만원" placeholder="예: 8000" />
            <NumberRow label="연봉 상승률 (연)"  value={raise}     onChange={setRaise}     unit="%"   placeholder="예: 4" />
            <NumberRow label="물가상승률 (할인율)" value={inflation} onChange={setInflation} unit="%"  placeholder="예: 2.5" />
          </div>

          <CalcButton onClick={handleCalcCapital} />

          {capitalResult && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 22 }}>
                <MetricCard label="남은 근로 기간"             value={capitalResult.workYears}     unit="년" />
                <MetricCard label="명목 총 인적 자본"          value={capitalResult.nominalCapital} unit="억원" color="#374151" />
                <MetricCard label="실질 인적 자본 (물가 할인 후)" value={capitalResult.realCapital}    unit="억원" color="#1d4ed8" />
              </div>

              <Card style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#00462A', marginBottom: 4 }}>💡 해석</div>
                <div style={{ fontSize: 13, color: '#374151', lineHeight: 1.8 }}>
                  지금부터 은퇴까지 <strong>{capitalResult.workYears}년</strong> 동안 벌어들일 총 연봉의 합은 명목 기준 <strong>{capitalResult.nominalCapital}억원</strong>,
                  물가를 반영한 실질 가치로는 <strong style={{ color: '#1d4ed8' }}>{capitalResult.realCapital}억원</strong>입니다.
                  이것이 바로 나의 <strong>인적 자본(Human Capital)</strong>, 즉 미래 몸값입니다.
                </div>
              </Card>

              <Card>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 6 }}>연도별 실질 vs 명목 연봉 추이</div>
                <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 14 }}>물가를 반영한 실질 연봉은 명목 연봉보다 완만하게 증가합니다. (단위: 억원/년)</div>
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={capitalResult.rows} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="age" tick={{ fontSize: 11 }} tickFormatter={v => `${v}세`} />
                    <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${v}억`} />
                    <Tooltip formatter={(v, nm) => [`${v.toFixed(2)}억원`, nm]} labelFormatter={l => `${l}세`} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Line type="monotone" dataKey="명목연봉" stroke="#d1d5db" strokeWidth={1.5} dot={false} />
                    <Line type="monotone" dataKey="실질연봉" stroke="#00462A" strokeWidth={2.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            </div>
          )}
        </div>
      )}

      {/* ── TAB 2: 목표 체크 ─────────────────────────── */}
      {tab === 'goals' && (
        <div>
          <div style={inputStyle}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 16 }}>현재 재무 상황 입력</div>
            <NumberRow label="월 저축액"      value={monthlySave}   onChange={setMonthlySave}   unit="만원" placeholder="예: 500" />
            <NumberRow label="저축 연 수익률"  value={saveRate}      onChange={setSaveRate}      unit="%"   placeholder="예: 4" />
            <NumberRow label="물가상승률"      value={goalInflation} onChange={setGoalInflation} unit="%"   placeholder="예: 2.5" />
          </div>

          <CalcButton onClick={handleCalcGoals} />

          {goalResult && (
            <div>
              <div style={{ display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap', fontSize: 12, color: '#6b7280' }}>
                {[['ok','달성 가능'], ['warn','주의'], ['bad','불량']].map(([s, l]) => (
                  <span key={s} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Badge status={s} /> {s === 'ok' ? '현재 저축 속도로 충분' : s === 'warn' ? '저축을 조금 늘려야 함' : '달성 어려움, 전략 변경 필요'}
                  </span>
                ))}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {goalResult.map(g => (
                  <Card key={g.name}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 }}>
                      <span style={{ fontSize: 26 }}>{g.icon}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 15, fontWeight: 600, color: '#111827', marginBottom: 3 }}>{g.name}</div>
                        <div style={{ fontSize: 12, color: '#6b7280' }}>{g.yearOffset}년 후 목표</div>
                      </div>
                      <Badge status={g.status} />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 12 }}>
                      <div style={{ background: '#f9fafb', borderRadius: 8, padding: '10px 12px' }}>
                        <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 3 }}>필요 자금 (물가 반영)</div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: '#111827' }}>{fmt(g.realCost)}만원</div>
                      </div>
                      <div style={{ background: '#f0faf5', borderRadius: 8, padding: '10px 12px' }}>
                        <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 3 }}>예상 저축액</div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: '#00462A' }}>{fmt(g.saved)}만원</div>
                      </div>
                      <div style={{ background: g.status === 'ok' ? '#f0fdf4' : '#fef2f2', borderRadius: 8, padding: '10px 12px' }}>
                        <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 3 }}>
                          {g.status === 'ok' ? '여유 자금' : '부족 자금'}
                        </div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: g.status === 'ok' ? '#16a34a' : '#dc2626' }}>
                          {g.status === 'ok'
                            ? `+${fmt(g.saved - g.realCost)}만원`
                            : `-${fmt(g.realCost - g.saved)}만원`}
                        </div>
                      </div>
                    </div>

                    {/* 진행률 바 */}
                    <div style={{ background: '#f3f4f6', borderRadius: 6, height: 8, overflow: 'hidden', marginBottom: 6 }}>
                      <div style={{
                        width: `${g.pct}%`, height: '100%', borderRadius: 6, transition: 'width 0.5s ease',
                        background: g.status === 'ok' ? '#22c55e' : g.status === 'warn' ? '#eab308' : '#ef4444',
                      }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#6b7280' }}>
                      <span>{g.pct}% 준비됨</span>
                      {g.status !== 'ok' && (
                        <span style={{ color: '#185FA5', fontWeight: 600 }}>
                          목표 달성을 위해 월 <strong>{fmt(g.extraMonthly)}만원</strong> 추가 저축 필요
                        </span>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
