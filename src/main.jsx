import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Activity, Camera, ChartNoAxesCombined, CheckCircle2, ChevronRight, Cloud,
  CloudDownload, Gauge, GitBranch, Leaf, Lightbulb, Menu, RefreshCw,
  ScanLine, Settings2, Sprout, Wifi, WifiOff, X
} from 'lucide-react';
import './style.css';

const initialBranches = [
  { id: 1, name: 'Water Sprout #1', thai: 'กิ่งกระโดง', type: 'CUT FIRST', color: '#dc4545', reason: 'กิ่งพุ่งตรงขึ้นแนวดิ่งบริเวณกลางทรงพุ่ม มีแนวโน้มแย่งทรัพยากรและบังช่องทางแสง', metric: 'แนวดิ่ง / กลางทรงพุ่ม' },
  { id: 3, name: 'Inward Branch #3', thai: 'กิ่งซ้อนทับด้านใน', type: 'CUT', color: '#dc4545', reason: 'กิ่งเจริญเข้าด้านในและซ้อนทับบริเวณกลางทรงพุ่ม ทำให้พื้นที่ภายในหนาแน่น', metric: 'ทับซ้อนบริเวณกลาง' },
  { id: 4, name: 'Steep Branch #4', thai: 'กิ่งมุมตั้งชัน', type: 'REVIEW', color: '#d99d22', reason: 'มุมกิ่งตั้งชัน ควรตรวจสอบตำแหน่งและความแข็งแรงก่อนตัดสินใจปรับโครงสร้าง', metric: 'มุมกิ่งชัน' },
  { id: 2, name: 'Scaffold Branch #2', thai: 'กิ่งหลักแผ่ข้าง', type: 'KEEP', color: '#159766', reason: 'กิ่งโครงสร้างหลักแผ่ออกด้านข้าง ช่วยคงรูปทรงฝาชีหงายและรับแสง', metric: 'โครงสร้างหลัก' }
];

