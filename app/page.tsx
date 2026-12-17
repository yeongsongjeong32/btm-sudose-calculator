'use client';

import { useMemo, useState } from 'react';

const initial = Array(8).fill('');
const money = (value: number) => `${Math.round(value).toLocaleString('ko-KR')}원`;

export default function Home() {
  const [usage, setUsage] = useState<string[]>(initial);
  const [bill, setBill] = useState({ water: '', sewer: '', burden: '', basic: '', discount: '' });
  const [includeBasic, setIncludeBasic] = useState(true);

  const result = useMemo(() => {
    const liters = usage.map((v) => Math.max(0, Number(v) || 0));
    const totalLiters = liters.reduce((a, b) => a + b, 0);
    const water = Number(bill.water) || 0;
    const sewer = Number(bill.sewer) || 0;
    const burden = Number(bill.burden) || 0;
    const basic = includeBasic ? Number(bill.basic) || 0 : 0;
    const discount = Number(bill.discount) || 0;
    const sharedBill = water + sewer + burden + basic - discount;
    const unit = totalLiters ? sharedBill / totalLiters : 0;
    return { liters, totalLiters, sharedBill, unit, allocations: liters.map((v) => v * unit) };
  }, [usage, bill, includeBasic]);

  const updateUsage = (index: number, value: string) => setUsage((prev) => prev.map((v, i) => i === index ? value : v));
  const updateBill = (key: keyof typeof bill, value: string) => setBill((prev) => ({ ...prev, [key]: value }));
  const reset = () => { setUsage(initial); setBill({ water: '', sewer: '', burden: '', basic: '', discount: '' }); };

  return <main className="shell">
    <header className="topbar"><div className="brand"><span className="brand-icon">滴</span><span>BTM <b>WATER</b></span></div><span className="top-tag">BUILDING MANAGER</span></header>
    <section className="intro"><div className="eyebrow"><span className="dot"/> BUILDING UTILITIES <span className="slash">/</span> 수도요금 정산</div><h1>층별 수도요금<br/><em>한눈에 계산하기.</em></h1><p>고지서 금액과 각 층의 사용량을 입력하면<br className="mobile-break"/> 리터당 단가와 층별 분담액을 계산합니다.</p><div className="period"><span className="calendar">▦</span><span>정산 기준 월</span><input aria-label="정산 월" type="month" defaultValue="2026-11" /></div></section>
    <section className="summary"><div className="summary-copy"><span className="label">건물 전체 수도요금</span><strong>{money(result.sharedBill)}</strong><span className="caption">입력한 고지서 항목 기준</span></div><div className="summary-rate"><span className="label">1L당 분담 단가</span><strong>{result.totalLiters ? `${result.unit.toFixed(2)}<small>원</small>` : '—'}</strong><span className="caption">총 사용량 {result.totalLiters.toLocaleString()} L 기준</span></div><div className="watermark">◉</div></section>
    <div className="content-grid">
      <section className="card floors"><div className="section-head"><div><div className="section-kicker">01 / FLOOR METER</div><h2>층별 사용량 입력</h2></div><span className="unit-chip">단위 <b>L</b></span></div><div className="floor-list">{usage.map((value, index) => <div className="floor-row" key={index}><div className="floor-name"><span className="floor-num">{String(index + 1).padStart(2, '0')}</span><span>{index + 1}층</span></div><label className="usage-input"><input inputMode="decimal" type="number" min="0" placeholder="0" value={value} onChange={(e) => updateUsage(index, e.target.value)} aria-label={`${index + 1}층 사용량`} /><span>L</span></label><div className="floor-share"><span className="share-label">분담액</span><strong>{money(result.allocations[index])}</strong></div></div>)}</div><div className="floor-total"><div><span className="total-icon">∑</span><span>전체 사용량</span></div><strong>{result.totalLiters.toLocaleString()} <small>L</small></strong></div></section>
      <aside className="side-column"><section className="card bill-card"><div className="section-head"><div><div className="section-kicker">02 / BILL BREAKDOWN</div><h2>고지서 금액 입력</h2></div><span className="bill-icon">▤</span></div><p className="helper">고지서 하단의 내역별 금액을 입력해 주세요.</p><div className="bill-fields"><BillField title="상수도 요금" hint="사용요금" value={bill.water} onChange={(v) => updateBill('water', v)} /><BillField title="하수도 요금" hint="사용요금" value={bill.sewer} onChange={(v) => updateBill('sewer', v)} /><BillField title="물이용 부담금" hint="사용량 기준" value={bill.burden} onChange={(v) => updateBill('burden', v)} /><BillField title="기본 요금" hint="선택 입력" value={bill.basic} onChange={(v) => updateBill('basic', v)} /><BillField title="할인 금액" hint="선택 입력" value={bill.discount} onChange={(v) => updateBill('discount', v)} negative /></div><label className="toggle-line"><span>기본요금 포함하기</span><input type="checkbox" checked={includeBasic} onChange={(e) => setIncludeBasic(e.target.checked)} /><i/></label><div className="bill-total"><span>배분할 요금 합계</span><strong>{money(result.sharedBill)}</strong></div><button type="button" className="reset" onClick={reset}><span>↻</span> 입력 초기화</button></section>
        <section className="note"><span className="note-icon">i</span><p><b>계산 방식</b><br/>입력한 요금 합계를 전체 사용량으로 나눈 뒤, 각 층 사용량에 곱해 분담액을 계산합니다. 원 단위 반올림으로 합계에 차이가 생길 수 있습니다.</p></section></aside>
    </div><footer><span>BTM <b>WATER</b> <i>·</i> 층별 수도요금 계산기</span><span>LOCAL CALCULATION <b>●</b></span></footer>
  </main>;
}

function BillField({ title, hint, value, onChange, negative = false }: { title: string; hint: string; value: string; onChange: (value: string) => void; negative?: boolean }) {
  return <label className="bill-field"><span className="bill-title">{title}<small>{hint}</small></span><span className="money-input"><input inputMode="numeric" type="number" min="0" placeholder="0" value={value} onChange={(e) => onChange(e.target.value)} aria-label={title} /><span>원</span></span>{negative && <span className="minus">−</span>}</label>;
}
