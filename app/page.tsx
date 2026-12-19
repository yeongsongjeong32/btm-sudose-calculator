'use client';

import { useMemo, useState } from 'react';

const initial = Array(8).fill('');
// 2026 workbook, first sheet: previous-month meter readings (전월), by floor.
const previousReadings = [null, 3252, 224, 1430, 240, 497, 265, 60] as const;
const money = (value: number) => `${Math.round(value).toLocaleString('ko-KR')}원`;

export default function Home() {
  const [usage, setUsage] = useState<string[]>(initial);
  const [billTotal, setBillTotal] = useState('554560');
  const [buildingUsage, setBuildingUsage] = useState('165');

  const result = useMemo(() => {
    const liters = usage.map((v) => Math.max(0, Number(v) || 0));
    const totalUsage = Number(buildingUsage) || 0;
    const sharedBill = Number(billTotal) || 0;
    const unit = totalUsage ? sharedBill / totalUsage : 0;
    return { liters, totalUsage, sharedBill, unit, allocations: liters.map((v) => v * unit) };
  }, [usage, buildingUsage, billTotal]);

  const updateUsage = (index: number, value: string) => setUsage((prev) => prev.map((v, i) => i === index ? value : v));
  const reset = () => { setUsage(initial); setBillTotal(''); setBuildingUsage(''); };

  return <main className="shell">
    <header className="topbar"><div className="brand"><span className="brand-icon">滴</span><span>BTM <b>WATER</b></span></div><span className="top-tag">BUILDING MANAGER</span></header>
    <section className="intro"><div className="eyebrow"><span className="dot"/> BUILDING UTILITIES <span className="slash">/</span> 수도요금 정산</div><h1>층별 수도요금<br/><em>한눈에 계산하기.</em></h1><p>총 고지금액과 건물 사용량으로 톤당 단가를 계산하고<br className="mobile-break"/> 각 층 사용량에 따라 분배합니다.</p><div className="intro-actions"><div className="period"><span className="calendar">▦</span><span>정산 기준 월</span><input aria-label="정산 월" type="month" defaultValue="2026-11" /></div><button type="button" className="print-button" onClick={() => window.print()}><span>▤</span> 화면 PDF 인쇄</button></div></section>
    <section className="summary"><div className="summary-copy"><span className="label">건물 전체 수도요금</span><strong>{money(result.sharedBill)}</strong><span className="caption">2026년 11월 고지서 기준</span></div><div className="summary-rate"><span className="label">1톤당 분담 단가</span><strong>{result.totalUsage ? <>{result.unit.toLocaleString('ko-KR',{maximumFractionDigits:2})}<small>원</small></> : '—'}</strong><span className="caption">총 사용량 {result.totalUsage.toLocaleString()} 톤 기준</span></div><div className="watermark">◉</div></section>
    <div className="content-grid">
      <section className="card floors"><div className="section-head"><div><div className="section-kicker">01 / FLOOR METER</div><h2>층별 사용량 입력</h2><span className="previous-caption">엑셀 첫 번째 시트의 2026년 전월 검침값</span></div><span className="unit-chip">단위 <b>톤</b></span></div><div className="floor-list">{usage.map((value, index) => <div className="floor-row" key={index}><div className="floor-name"><div className="floor-label"><span className="floor-num">{String(index + 1).padStart(2, '0')}</span><span>{index + 1}층</span></div><small className="previous-reading">전월 {previousReadings[index] === null ? '—' : `${previousReadings[index].toLocaleString()}톤`}</small></div><label className="usage-input"><input inputMode="decimal" type="number" min="0" placeholder="0" value={value} onChange={(e) => updateUsage(index, e.target.value)} aria-label={`${index + 1}층 사용량`} /><span>톤</span></label><div className="floor-share"><span className="share-label">분담액</span><strong>{money(result.allocations[index])}</strong></div></div>)}</div><div className="floor-total"><div><span className="total-icon">∑</span><span>고지서 전체 사용량</span></div><strong>{result.totalUsage.toLocaleString()} <small>톤</small></strong></div></section>
      <aside className="side-column"><section className="card bill-card"><div className="section-head"><div><div className="section-kicker">02 / BILL TOTAL</div><h2>고지서 총액 입력</h2></div><span className="bill-icon">▤</span></div><p className="helper">총금액과 고지서 전체 사용량을 입력합니다.</p><div className="bill-fields"><BillField title="총금액" hint="고지서 납부금액" value={billTotal} onChange={setBillTotal} /><BillField title="총사용량" hint="고지서 사용량" value={buildingUsage} onChange={setBuildingUsage} unit="톤" /></div><div className="bill-total"><span>1톤당 금액</span><strong>{result.totalUsage ? `${result.unit.toLocaleString('ko-KR',{maximumFractionDigits:2})}원` : '—'}</strong></div><button type="button" className="reset" onClick={reset}><span>↻</span> 입력 초기화</button></section>
        <section className="note"><span className="note-icon">i</span><p><b>계산 방식</b><br/>입력한 요금 합계를 전체 사용량으로 나눈 뒤, 각 층 사용량에 곱해 분담액을 계산합니다. 원 단위 반올림으로 합계에 차이가 생길 수 있습니다.</p></section></aside>
    </div><footer><span>BTM <b>WATER</b> <i>·</i> 층별 수도요금 계산기</span><span>LOCAL CALCULATION <b>●</b></span></footer>
  </main>;
}

function BillField({ title, hint, value, onChange, unit = '원' }: { title: string; hint: string; value: string; onChange: (value: string) => void; unit?: string }) {
  return <label className="bill-field"><span className="bill-title">{title}<small>{hint}</small></span><span className="money-input"><input inputMode="decimal" type="number" min="0" placeholder="0" value={value} onChange={(e) => onChange(e.target.value)} aria-label={title} /><span>{unit}</span></span></label>;
}
