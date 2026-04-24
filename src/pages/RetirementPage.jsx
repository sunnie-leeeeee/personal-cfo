import React, { useState } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Card, MetricCard, SubTabs, NumberRow, SectionHeader, fmt } from '../components/UI.jsx'

const TABS = [
  { id: 'income',    label: '월 수령액 계산' },
  { id: 'portfolio', label: '월급 자산 포트폴리오' },
  { id: 'vision',    label: '은퇴 후 목표 설계' },
]
const PIE_COLORS = ['#00462A','#2d9a60','#5cbf8a','#9ddcbb','#c8f0dc']
const PRESET_GOALS = [
  {label:'골프',emoji:'⛳'},{label:'승마',emoji:'🐴'},{label:'와인 감상',emoji:'🍷'},
  {label:'독서',emoji:'📚'},{label:'파인다이닝',emoji:'🍽️'},{label:'러닝',emoji:'🏃'},
  {label:'해외여행',emoji:'✈️'},{label:'낚시',emoji:'🎣'},{label:'사진 촬영',emoji:'📷'},
  {label:'요리',emoji:'🍳'},{label:'미술 감상',emoji:'🖼️'},{label:'수영',emoji:'🏊'},
  {label:'명상·요가',emoji:'🧘'},{label:'봉사활동',emoji:'🤝'},{label:'정원 가꾸기',emoji:'🌿'},{label:'악기 연주',emoji:'🎵'},
]
function n(v) { return isNaN(v)||v===''?0:Number(v) }

function CalcButton({ onClick }) {
  return (
    <button onClick={onClick} style={{
      width:'100%', padding:'14px', marginBottom:24,
      background:'#00462A', color:'#fff', border:'none',
      borderRadius:12, fontSize:15, fontWeight:700,
      fontFamily:'var(--font-sans)', cursor:'pointer',
    }}
    onMouseOver={e=>e.target.style.background='#005a35'}
    onMouseOut={e=>e.target.style.background='#00462A'}
    >계산하기</button>
  )
}