function App() {
  const [tab, setTab] = useState('capture');
  const [outside, setOutside] = useState(1000);
  const [inside, setInside] = useState(180);
  const [direction, setDirection] = useState('North');
  const [photo, setPhoto] = useState('');
  const [fileName, setFileName] = useState('');
  const [sensorStatus, setSensorStatus] = useState('ยังไม่ได้เชื่อมต่อ');
  const [busy, setBusy] = useState(false);
  const [lastRead, setLastRead] = useState('');
  const [view, setView] = useState('map');
  const [selected, setSelected] = useState(1);
  const [coi, setCoi] = useState(24);
  const [history, setHistory] = useState(() => JSON.parse(localStorage.getItem('guava-history') || '[]'));
  const [records, setRecords] = useState(0);
  const rla = outside > 0 ? (inside / outside) * 100 : 0;
  const ps = useMemo(() => {
    const light = Math.min(100, rla / 35 * 100);
    const openness = Math.min(100, coi / 40 * 100);
    const distribution = 68, angle = 65;
    return Math.round(.25 * distribution + .30 * light + .20 * angle + .25 * openness);
  }, [rla, coi]);

  useEffect(() => { localStorage.setItem('guava-history', JSON.stringify(history)); }, [history]);
  const lightLabel = rla < 15 ? 'แสงน้อยเกินไป' : rla < 20 ? 'ควรปรับปรุง' : rla <= 35 ? 'Optimal Light Zone' : 'แสงค่อนข้างสูง';
  const health = async () => {
    try { const r = await fetch('/api/health'); const d = await r.json(); setSensorStatus(d.blynkConfigured ? 'พร้อมอ่านค่า Blynk' : 'API ทำงาน / ยังไม่ตั้งค่า Token'); }
    catch { setSensorStatus('ยังไม่พบ API Server'); }
  };
  useEffect(() => { health(); }, []);

  async function readBlynk() {
    setBusy(true);
    try {
      const response = await fetch('/api/blynk/read');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'อ่านข้อมูลไม่สำเร็จ');
      setOutside(data.outside); setInside(data.inside);
      setLastRead(new Date(data.receivedAt).toLocaleString('th-TH'));
      setSensorStatus('เชื่อมต่อ Blynk สำเร็จ');
    } catch (e) {
      setSensorStatus(e.message);
    } finally { setBusy(false); }
  }

  function saveAnalysis() {
    const item = { id: Date.now(), date: new Date().toLocaleString('th-TH'), outside, inside, rla: Number(rla.toFixed(1)), coi, ps, direction };
    const next = [item, ...history].slice(0, 30);
    setHistory(next); setRecords(records + 1); setTab('dashboard');
  }
  function upload(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith('image/')) return alert('กรุณาเลือกไฟล์ภาพ');
    setFileName(f.name); setPhoto(URL.createObjectURL(f));
  }

  return <div className="app-shell">
    <header className="topbar">
      <div className="brand"><div className="brand-icon"><Sprout size={25}/></div><div><b>GUAVA PRECISION</b><span>ระบบตัดแต่งกิ่งฝรั่งกิมจูแบบแม่นยำ</span></div></div>
      <div className="online"><span className="dot"/> SYSTEM READY</div>
    </header>
    <div className="hero"><div><div className="eyebrow">SMART AGRICULTURE · IOT PLATFORM</div><h1>จัดการทรงพุ่มอย่างแม่นยำ</h1><p>วิเคราะห์การกระจายแสงและวางแผนตัดแต่งกิ่งฝรั่งพันธุ์กิมจู</p></div><div className="hero-leaf"><Leaf size={48}/></div></div>
    <nav className="tabs">
      {[['capture',Camera,'บันทึกข้อมูล'],['map',ScanLine,'แผนที่ตัดแต่ง'],['dashboard',ChartNoAxesCombined,'แดชบอร์ด'],['history',Activity,'ประวัติ']].map(([id,Icon,label]) =>
        <button key={id} className={tab===id?'tab active':'tab'} onClick={()=>setTab(id)}><Icon size={17}/><span>{label}</span></button>)}
    </nav>

    <main className="main">
      {tab==='capture' && <div className="page">
        <SectionTitle n="01" title="บันทึกข้อมูลและเซนเซอร์" subtitle="Data Capture & Blynk IoT"/>
        <div className="grid-two">
          <Card title="ภาพต้นฝรั่ง (Canopy Image)" icon={<Camera size={18}/>}>
            <div className="upload-box">
              {photo ? <img src={photo} alt="ภาพทรงพุ่มที่อัปโหลด"/> : <div className="upload-placeholder"><Sprout size={38}/><b>อัปโหลดภาพต้นฝรั่งกิมจู</b><span>รองรับ JPG, PNG, WEBP</span></div>}
              <label className="button outline upload-button">เลือกภาพจากอุปกรณ์<input type="file" accept="image/*" onChange={upload}/></label>
              {fileName && <small className="muted">{fileName}</small>}
            </div>
            <label className="field-label">ทิศทางการถ่ายภาพ (Capture Direction)</label>
            <div className="direction-grid">{['North','East','South','West'].map(d=><button className={direction===d?'choice selected':'choice'} onClick={()=>setDirection(d)} key={d}>{d}</button>)}</div>
            <p className="hint">ควรถ่ายภาพจากระยะและมุมใกล้เคียงกันทุกครั้ง เพื่อเปรียบเทียบการเปลี่ยนแปลงของทรงพุ่ม</p>
          </Card>
          <Card title="Blynk IoT · Light Sensor" icon={<Wifi size={18}/>}>
            <div className="connection"><span className="connection-icon"><Cloud size={18}/></span><div><b>สถานะระบบ IoT</b><small>{sensorStatus}</small></div><button className="icon-button" onClick={health} title="ตรวจสอบสถานะ"><RefreshCw size={16}/></button></div>
            <SensorSlider label="Lux Outside · ภายนอก" value={outside} setValue={setOutside} max={2000}/>
            <SensorSlider label="Lux Inside · ภายใน" value={inside} setValue={setInside} max={2000}/>
            <button className="button primary full" onClick={readBlynk} disabled={busy}><CloudDownload size={17}/>{busy?'กำลังอ่านข้อมูล...':'ดึงค่าจาก Blynk IoT'}</button>
            {lastRead && <p className="hint">รับข้อมูลล่าสุด: {lastRead}</p>}
            <div className="formula"><div><span>RELATIVE LIGHT AVAILABILITY</span><b>{rla.toFixed(1)}%</b><small>{lightLabel}</small></div><Gauge size={38}/></div>
            <p className="hint">RLA = (Lux Inside ÷ Lux Outside) × 100</p>
          </Card>
        </div>
        <div className="callout"><Lightbulb size={19}/><div><b>เกณฑ์แสงสำหรับต้นแบบ</b><p>&lt;15% แสงน้อยมาก · 15–20% ควรปรับปรุง · 20–35% Optimal Light Zone · &gt;35% แสงสูง ทั้งนี้ควรตรวจสอบเกณฑ์กับข้อมูลทดลองในสวนจริง</p></div></div>
        <div className="actions"><button className="button primary" onClick={saveAnalysis}>บันทึกข้อมูลและวิเคราะห์ <ChevronRight size={18}/></button></div>
      </div>}

      {tab==='map' && <div className="page">
        <SectionTitle n="02" title="แผนที่ชี้เป้าการตัดแต่งกิ่ง" subtitle="Pruning Map & Canopy Analysis"/>
        <div className="card">
          <div className="card-heading"><div className="card-icon"><ScanLine size={18}/></div><div><b>โครงสร้างทรงพุ่ม</b><small>Open-Center / Vase Shape Canopy</small></div></div>
          <div className="segmented">{[['normal','ภาพต้นไม้'],['coi','แยกพื้นที่แสง'],['map','แผนที่ตัดแต่ง']].map(([v,l])=><button className={view===v?'on':''} onClick={()=>setView(v)} key={v}>{l}</button>)}</div>
          <CanopySvg view={view} selected={selected} onSelect={setSelected}/>
          <div className="legend"><span><i className="red"/> CUT · Priority 1</span><span><i className="yellow"/> REVIEW · Priority 2</span><span><i className="green-dot"/> KEEP · Priority 3–4</span></div>
          <p className="hint">เลือกหมายเลขกิ่งบนภาพเพื่อดูเหตุผลประกอบการจัดลำดับ</p>
        </div>
        <div className="grid-two">
          <Card title="รายละเอียดกิ่งที่เลือก" icon={<GitBranch size={18}/>}>
            {initialBranches.filter(b=>b.id===selected).map(b=><div key={b.id}><span className="status" style={{background:b.color}}>{b.type}</span><h3 className="branch-title">{b.name}</h3><p className="muted">{b.thai}</p><p className="reason">{b.reason}</p><small className="muted">ข้อมูล: {b.metric}</small></div>)}
          </Card>
          <Card title="Canopy Openness Index" icon={<Activity size={18}/>}>
            <div className="big-number">{coi}<small>%</small></div><p className="muted">ดัชนีพื้นที่เปิดโล่งจำลอง</p><input aria-label="COI" type="range" min="0" max="100" value={coi} onChange={e=>setCoi(+e.target.value)}/><p className="hint">COI = (พื้นที่ท้องฟ้าที่มองเห็น ÷ พื้นที่ภาพทรงพุ่ม) × 100</p>
          </Card>
        </div>
        <div className="actions"><button className="button primary" onClick={saveAnalysis}>บันทึกผลวิเคราะห์ <ChevronRight size={18}/></button></div>
      </div>}

      {tab==='dashboard' && <div className="page">
        <SectionTitle n="03" title="แดชบอร์ดสรุปผล" subtitle="Analytics & Pruning Score"/>
        <div className="metrics">
          <Metric title="RLA" thai="การกระจายแสง" value={rla} unit="%" color="#0b9368"/>
          <Metric title="COI" thai="พื้นที่เปิดโล่ง" value={coi} unit="%" color="#d99d22"/>
          <Metric title="Pruning Score" thai="คะแนนทรงพุ่ม" value={ps} unit="/100" color="#087f5b"/>
        </div>
        <div className="card score-card"><div><span className="eyebrow">CANOPY SIMILARITY</span><h2>{ps}%</h2><b>ความใกล้เคียงทรงพุ่มฝาชีหงาย</b><p className="muted">{ps<50?'ควรปรับโครงสร้างทรงพุ่มและประเมินกิ่งที่บังแสง':ps<75?'ควรปรับปรุงการกระจายกิ่งและช่องทางแสง':'ผลประเมินอยู่ในเกณฑ์ดี ควรติดตามการเจริญเติบโต'}</p></div><div className="score-ring" style={{'--score':ps+'%'}}><b>{ps}</b></div></div>
        <Card title="สมการ Pruning Score" icon={<Settings2 size={18}/>}>
          <div className="equation">PS = w₁(D) + w₂(L) + w₃(A) + w₄(O)</div>
          <div className="weights"><span>D · การกระจายกิ่ง <b>25%</b></span><span>L · การกระจายแสง <b>30%</b></span><span>A · มุมกิ่ง <b>20%</b></span><span>O · พื้นที่เปิดโล่ง <b>25%</b></span></div>
          <p className="hint">คะแนนปัจจุบันเป็นค่าคำนวณจากตัวแปรต้นแบบ ยังต้องสอบเทียบกับผลการประเมินโดยผู้เชี่ยวชาญและข้อมูลภาคสนาม</p>
        </Card>
        <Card title="Branch Priority List" icon={<GitBranch size={18}/>}>
          {initialBranches.map((b,i)=><div className="priority-row" key={b.id}><div className="rank">{i+1}</div><div className="priority-info"><b>{b.name} · {b.thai}</b><small>{b.reason}</small></div><span className="status" style={{background:b.color}}>{b.type}</span></div>)}
        </Card>
        <Card title="Adaptive Feedback Loop" icon={<RefreshCw size={18}/>}>
          <div className="loop">{[['01','SCAN','ถ่ายภาพ'],['02','ANALYZE','วิเคราะห์'],['03','PRUNE','ตัดแต่ง'],['04','MEASURE','วัดแสง'],['05','RE-SCAN','สแกนใหม่']].map(([n,en,th],i)=><React.Fragment key={n}><div><i>{n}</i><b>{en}</b><small>{th}</small></div>{i!==4&&<ChevronRight size={15}/>}</React.Fragment>)}</div>
        </Card>
      </div>}

      {tab==='history' && <div className="page">
        <SectionTitle n="04" title="ประวัติการวัดและวิเคราะห์" subtitle="Measurement History"/>
        <Card title="รายการบันทึกล่าสุด" icon={<Activity size={18}/>}>
          {history.length===0?<div className="empty"><Activity size={32}/><b>ยังไม่มีข้อมูลบันทึก</b><span>บันทึกผลจากหน้าข้อมูลเพื่อเริ่มเก็บประวัติ</span></div>:history.map(x=><div className="history-item" key={x.id}><div><b>{x.date}</b><small>ทิศ {x.direction} · Lux out {x.outside} · Lux in {x.inside}</small></div><div className="history-values"><b>{x.rla}%</b><small>RLA · PS {x.ps}</small></div></div>)}
          {history.length>0&&<button className="button outline full" onClick={()=>{if(confirm('ลบประวัติทั้งหมดหรือไม่?'))setHistory([])}}>ล้างประวัติในอุปกรณ์นี้</button>}
        </Card>
      </div>}
    </main>
    <footer>GUAVA PRECISION PRUNING SYSTEM <span>·</span> Web App v1.0</footer>
  </div>;
}

