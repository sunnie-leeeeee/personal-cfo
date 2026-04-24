import React, { useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts'
import { Card, SectionHeader, SubTabs, NumberRow, MetricCard, fmt } from '../components/UI.jsx'

const TABS = [
  { id: 'ep',      label: 'Earning Potential' },
  { id: 'edu',     label: '교육 투자 가치' },
  { id: 'compare', label: '커리어 비교' },
]

function n(v) { return isNaN(v) || v === '' ? 0 : Number(v) }

function CalcButton({ onClick, label }) {
  return (
    <button onClick={onClick} style={{
      width: '100%', padding: '14px', marginBottom: 24,
      background: '#00462A', color: '#fff', border: 'none',
      borderRadius: 12, fontSize: 15, fontWeight: 700,
      fontFamily: 'var(--font-sans)', cursor: 'pointer',
    }}
    onMouseOver={e => e.target.style.background = '#005a35'}
    onMouseOut={e  => e.target.style.background = '#00462A'}
    >{label || '계산하기'}</button>
  )
}

const JOB_PRESETS = [
  { label: '직접 입력', startSalary: '', peakSalary: '', peakYears: '' },
  { label: '대기업 사무직', startSalary: 4000,  peakSalary: 12000, peakYears: 20 },
  { label: '공기업·공무원', startSalary: 3200,  peakSalary: 7000,  peakYears: 25 },
  { label: 'IT 개발자',     startSalary: 4500,  peakSalary: 18000, peakYears: 15 },
  { label: '의사·변호사',   startSalary: 8000,  peakSalary: 30000, peakYears: 20 },
  { label: '스타트업',      startSalary: 3500,  peakSalary: 20000, peakYears: 10 },
]

export default function CareerPage() {
  const [tab, setTab] = useState('ep')

  // EP 입력
  const [preset,       setPreset]       = useState(0)
  const [startSalary,  setStartSalary]  = useState('')
  const [peakSalary,   setPeakSalary]   = useState('')
  const [peakYears,    setPeakYears]    = useState('')
  const [workYears,    setWorkYears]    = useState('')
  const [inflation,    setInflation]    = useState('')
  const [discountRate, setDiscountRate] = useState('')
  const [epResult,     setEpResult]     = useState(null)

  // 교육투자 입력
  const [bsSalary,      setBsSalary]      = useState('')
  const [gradSalary,    setGradSalary]    = useState('')
  const [gradYears,     setGradYears]     = useState('')
  const [tuition,       setTuition]       = useState('')
  const [workAfterGrad, setWorkAfterGrad] = useState('')
  const [eduInflation,  setEduInflation]  = useState('')
  const [eduDiscount,   setEduDiscount]   = useState('')
  const [eduResult,     setEduResult]     = useState(null)

  // 비교 입력
  const [careers,       setCareers]       = useState([
    { name: '커리어 A', startSalary: '', sgrPct: '', color: '#00462A' },
    { name: '커리어 B', startSalary: '', sgrPct: '', color: '#185FA5' },
  ])
  const [compareResult, setCompareResult] = useState(null)

  function applyPreset(idx) {
    setPreset(idx)
    const p = JOB_PRESETS[idx]
    if (idx > 0) { setStartSalary(p.startSalary); setPeakSalary(p.peakSalary); setPeakYears(p.peakYears) }
  }

  function handleEpCalc() {
    const sgr = n(startSalary) > 0 && n(peakSalary) > 0 && n(peakYears) > 0
      ? (Math.pow(n(peakSalary) / n(startSalary), 1 / n(peakYears)) - 1) * 100 : 0
    const r = n(discountRate) / 100, g = sgr / 100
    const gaPV = Math.abs(r - g) < 0.0001
      ? n(startSalary) * n(workYears) / (1 + r)
      : n(startSalary) / (r - g) * (1 - Math.pow((1 + g) / (1 + r), n(workYears)))
    let nomTotal = 0, realTotal = 0
    const rows = []
    for (let i = 1; i <= Math.min(n(workYears), 40); i++) {
      const nom  = n(startSalary) * Math.pow(1 + sgr / 100, i - 1)
      const real = nom / Math.pow(1 + n(inflation) / 100, i)
      const pv   = nom / Math.pow(1 + r, i)
      nomTotal += nom; realTotal += real
      rows.push({ year: i, 명목연봉: Math.round(nom), 실질연봉: Math.round(real), 현재가치: Math.round(pv) })
    }
    setEpResult({ sgr: sgr.toFixed(2), gaPV: (gaPV / 100000000).toFixed(1), nomTotal: (nomTotal / 100000000).toFixed(1), realTotal: (realTotal / 100000000).toFixed(1), rows })
  }

  function handleEduCalc() {
    const r = n(eduDiscount) / 100, g = n(eduInflation) / 100
    let directPV = 0, lostPV = 0
    for (let i = 1; i <= n(gradYears); i++) {
      directPV += n(tuition) / Math.pow(1 + r, i)
      lostPV   += n(bsSalary) * Math.pow(1 + g, i - 1) / Math.pow(1 + r, i)
    }
    const totalCostPV = directPV + lostPV
    const bsPV = Math.abs(r - g) < 0.0001
      ? n(bsSalary) * (n(workAfterGrad) + n(gradYears)) / (1 + r)
      : n(bsSalary) / (r - g) * (1 - Math.pow((1 + g) / (1 + r), n(workAfterGrad) + n(gradYears)))
    let gradPV = 0
    for (let i = 1; i <= n(workAfterGrad); i++) {
      const yr = n(gradYears) + i
      gradPV += n(gradSalary) * Math.pow(1 + g, i - 1) / Math.pow(1 + r, yr)
    }
    const netBenefit = Math.round(gradPV - bsPV - totalCostPV)
    const roi = totalCostPV > 0 ? ((gradPV - bsPV - totalCostPV) / totalCostPV * 100).toFixed(1) : '0'
    setEduResult({ directPV: Math.round(directPV), lostPV: Math.round(lostPV), totalCostPV: Math.round(totalCostPV), bsPV: Math.round(bsPV), gradPV: Math.round(gradPV), netBenefit, roi })
  }

  function handleCompare() {
    const yrs = 30
    const rows = []
    for (let i = 1; i <= yrs; i++) {
      const row = { year: `${i}년차` }
      careers.forEach(c => { row[c.name] = Math.round(n(c.startSalary) * Math.pow(1 + n(c.sgrPct) / 100, i - 1)) })
      rows.push(row)
    }
    // find crossover
    let crossover = null
    for (let i = 0; i < rows.length - 1; i++) {
      if (rows[i][careers[1].name] > rows[i][careers[0].name]) { crossover = i + 1; break }
    }
    setCompareResult({ rows, crossover })
  }

  const box = { background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 14, padding: '20px 22px', marginBottom: 20 }

  return (
    <div className="fade-up">
      <SectionHeader title="커리어 & 인적자본 플래너" sub="나의 직업이 평생 얼마를 벌어줄지 계산하고, 교육 투자 가치와 커리어 전략을 분석합니다." />
      <SubTabs tabs={TABS} active={tab} onChange={setTab} />

      {/* EP 탭 */}
      {tab === 'ep' && (
        <div>
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 10 }}>직업 프리셋 선택</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {JOB_PRESETS.map((p, i) => (
                <button key={i} onClick={() => applyPreset(i)} style={{
                  padding: '7px 14px', borderRadius: 20, fontSize: 12, fontWeight: preset === i ? 600 : 400,
                  border: `1.5px solid ${preset === i ? '#00462A' : '#e5e7eb'}`,
                  background: preset === i ? '#00462A' : '#fff', color: preset === i ? '#fff' : '#374151',
                  cursor: 'pointer', fontFamily: 'var(--font-sans)',
                }}>{p.label}</button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
            <div style={box}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 16 }}>커리어 정보</div>
              <NumberRow label="첫 연봉 (입사)"     value={startSalary}  onChange={setStartSalary}  unit="만원" placeholder="예: 4000" />
              <NumberRow label="피크 연봉"          value={peakSalary}   onChange={setPeakSalary}   unit="만원" placeholder="예: 12000" />
              <NumberRow label="피크까지 기간"       value={peakYears}    onChange={setPeakYears}    unit="년"  placeholder="예: 20" />
              <NumberRow label="총 근무 기간"        value={workYears}    onChange={setWorkYears}    unit="년"  placeholder="예: 35" />
            </div>
            <div style={box}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 16 }}>할인율 설정</div>
              <NumberRow label="물가상승률"           value={inflation}    onChange={setInflation}    unit="%" placeholder="예: 3" />
              <NumberRow label="할인율 (기회비용)"    value={discountRate} onChange={setDiscountRate} unit="%" placeholder="예: 5" />
              <div style={{ marginTop: 12, padding: '12px 14px', background: '#eef4fb', borderRadius: 10, fontSize: 12, color: '#185FA5', lineHeight: 1.6 }}>
                <strong>Earning Potential</strong>이란 은퇴까지 벌어들일 총 연봉의 현재가치입니다.<br />
                이것이 나의 <strong>인적 자본(Human Capital)</strong>입니다.
              </div>
            </div>
          </div>

          <CalcButton onClick={handleEpCalc} label="나의 인적 자본 계산하기" />

          {epResult && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 22 }}>
                <MetricCard label="연봉 상승률 (역산)"   value={epResult.sgr}      unit="%" color="#185FA5" />
                <MetricCard label="명목 총 인적 자본"    value={epResult.nomTotal}  unit="억원" color="#374151" />
                <MetricCard label="실질 총 인적 자본"    value={epResult.realTotal} unit="억원" color="#854F0B" />
                <MetricCard label="현재가치 기준 몸값"    value={epResult.gaPV}      unit="억원" />
              </div>

              <Card style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#00462A', marginBottom: 8 }}>💡 해석</div>
                <div style={{ fontSize: 13, color: '#374151', lineHeight: 1.8 }}>
                  연봉 상승률 <strong>{epResult.sgr}%</strong>로 {n(workYears)}년간 일할 경우, 오늘 기준 내 몸값은
                  <strong style={{ color: '#00462A', fontSize: 16 }}> {epResult.gaPV}억원</strong>입니다.<br />
                  이 금액을 지금 받고 평생 일하지 않는 것과 경제적으로 동일한 가치입니다.
                </div>
              </Card>

              <Card>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 14 }}>연도별 연봉 추이</div>
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={epResult.rows.filter((_, i) => i % 2 === 0)} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="year" tick={{ fontSize: 10 }} tickFormatter={v => `${v}년`} />
                    <YAxis tick={{ fontSize: 10 }} tickFormatter={v => v >= 10000 ? `${Math.round(v/10000)}억` : `${Math.round(v/1000)}천`} />
                    <Tooltip formatter={(v, nm) => [`${fmt(v)}만원`, nm]} labelFormatter={l => `${l}년차`} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Line type="monotone" dataKey="명목연봉" stroke="#d1d5db" strokeWidth={1.5} dot={false} />
                    <Line type="monotone" dataKey="실질연봉" stroke="#854F0B" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="현재가치" stroke="#00462A" strokeWidth={2.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            </div>
          )}
        </div>
      )}

      {/* 교육투자 탭 */}
      {tab === 'edu' && (
        <div>
          <div style={{ background: '#eef4fb', border: '1px solid #b5d4f4', borderRadius: 12, padding: '14px 18px', marginBottom: 20, fontSize: 13, color: '#185FA5', lineHeight: 1.6 }}>
            대학원·전문직 학위(석사·MBA·법학전문대학원 등) 진학이 경제적으로 타당한지<br />
            <strong>직접비용 + 포기 소득(기회비용)</strong>을 현재가치로 환산해 분석합니다.
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 20 }}>
            <div style={box}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 16 }}>학사 졸업 시 (현재 경로)</div>
              <NumberRow label="학사 졸업 초봉 (연)"  value={bsSalary}      onChange={setBsSalary}      unit="만원" placeholder="예: 3650" />
              <NumberRow label="물가 (연봉성장률)"     value={eduInflation}  onChange={setEduInflation}  unit="%" placeholder="예: 3" />
              <NumberRow label="할인율 (기회비용)"     value={eduDiscount}   onChange={setEduDiscount}   unit="%" placeholder="예: 5" />
              <NumberRow label="총 근무 연수"          value={workAfterGrad} onChange={setWorkAfterGrad} unit="년" placeholder="예: 30" />
            </div>
            <div style={box}>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 16 }}>추가 학위 취득 시 (투자 경로)</div>
              <NumberRow label="학위 취득 후 초봉 (연)" value={gradSalary} onChange={setGradSalary} unit="만원" placeholder="예: 9783" />
              <NumberRow label="학위 취득 기간"         value={gradYears}  onChange={setGradYears}  unit="년"  placeholder="예: 3" />
              <NumberRow label="연간 학비 + 생활비"     value={tuition}    onChange={setTuition}    unit="만원" placeholder="예: 2500" />
            </div>
          </div>

          <CalcButton onClick={handleEduCalc} label="교육 투자 가치 계산하기" />

          {eduResult && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 20 }}>
                <div style={{ background: '#fee2e2', borderRadius: 12, padding: '16px 18px', border: '1px solid #fca5a5' }}>
                  <div style={{ fontSize: 12, color: '#7f1d1d', marginBottom: 4 }}>투자 총 비용 (현재가치)</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: '#dc2626' }}>{fmt(eduResult.totalCostPV)}만원</div>
                  <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 4 }}>직접 학비 {fmt(eduResult.directPV)}만원 + 포기 소득 {fmt(eduResult.lostPV)}만원</div>
                </div>
                <div style={{ background: eduResult.netBenefit > 0 ? '#dcfce7' : '#fee2e2', borderRadius: 12, padding: '16px 18px', border: `1px solid ${eduResult.netBenefit > 0 ? '#86efac' : '#fca5a5'}` }}>
                  <div style={{ fontSize: 12, color: '#374151', marginBottom: 4 }}>추가 학위 순 편익 (현재가치)</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: eduResult.netBenefit > 0 ? '#00462A' : '#dc2626' }}>
                    {eduResult.netBenefit > 0 ? '+' : ''}{fmt(eduResult.netBenefit)}만원
                  </div>
                  <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 4 }}>투자 ROI: {eduResult.roi}%</div>
                </div>
              </div>

              <Card>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#00462A', marginBottom: 10 }}>💡 분석 결과</div>
                <div style={{ fontSize: 13, color: '#374151', lineHeight: 1.8, padding: '12px 14px', background: '#f9fafb', borderRadius: 8 }}>
                  {eduResult.netBenefit > 0
                    ? `추가 학위 취득은 현재가치 기준 ${fmt(eduResult.netBenefit)}만원의 경제적 가치가 있으며, 투자 대비 수익률(ROI)은 ${eduResult.roi}%입니다. 경제적으로 타당한 투자입니다.`
                    : `현재 입력 조건에서 추가 학위는 경제적으로 ${fmt(Math.abs(eduResult.netBenefit))}만원 손실입니다. 초봉 차이나 근무 기간을 늘리면 편익이 달라질 수 있습니다.`}
                </div>
              </Card>
            </div>
          )}
        </div>
      )}

      {/* 커리어 비교 탭 */}
      {tab === 'compare' && (
        <div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 20 }}>
            {careers.map((c, i) => (
              <div key={i} style={{ ...box, borderLeft: `4px solid ${c.color}`, marginBottom: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: c.color, marginBottom: 14 }}>커리어 {String.fromCharCode(65 + i)}</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0 24px' }}>
                  <NumberRow label="커리어 이름"
                    value={c.name}
                    onChange={v => setCareers(p => p.map((x, j) => j === i ? { ...x, name: String(v) } : x))}
                    unit="" placeholder="예: 대기업 개발자" />
                  <NumberRow label="첫 연봉" value={c.startSalary}
                    onChange={v => setCareers(p => p.map((x, j) => j === i ? { ...x, startSalary: v } : x))}
                    unit="만원" placeholder="예: 4000" />
                  <NumberRow label="연봉 상승률" value={c.sgrPct}
                    onChange={v => setCareers(p => p.map((x, j) => j === i ? { ...x, sgrPct: v } : x))}
                    unit="%" placeholder="예: 5" />
                </div>
              </div>
            ))}
          </div>

          <CalcButton onClick={handleCompare} label="커리어 30년 비교하기" />

          {compareResult && (
            <div>
              <Card style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', marginBottom: 14 }}>커리어별 연봉 성장 비교 (30년)</div>
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={compareResult.rows} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="year" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} tickFormatter={v => v >= 10000 ? `${Math.round(v/10000)}억` : `${Math.round(v/1000)}천`} />
                    <Tooltip formatter={(v, nm) => [`${fmt(v)}만원`, nm]} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    {careers.map((c, i) => (
                      <Line key={i} type="monotone" dataKey={c.name} stroke={c.color} strokeWidth={2.5} dot={false} />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </Card>

              <Card style={{ background: '#f0faf5', border: '1px solid #a7d8bc' }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#00462A', marginBottom: 8 }}>💡 교차점 분석</div>
                <div style={{ fontSize: 13, color: '#374151', lineHeight: 1.7 }}>
                  {compareResult.crossover
                    ? `${compareResult.crossover}년차부터 ${careers[1].name}의 연봉이 ${careers[0].name}을 역전합니다. 초봉이 낮아도 성장률이 높으면 장기적으로 유리합니다.`
                    : `30년 동안 ${careers[0].name}이 더 높은 연봉을 유지합니다.`}
                  <br />
                  <span style={{ fontSize: 12, color: '#6b7280' }}>
                    30년 후 예상 연봉 —&nbsp;
                    {careers.map(c => `${c.name}: ${fmt(Math.round(n(c.startSalary) * Math.pow(1 + n(c.sgrPct) / 100, 29)))}만원`).join(' / ')}
                  </span>
                </div>
              </Card>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