export default function RetirementPage() {
  const [tab, setTab] = useState('income')

  const [rAge,     setRAge]     = useState('')
  const [rRetire,  setRRetire]  = useState('')
  const [rSalary,  setRSalary]  = useState('')
  const [rAssets,  setRAssets]  = useState('')
  const [rGrowth,  setRGrowth]  = useState('')
  const [rPension, setRPension] = useState('')
  const [rInf,     setRInf]     = useState('')
  const [rLife,    setRLife]    = useState('')
  const [incomeResult, setIncomeResult] = useState(null)

  const [pieData, setPieData] = useState([
    {label:'배당주',pct:35},{label:'리츠 (REITs)',pct:25},
    {label:'국민·퇴직연금',pct:20},{label:'채권 ETF',pct:12},{label:'현금·MMF',pct:8},
  ])

  const [selected,     setSelected]     = useState(new Set())
  const [customInput,  setCustomInput]  = useState('')
  const [customGoals,  setCustomGoals]  = useState([])

  function handleCalcIncome() {
    const years = Math.max(0, n(rRetire)-n(rAge))
    const monthlySave = n(rSalary)*0.25
    const mr = n(rGrowth)/100/12
    const nm = years*12
    let futureAssets = n(rAssets)*100000000*Math.pow(1+n(rGrowth)/100, years)
    futureAssets += mr>0 ? monthlySave*10000*(Math.pow(1+mr,nm)-1)/mr : monthlySave*10000*nm
    const lm = n(rLife)*12
    const invMonthly = mr>0 ? futureAssets*mr/(1-Math.pow(1+mr,-lm))/10000 : futureAssets/lm/10000
    const pensionReal = n(rPension)/Math.pow(1+n(rInf)/100, years)
    const chartData = []
    for (let i=0;i<=years;i++) {
      let av = n(rAssets)*100000000*Math.pow(1+n(rGrowth)/100,i)
      av += mr>0 ? monthlySave*10000*(Math.pow(1+mr,i*12)-1)/mr : monthlySave*10000*(i*12)
      chartData.push({age:n(rAge)+i, 자산:Math.round(av/100000000*10)/10})
    }
    setIncomeResult({ futureTotal:(futureAssets/100000000).toFixed(1), invMonthly:Math.round(invMonthly), pensionReal:Math.round(pensionReal), total:Math.round(invMonthly+pensionReal), chartData })
  }

  function toggleGoal(label) { setSelected(prev=>{const next=new Set(prev);next.has(label)?next.delete(label):next.add(label);return next}) }
  function addCustom() {
    const val=customInput.trim(); if(!val) return
    if(!selected.has(val)){setCustomGoals(p=>[...p,{label:val,emoji:'⭐'}]);setSelected(p=>new Set([...p,val]))}
    setCustomInput('')
  }
  const allGoals=[...PRESET_GOALS,...customGoals]
  const box={background:'#f9fafb',border:'1px solid #e5e7eb',borderRadius:14,padding:'20px 22px',marginBottom:20}

  return (
    <div className="fade-up">
      <SectionHeader title="은퇴 후 집중 관리" sub="은퇴 후 매달 얼마를 받을 수 있는지, 자산 포트폴리오와 버킷리스트를 함께 설계합니다." />
      <SubTabs tabs={TABS} active={tab} onChange={setTab} />

      {tab==='income' && (
        <div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,marginBottom:20}}>
            <div style={box}>
              <div style={{fontSize:14,fontWeight:600,color:'#111827',marginBottom:16}}>기본 정보</div>
              <NumberRow label="현재 나이"     value={rAge}    onChange={setRAge}    unit="세"   placeholder="예: 40" />
              <NumberRow label="은퇴 예상 나이" value={rRetire} onChange={setRRetire} unit="세"   placeholder="예: 60" />
              <NumberRow label="현재 월 급여"   value={rSalary} onChange={setRSalary} unit="만원" placeholder="예: 700" />
              <NumberRow label="현재 총 자산"   value={rAssets} onChange={setRAssets} unit="억원" placeholder="예: 5" />
            </div>
            <div style={box}>
              <div style={{fontSize:14,fontWeight:600,color:'#111827',marginBottom:16}}>수익률 & 연금</div>
              <NumberRow label="투자 자산 성장률 (연)" value={rGrowth}  onChange={setRGrowth}  unit="%" placeholder="예: 5" />
              <NumberRow label="국민연금 예상 (월)"    value={rPension} onChange={setRPension} unit="만원" placeholder="예: 80" />
              <NumberRow label="물가상승률"            value={rInf}     onChange={setRInf}     unit="%" placeholder="예: 2.5" />
              <NumberRow label="은퇴 후 생존 기간"     value={rLife}    onChange={setRLife}    unit="년" placeholder="예: 30" />
            </div>
          </div>

          <CalcButton onClick={handleCalcIncome} />

          {incomeResult && (
            <div>
              <div style={{background:'linear-gradient(135deg,#00462A,#0a6940)',borderRadius:16,padding:'24px 28px',marginBottom:18,display:'flex',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:16}}>
                <div>
                  <div style={{fontSize:13,color:'rgba(255,255,255,0.72)',marginBottom:4}}>은퇴 후 매달 받을 수 있는 금액</div>
                  <div style={{fontSize:36,fontWeight:700,color:'#fff'}}>{fmt(incomeResult.total)}<span style={{fontSize:18,fontWeight:400,marginLeft:4}}>만원/월</span></div>
                </div>
                <div style={{textAlign:'right'}}>
                  <div style={{fontSize:12,color:'rgba(255,255,255,0.65)',marginBottom:2}}>은퇴 시점 총 자산</div>
                  <div style={{fontSize:22,fontWeight:600,color:'#fff'}}>{incomeResult.futureTotal}억원</div>
                </div>
              </div>
              <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:14,marginBottom:22}}>
                <MetricCard label="투자 자산 인출분"   value={fmt(incomeResult.invMonthly)} unit="만원/월" color="#374151" />
                <MetricCard label="국민연금 (물가 반영)" value={fmt(incomeResult.pensionReal)} unit="만원/월" color="#374151" />
                <MetricCard label="합산 월 수령액"      value={fmt(incomeResult.total)}       unit="만원/월" />
              </div>
              <Card>
                <div style={{fontSize:14,fontWeight:600,color:'#111827',marginBottom:16}}>은퇴까지 자산 성장 추이</div>
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={incomeResult.chartData} margin={{top:5,right:10,left:0,bottom:5}}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="age" tick={{fontSize:11}} tickFormatter={v=>`${v}세`} />
                    <YAxis tick={{fontSize:11}} tickFormatter={v=>`${v}억`} />
                    <Tooltip formatter={v=>[`${v}억원`,'예상 자산']} labelFormatter={l=>`${l}세`} />
                    <Line type="monotone" dataKey="자산" stroke="#00462A" strokeWidth={2.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </Card>
            </div>
          )}
        </div>
      )}

      {tab==='portfolio' && (
        <div>
          <Card style={{marginBottom:20}}>
            <div style={{fontSize:15,fontWeight:600,color:'#111827',marginBottom:4}}>월급처럼 들어오는 자산 포트폴리오</div>
            <div style={{fontSize:13,color:'#6b7280',marginBottom:20}}>배당주·리츠·연금 등으로 매달 현금 흐름을 만드는 자산 비중입니다.</div>
            <div style={{display:'flex',gap:24,alignItems:'center',flexWrap:'wrap'}}>
              <div style={{width:200,height:200}}>
                <PieChart width={200} height={200}>
                  <Pie data={pieData} cx={100} cy={100} innerRadius={55} outerRadius={90} dataKey="pct" nameKey="label" paddingAngle={2} strokeWidth={2} stroke="#fff">
                    {pieData.map((_,i)=><Cell key={i} fill={PIE_COLORS[i%PIE_COLORS.length]}/>)}
                  </Pie>
                  <Tooltip formatter={v=>[`${v}%`]}/>
                </PieChart>
              </div>
              <div style={{flex:1,display:'flex',flexDirection:'column',gap:8}}>
                {pieData.map((d,i)=>(
                  <div key={d.label} style={{display:'flex',alignItems:'center',gap:8}}>
                    <div style={{width:12,height:12,borderRadius:3,background:PIE_COLORS[i],flexShrink:0}}/>
                    <span style={{fontSize:13,flex:1}}>{d.label}</span>
                    <span style={{fontSize:13,fontWeight:700,color:'#00462A'}}>{d.pct}%</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
          <Card>
            <div style={{fontSize:14,fontWeight:600,color:'#111827',marginBottom:16}}>포트폴리오 비중 조절</div>
            {pieData.map((d,i)=>(
              <NumberRow key={d.label} label={d.label} value={d.pct}
                onChange={v=>{const nd=[...pieData];nd[i]={...nd[i],pct:+v};setPieData(nd)}} unit="%" />
            ))}
            <div style={{marginTop:8,fontSize:13,color:pieData.reduce((a,b)=>a+b.pct,0)===100?'#00462A':'#dc2626'}}>
              비중 합계: <strong>{pieData.reduce((a,b)=>a+b.pct,0)}%</strong>
            </div>
          </Card>
        </div>
      )}

      {tab==='vision' && (
        <div>
          <Card style={{marginBottom:16}}>
            <div style={{fontSize:15,fontWeight:600,color:'#111827',marginBottom:4}}>은퇴 후 하고 싶은 것들을 골라보세요</div>
            <div style={{fontSize:13,color:'#6b7280',marginBottom:18}}>내 은퇴를 상상하며 설레는 버킷리스트를 만들어 보세요.</div>
            <div style={{display:'flex',flexWrap:'wrap',gap:10,marginBottom:18}}>
              {allGoals.map(g=>{const active=selected.has(g.label);return(
                <button key={g.label} onClick={()=>toggleGoal(g.label)} style={{display:'flex',alignItems:'center',gap:6,padding:'8px 16px',borderRadius:24,border:active?'none':'1.5px solid #d1d5db',background:active?'#00462A':'#fff',color:active?'#fff':'#374151',fontSize:13,cursor:'pointer',fontFamily:'var(--font-sans)',transition:'all 0.15s'}}>
                  <span style={{fontSize:16}}>{g.emoji}</span>{g.label}
                </button>
              )})}
            </div>
            <div style={{display:'flex',gap:10}}>
              <input type="text" value={customInput} onChange={e=>setCustomInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&addCustom()} placeholder="직접 입력하기 (예: 지중해 크루즈)" style={{flex:1,padding:'9px 14px',fontSize:13,border:'1.5px solid #d1d5db',borderRadius:10,outline:'none',fontFamily:'var(--font-sans)'}} />
              <button onClick={addCustom} style={{padding:'9px 20px',background:'#00462A',color:'#fff',border:'none',borderRadius:10,fontSize:13,fontWeight:500,fontFamily:'var(--font-sans)',cursor:'pointer'}}>추가</button>
            </div>
          </Card>
          {selected.size>0&&(
            <Card green>
              <div style={{fontSize:14,fontWeight:600,color:'#00462A',marginBottom:12}}>나의 은퇴 버킷리스트 ({selected.size}가지)</div>
              <div style={{display:'flex',flexWrap:'wrap',gap:10}}>
                {[...selected].map(label=>{const g=allGoals.find(x=>x.label===label);return(
                  <div key={label} style={{display:'flex',alignItems:'center',gap:8,padding:'10px 16px',background:'#00462A',color:'#fff',borderRadius:12,fontSize:13,fontWeight:500}}>
                    {g?.emoji&&<span style={{fontSize:16}}>{g.emoji}</span>}{label}
                    <span style={{cursor:'pointer',opacity:0.65,fontSize:15,marginLeft:2}} onClick={()=>toggleGoal(label)}>×</span>
                  </div>
                )})}
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