function SectionTitle({n,title,subtitle}){return <div className="section-title"><span>{n} / SYSTEM MODULE</span><h2>{title}</h2><p>{subtitle}</p></div>}
function Card({title,icon,children}){return <section className="card"><div className="card-heading"><div className="card-icon">{icon}</div><div><b>{title}</b></div></div>{children}</section>}
function SensorSlider({label,value,setValue,max}){return <div className="sensor-slider"><div className="slider-label"><label>{label}</label><b>{value.toLocaleString()} <small>µmol/m²/s</small></b></div><input type="range" min="0" max={max} step="10" value={value} onChange={e=>setValue(+e.target.value)}/><input className="number-input" type="number" min="0" max="10000" value={value} onChange={e=>setValue(Math.max(0,+e.target.value||0))}/></div>}
function Metric({title,thai,value,unit,color}){const v=Math.max(0,Math.min(100,value));return <div className="metric-card"><div className="metric-ring" style={{'--value':v+'%','--metric-color':color}}><div><b>{Math.round(value)}</b><small>{unit}</small></div></div><b>{title}</b><small>{thai}</small></div>}
function CanopySvg({view,selected,onSelect}) {
 const branches=[{id:1,d:'M170 245 L170 65',c:'#dc4545'},{id:3,d:'M170 230 Q145 172 170 125',c:'#dc4545'},{id:4,d:'M170 224 L245 82',c:'#d99d22'},{id:2,d:'M170 245 Q110 190 52 120',c:'#159766'},{id:5,d:'M170 245 Q230 190 288 120',c:'#159766'}];
 return <div className="tree-stage"><svg viewBox="0 0 340 320" role="img" aria-label="แผนภาพจำลองทรงพุ่มฝรั่งและตำแหน่งกิ่ง">
  <defs><linearGradient id="sky2" x2="0" y2="1"><stop stopColor="#d8f0f3"/><stop offset="1" stopColor="#f6faef"/></linearGradient></defs><rect width="340" height="320" fill="url(#sky2)"/><path d="M0 288 Q170 270 340 288V320H0Z" fill="#cce0b8"/>
  <g fill={view==='coi'?'#8dbb75':'#5a9b61'} opacity={view==='coi'?.42:.78}><ellipse cx="100" cy="105" rx="75" ry="70"/><ellipse cx="240" cy="105" rx="75" ry="70"/><ellipse cx="65" cy="164" rx="49" ry="45"/><ellipse cx="275" cy="164" rx="49" ry="45"/><ellipse cx="170" cy="55" rx="47" ry="40"/></g>
  {view==='coi'&&<g fill="#f4cf66" opacity=".75"><ellipse cx="170" cy="120" rx="48" ry="75"/></g>}
  <path d="M170 291V230" stroke="#79543a" strokeWidth="15" strokeLinecap="round"/>
  <g fill="none" stroke="#79543a" strokeWidth="7" strokeLinecap="round"><path d="M170 245Q110 190 52 120"/><path d="M170 245Q230 190 288 120"/><path d="M170 245V65"/><path d="M170 230Q145 172 170 125"/><path d="M170 224L245 82"/></g>
  {view==='map'&&<path d="M35 135Q170 292 305 135M62 116Q170 255 278 116" stroke="#087f5b" strokeWidth="2.5" strokeDasharray="7 5" fill="none"/>}
  {view!=='normal'&&branches.map(b=><g key={b.id} onClick={()=>onSelect(b.id)} style={{cursor:'pointer'}}><path d={b.d} stroke={b.c} strokeWidth={selected===b.id?11:7} strokeLinecap="round" fill="none" opacity={selected===b.id?1:.85}/><circle cx={b.id===1?170:b.id===2?52:b.id===3?170:b.id===4?245:288} cy={b.id===1?65:b.id===2?120:b.id===3?125:b.id===4?82:120} r="11" fill={b.c} stroke="white" strokeWidth="2"/><text x={b.id===1?170:b.id===2?52:b.id===3?170:b.id===4?245:288} y={b.id===1?69:b.id===2?124:b.id===3?129:b.id===4?86:124} fill="white" fontSize="10" textAnchor="middle" fontWeight="bold">{b.id}</text></g>)}
  {view==='normal'&&<text x="170" y="310" fill="#37624b" fontSize="10" textAnchor="middle">Open-Center / Vase Shape Canopy</text>}
 </svg></div>;
}
createRoot(document.getElementById('root')).render(<App/>);
