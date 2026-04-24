import React, { useState } from 'react'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts'
import { Card, SectionHeader, SubTabs, NumberRow, MetricCard, fmt } from '../components/UI.jsx'

const TABS = [
  { id: 'diagnosis', label: '재무 건강 진단' },
  { id: 'simulator', label: '경제자유 시뮬레이터' },
]

function n(v) { return isNaN(v) || v === '' ? 0 : Number(v) }

const RATIO_INFO = [
  { key: 'liquidity',  name: '유동성 비율',    formula: '유동자산 ÷ 월 지출',          target: '3~6개월', targetMin: 3,    targetMax: 6,    unit: '개월', lowerIsBetter: false, color: '#00462A' },
  { key: 'current',   name: '당좌 비율',       formula: '유동자산 ÷ 유동부채',          target: '≥ 1~2',   targetMin: 1,    targetMax: 2,    unit: '배',   lowerIsBetter: false, color: '#2d9a60' },
  { key: 'solvency',  name: '부채상환능력',     formula: '총 자산 ÷ 총 부채',           target: '> 1',     targetMin: 1,    targetMax: 999,  unit: '배',   lowerIsBetter: false, color: '#185FA5' },
  { key: 'debtSafety',name: '부채안전 비율',   formula: '연 부채상환액 ÷ 세후 연소득',   target: '< 15%',   targetMin: 0,    targetMax: 0.15, unit: '',     isPercent: true,  lowerIsBetter: true,  color: '#854F0B' },
  { key: 'savings',   name: '저축 비율',        formula: '연 저축·투자액 ÷ 총소득',      target: '≥ 10%',   targetMin: 0.10, targetMax: 1,    unit: '',     isPercent: true,  lowerIsBetter: false, color: '#993556' },
  { key: 'capital',   name: '자본축적 비율',    formula: '투자자산 ÷ 순자산',           target: '≥ 25%',   targetMin: 0.25, targetMax: 1,    unit: '',     isPercent: true,  lowerIsBetter: false, color: '#0F6E56' },
]

const TIPS = {
  liquidity:  '비상금을 월 지출의 3~6배 수준으로 늘리세요.',
  current:    '단기 부채(카드·단기 대출)를 먼저 상환하세요.',
  solvency:   '부채 원금을 줄이거나 자산을 늘려야 합니다.',
  debtSafety: '고금리 부채부터 상환해 상환 부담을 낮추세요.',
  savings:    '자동이체 저축으로 저축률 10% 이상을 목표로 하세요.',
  capital:    '예·적금 일부를 ETF·인덱스 펀드로 전환해 보세요.',
}

const STATUS = {
  ok:   { label: '양호',    bg: '#dcfce7', color: '#14532d' },
  warn: { label: '주의',    bg: '#fef9c3', color: '#713f12' },
  bad:  { label: '개선 필요', bg: '#fee2e2', color: '#7f1d1d' },
}

function scoreRatio(info, value) {
  if (info.lowerIsBetter) return value <= info.targetMax ? 'ok' : value <= info.targetMax * 1.5 ? 'warn' : 'bad'
  return value >= info.targetMin ? 'ok' : value >= info.targetMin * 0.7 ? 'warn' : 'bad'
}

function CalcButton({ onClick }) {
  return (
    <button onClick={onClick} style={{
      width: '100%', padding: '14px', marginBottom: 24,
      background: '#00462A', color: '#fff', border: 'none',
      borderRadius: 12, fontSize: 15, fontWeight: 700,
      fontFamily: 'var(--font-sans)', cursor: 'pointer', transition: 'background 0.15s',
    }}
    onMouseOver={e => e.target.style.background = '#005a35'}
    onMouseOut={e  => e.target.style.background = '#00462A'}
    >계산하기</button>
  )
}

export default function HealthPage() {
  const [tab, setTab] = useState('diagnosis')

  // 진단 입력
  const [liquidAssets,      setLiquidAssets]      = useState('')
  const [investAssets,      setInvestAssets]      = useState('')
  const [realEstate,        setRealEstate]        = useState('')
  const [personalAssets,    setPersonalAssets]    = useState('')
  const [currentLiab,       setCurrentLiab]       = useState('')
  const [longLiab,          setLongLiab]          = useState('')
  const [monthlyExpense,    setMonthlyExpense]    = useState('')
  const [annualDebtPayment, setAnnualDebtPayment] = useState('')
  const [annualIncome,      setAnnualIncome]      = useState('')
  const [annualSavings,     setAnnualSavings]     = useState('')
  const [diagResult,        setDiagResult]        = useState(null)

  // 시뮬레이터 입력
  const [simAge,            setSimAge]            = useState('')
  const [simAssets,         setSimAssets]         = useState('')
  const [simReturn,         setSimReturn]         = useState('')
  const [simExpense,        setSimExpense]        = useState('')
  const [simIncome,         setSimIncome]         = useState('')
  const [simIncomeGrowth,   setSimIncomeGrowth]   = useState('')
  const [simInflation,      setSimInflation]      = useState('')
  const [simRetireAge,      setSimRetireAge]      = useState('')
  const [simExpenseDropAge, setSimExpenseDropAge] = useState('')
  const [simExpenseDrop,    setSimExpenseDrop]    = useState('')
  const [simPension,        setSimPension]        = useState('')
  const [simCrashRate,      setSimCrashRate]      = useState('')
  const [simCrashCycle,     setSimCrashCycle]     = useState('')
  const [simResult,         setSimResult]         = useState(null)

  function handleDiagnosis() {
    const totalAssets = n(liquidAssets) + n(investAssets) + n(realEstate) + n(personalAssets)
    const totalLiab   = n(currentLiab) + n(longLiab)
    const netWorth    = totalAssets - totalLiab
    const ratios = {
      liquidity:   n(monthlyExpense) > 0 ? n(liquidAssets) / n(monthlyExpense) : 0,
      current:     n(currentLiab) > 0    ? n(liquidAssets) / n(currentLiab)    : 999,
      solvency:    totalLiab > 0         ? totalAssets / totalLiab              : 999,
      debtSafety:  n(annualIncome) > 0   ? n(annualDebtPayment) / n(annualIncome) : 0,
      savings:     n(annualIncome) > 0   ? n(annualSavings) / n(annualIncome)   : 0,
      capital:     netWorth > 0          ? n(investAssets) / netWorth           : 0,
    }
    const radarData = RATIO_INFO.map(info => {
      const val = ratios[info.key]
      let score = info.lowerIsBetter
        ? Math.max(0, Math.min(100, Math.round((1 - val / (info.targetMax * 2)) * 100)))
        : Math.max(0, Math.min(100, Math.round((val / (info.targetMin * 1.5)) * 100)))
      return { subject: info.name.replace(' 비율',''), score: Math.min(100, score) }
    })
    const overall = Math.round(radarData.reduce((a, b) => a + b.score, 0) / radarData.length)
    setDiagResult({ ratios, radarData, overall, totalAssets, totalLiab, netWorth })
  }

  function handleSimulate() {
    const data = []
    let assets = n(simAssets)
    for (let yr = 0; yr <= 60; yr++) {
      const age     = n(simAge) + yr
      const isRetired = age >= n(simRetireAge)
      const isCrash = n(simCrashCycle) > 0 && yr > 0 && yr % n(simCrashCycle) === 0
      if (isCrash) assets = assets * (1 - n(simCrashRate) / 100)
      const growth  = assets * n(simReturn) / 100
      const income  = isRetired
        ? n(simPension)
        : n(simIncome) * Math.pow(1 + n(simIncomeGrowth) / 100, yr)
      let expense = n(simExpense) * Math.pow(1 + n(simInflation) / 100, yr)
      if (age >= n(simExpenseDropAge)) expense *= (1 - n(simExpenseDrop) / 100)
      assets = assets + growth + income - expense
      data.push({ age, 자산: Math.round(Math.max(0, assets) / 10000) / 100 })
      if (assets < 0) break
    }
    const retirePoint = data.find(d => d.age >= n(simRetireAge))
    const peak = Math.max(...data.map(d => d.자산))
    const depleted = data.find(d => d.자산 <= 0)
    setSimResult({ data, retireAssets: retirePoint?.자산.toFixed(1), peak: peak.toFixed(1), depleted })
  }

  const box  = { background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 14, padding: '20px 22px', marginBottom: 20 }
  const g2   = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }

  return (
    <div className="fade-up">
      <SectionHeader title="내 자산 건강 진단" sub="재무제표(BS·CF)와 6대 비율로 나의 재무 건강 상태를 진단하고, 경제자유 시뮬레이터로 미래를 시뮬레이션합니다." />
      <SubTabs tabs={TABS} active={tab} onChange={setTab} />

      {/* ── 진단 탭 ── */}
      {tab === 'diagnosis' && (
        <div>
          <div style={g2}>
            <div style={box}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 16 }}>자산 현황 (만원)</div>
              <NumberRow label="유동자산"    value={liquidAssets}   onChange={setLiquidAssets}   unit="만원" hint="예금·적금·현금" placeholder="예: 3000" />
              <NumberRow label="투자자산"    value={investAssets}   onChange={setInvestAssets}   unit="만원" hint="주식·펀드·ETF·연금" placeholder="예: 5000" />
              <NumberRow label="부동산"      value={realEstate}     onChange={setRealEstate}     unit="만원" hint="시세 기준" placeholder="예: 30000" />
              <NumberRow label="개인 자산"   value={personalAssets} onChange={setPersonalAssets} unit="만원" hint="차량·귀금속 등" placeholder="예: 5000" />
            </div>
            <div style={box}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 16 }}>부채 & 소득 (만원)</div>
              <NumberRow label="유동부채"       value={currentLiab}       onChange={setCurrentLiab}       unit="만원" hint="카드·단기 대출" placeholder="예: 500" />
              <NumberRow label="장기부채"       value={longLiab}          onChange={setLongLiab}          unit="만원" hint="주담대·학자금 등" placeholder="예: 15000" />
              <NumberRow label="월 평균 지출"   value={monthlyExpense}    onChange={setMonthlyExpense}    unit="만원" placeholder="예: 300" />
              <NumberRow label="연 부채상환액"   value={annualDebtPayment} onChange={setAnnualDebtPayment} unit="만원" placeholder="예: 1200" />
              <NumberRow label="세후 연 소득"   value={annualIncome}      onChange={setAnnualIncome}      unit="만원" placeholder="예: 6000" />
              <NumberRow label="연 저축·투자액" value={annualSavings}     onChange={setAnnualSavings}     unit="만원" placeholder="예: 1200" />
            </div>
          </div>

          <CalcButton onClick={handleDiagnosis} />

          {diagResult && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginBottom: 22 }}>
                <MetricCard label="총 자산" value={fmt(diagResult.totalAssets)} unit="만원" color="#374151" />
                <MetricCard label="총 부채" value={fmt(diagResult.totalLiab)}   unit="만원" color="#dc2626" />
                <MetricCard label="순 자산" value={fmt(diagResult.netWorth)}    unit="만원" />
              </div>

              <div style={g2}>
                <Card>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 4 }}>재무 건강 레이더</div>
                  <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 12 }}>
                    종합 점수: <strong style={{ fontSize: 20, color: diagResult.overall >= 70 ? '#00462A' : diagResult.overall >= 50 ? '#854F0B' : '#dc2626' }}>{diagResult.overall}점</strong> / 100점
                  </div>
                  <ResponsiveContainer width="100%" height={220}>
                    <RadarChart data={diagResult.radarData}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10 }} />
                      <Radar dataKey="score" stroke="#00462A" fill="#00462A" fillOpacity={0.18} strokeWidth={2} />
                    </RadarChart>
                  </ResponsiveContainer>
                </Card>

                <Card>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 14 }}>6대 재무 비율</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {RATIO_INFO.map(info => {
                      const val    = diagResult.ratios[info.key]
                      const status = scoreRatio(info, val)
                      const st     = STATUS[status]
                      const display = info.isPercent ? `${(val * 100).toFixed(1)}%` : `${val.toFixed(1)}${info.unit}`
                      return (
                        <div key={info.key} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', background: '#f9fafb', borderRadius: 8 }}>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontSize: 12, fontWeight: 600, color: '#111827' }}>{info.name}</div>
                            <div style={{ fontSize: 11, color: '#9ca3af' }}>목표: {info.target}</div>
                          </div>
                          <div style={{ fontSize: 14, fontWeight: 700, color: info.color, minWidth: 56, textAlign: 'right' }}>{display}</div>
                          <span style={{ padding: '2px 8px', borderRadius: 12, fontSize: 11, fontWeight: 600, background: st.bg, color: st.color, whiteSpace: 'nowrap' }}>{st.label}</span>
                        </div>
                      )
                    })}
                  </div>
                </Card>
              </div>

              <Card style={{ background: '#f0faf5', border: '1px solid #a7d8bc' }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#00462A', marginBottom: 12 }}>개선 우선순위 가이드</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {RATIO_INFO.map(info => {
                    const status = scoreRatio(info, diagResult.ratios[info.key])
                    if (status === 'ok') return null
                    return (
                      <div key={info.key} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                        <span style={{ padding: '2px 8px', borderRadius: 12, background: status === 'warn' ? '#fef9c3' : '#fee2e2', color: status === 'warn' ? '#713f12' : '#7f1d1d', fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap' }}>{info.name}</span>
                        <span style={{ fontSize: 12, color: '#374151', lineHeight: 1.5 }}>{TIPS[info.key]}</span>
                      </div>
                    )
                  })}
                  {RATIO_INFO.every(i => scoreRatio(i, diagResult.ratios[i.key]) === 'ok') && (
                    <div style={{ fontSize: 13, color: '#00462A', fontWeight: 500 }}>모든 비율이 목표 범위 내에 있습니다. 현재 상태를 잘 유지하세요!</div>
                  )}
                </div>
              </Card>
            </div>
          )}
        </div>
      )}

      {/* ── 시뮬레이터 탭 ── */}
      {tab === 'simulator' && (
        <div>
          <div style={g2}>
            <div style={box}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 16 }}>기본 설정</div>
              <NumberRow label="현재 나이"       value={simAge}          onChange={setSimAge}          unit="세"  placeholder="예: 35" />
              <NumberRow label="현재 순자산"      value={simAssets}       onChange={setSimAssets}       unit="만원" placeholder="예: 10000" />
              <NumberRow label="자산 연 수익률"   value={simReturn}       onChange={setSimReturn}       unit="%"   placeholder="예: 5" />
              <NumberRow label="연 소비"          value={simExpense}      onChange={setSimExpense}      unit="만원" placeholder="예: 3600" />
              <NumberRow label="연 인플레이션"    value={simInflation}    onChange={setSimInflation}    unit="%"   placeholder="예: 2.5" />
              <NumberRow label="연 수입"          value={simIncome}       onChange={setSimIncome}       unit="만원" placeholder="예: 6000" />
              <NumberRow label="연 수입 증가율"   value={simIncomeGrowth} onChange={setSimIncomeGrowth} unit="%"   placeholder="예: 3" />
            </div>
            <div style={box}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 16 }}>은퇴·연금·침체 시나리오</div>
              <NumberRow label="은퇴 나이"      value={simRetireAge}      onChange={setSimRetireAge}      unit="세"  hint="이 나이부터 수입 없음" placeholder="예: 55" />
              <NumberRow label="소비 감소 나이" value={simExpenseDropAge} onChange={setSimExpenseDropAge} unit="세"  hint="이 나이에 소비 1회 감소" placeholder="예: 70" />
              <NumberRow label="소비 감소율"    value={simExpenseDrop}    onChange={setSimExpenseDrop}    unit="%"   placeholder="예: 20" />
              <NumberRow label="연 퇴직연금"    value={simPension}        onChange={setSimPension}        unit="만원" hint="은퇴 후 매년 수령" placeholder="예: 1200" />
              <NumberRow label="침체 자산 하락률" value={simCrashRate}   onChange={setSimCrashRate}      unit="%"   hint="침체 주기마다 1회 하락" placeholder="예: 30" />
              <NumberRow label="침체 주기"      value={simCrashCycle}     onChange={setSimCrashCycle}     unit="년"  hint="0 = 침체 없음" placeholder="예: 10" />
            </div>
          </div>

          <CalcButton onClick={handleSimulate} />

          {simResult && (
            <div>
              <div style={{ background: '#00462A', borderRadius: 14, padding: '20px 24px', marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', marginBottom: 4 }}>시뮬레이션 결과</div>
                  <div style={{ fontSize: 20, fontWeight: 700, color: '#fff' }}>
                    {simResult.depleted ? `${simResult.depleted.age}세에 자산 소진 예상` : '생존 기간 내 자산 유지 가능'}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 24 }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)' }}>은퇴 시점 자산</div>
                    <div style={{ fontSize: 18, fontWeight: 600, color: '#fff' }}>{simResult.retireAssets}억원</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)' }}>피크 자산</div>
                    <div style={{ fontSize: 18, fontWeight: 600, color: '#fff' }}>{simResult.peak}억원</div>
                  </div>
                </div>
              </div>

              <Card>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 6 }}>나이별 자산 추이</div>
                <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 14 }}>은퇴·침체·소비 감소 시나리오가 모두 반영된 자산 곡선입니다.</div>
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={simResult.data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="age" tick={{ fontSize: 11 }} tickFormatter={v => `${v}세`} />
                    <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${v}억`} />
                    <Tooltip formatter={v => [`${v.toFixed(1)}억원`, '자산']} labelFormatter={l => `${l}세`} />
                    <Line type="monotone" dataKey="자산" stroke="#00462A" strokeWidth={2.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
