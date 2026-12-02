import { useRef, useState } from 'react'
import { Download, Printer, ImagePlus, FileBadge, ShieldCheck } from 'lucide-react'

const kinds = [
  { id:'employee', title:'Қызметтік куәлік', subtitle:'Мекеме қызметкерінің жеке куәлігі' },
  { id:'electrical', title:'Электр қауіпсіздігі куәлігі', subtitle:'Электр қондырғыларында жұмыс істеуге рұқсат' },
  { id:'exam', title:'Білімін тексеру куәлігі', subtitle:'Емтихан және комиссия нәтижелері' },
  { id:'repeat', title:'Қайта тапсыру парағы', subtitle:'Қайта тексеру нәтижелерін тіркеу' },
  { id:'extension', title:'Мерзімін ұзарту парағы', subtitle:'Куәліктің қолданылу мерзімін ұзарту' }
]
const blank = { organization:'Мекеме атауы', employee:'Аты-жөні', position:'Лауазымы', department:'Бөлім / филиал', number:'001', issued:new Date().toISOString().slice(0,10), valid:'', group:'III', voltage:'1000 В дейін', protocol:'№ 01', examDate:new Date().toISOString().slice(0,10), nextDate:'' }

export default function CredentialStudio() {
  const [kind,setKind] = useState('employee')
  const [data,setData] = useState(blank)
  const [photo,setPhoto] = useState('')
  const [notice,setNotice] = useState('')
  const photoRef = useRef(null)
  const current = kinds.find(k=>k.id===kind)
  const update = (key,value)=>setData(d=>({...d,[key]:value}))
  const date = v => v ? new Date(v+'T00:00:00').toLocaleDateString('kk-KZ') : '________________'
  const exportPng = async () => {
    const canvas=document.createElement('canvas'); canvas.width=1200; canvas.height=760
    const ctx=canvas.getContext('2d')
    ctx.fillStyle='#fffdf7';ctx.fillRect(0,0,1200,760)
    ctx.strokeStyle='#183d70';ctx.lineWidth=18;ctx.strokeRect(10,10,1180,740)
    ctx.strokeStyle='#d5b86d';ctx.lineWidth=3;ctx.strokeRect(30,30,1140,700)
    ctx.fillStyle='#183d70';ctx.textAlign='center';ctx.font='bold 34px Arial';ctx.fillText(data.organization||'Мекеме атауы',600,92)
    ctx.font='bold 30px Arial';ctx.fillText(current.title.toLocaleUpperCase('kk-KZ'),600,155)
    ctx.fillStyle='#26364d';ctx.textAlign='left';ctx.font='24px Arial'
    const lines=[['Куәлік №',data.number],['Аты-жөні',data.employee],['Лауазымы',data.position],['Бөлім / филиал',data.department],['Берілген күні',date(data.issued)],['Жарамды / келесі тексеру',date(data.valid||data.nextDate)]]
    if(kind==='electrical') lines.splice(4,0,['Электр қауіпсіздігі тобы',data.group],['Рұқсат етілген кернеу',data.voltage])
    if(['exam','repeat','extension'].includes(kind)) lines.splice(4,0,['Хаттама',data.protocol],['Тексеру күні',date(data.examDate)])
    lines.forEach((line,i)=>{const y=245+i*66;ctx.fillStyle='#6b7788';ctx.font='20px Arial';ctx.fillText(line[0],330,y);ctx.fillStyle='#172c4c';ctx.font='bold 25px Arial';ctx.fillText(line[1]||'________________',330,y+30)})
    if(photo){const img=new Image();img.src=photo;await new Promise(resolve=>{img.onload=resolve;img.onerror=resolve});if(img.width)ctx.drawImage(img,75,230,205,255)}
    ctx.fillStyle='#64748b';ctx.font='18px Arial';ctx.fillText('Қол қою орны __________________',330,660);ctx.fillText('Мөр орны',930,660)
    ctx.fillStyle='#9a3434';ctx.font='bold 22px Arial';ctx.textAlign='center';ctx.fillText('ҮЛГІ • МЕКЕМЕ ІШІНДЕ ҚОЛДАНУҒА',600,715)
    const a=document.createElement('a');a.download='prof-id-'+kind+'.png';a.href=canvas.toDataURL('image/png');a.click()
    setNotice('PNG файлы дайын')
  }
  const exportPdf = () => {
    const w=window.open('','_blank')
    if(!w){setNotice('PDF шығару үшін қалқымалы терезеге рұқсат беріңіз');return}
    const photoHtml=photo?'<img src="'+photo+'" style="width:34mm;height:43mm;object-fit:cover;float:left;margin:8mm 8mm 4mm 0">':''
    const rows=[['Куәлік №',data.number],['Аты-жөні',data.employee],['Лауазымы',data.position],['Бөлім / филиал',data.department],['Берілген күні',date(data.issued)],['Жарамды / келесі тексеру',date(data.valid||data.nextDate)]]
    if(kind==='electrical') rows.splice(4,0,['Электр қауіпсіздігі тобы',data.group],['Рұқсат етілген кернеу',data.voltage])
    if(['exam','repeat','extension'].includes(kind)) rows.splice(4,0,['Хаттама',data.protocol],['Тексеру күні',date(data.examDate)])
    w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>PROF ID</title><style>@page{size:A5 landscape;margin:10mm}body{font:14px Arial;color:#172c4c;border:4px double #183d70;padding:12mm;background:#fffdf7}h1{text-align:center;font-size:20px}h2{text-align:center;font-size:18px;margin:12mm 0}p{font-size:15px;line-height:2.2}.stamp{margin-top:15mm;color:#9a3434;text-align:center;font-weight:bold}</style></head><body><h1>'+data.organization+'</h1><h2>'+current.title+'</h2>'+photoHtml+rows.map(r=>'<p><b>'+r[0]+':</b> '+(r[1]||'________________')+'</p>').join('')+'<p>Қол қою орны: ______________________ &nbsp;&nbsp; Мөр орны</p><div class="stamp">ҮЛГІ • МЕКЕМЕ ІШІНДЕ ҚОЛДАНУҒА</div><script>window.onload=()=>window.print()<\/script></body></html>')
    w.document.close();setNotice('PDF сақтау терезесі ашылды: «Save as PDF» таңдаңыз')
  }
  return <div className="credential-studio">
    <section className="page-heading"><div><div className="eyebrow">ҚҰЖАТ ҚҰРАСТЫРУ</div><h1>Қызметтік куәлік жасау</h1><p>Үлгіні таңдаңыз, деректерді толтырыңыз және PNG немесе PDF етіп шығарыңыз.</p></div></section>
    <div className="credential-layout">
      <div className="credential-editor">
        <label>Куәлік түрі<select value={kind} onChange={e=>setKind(e.target.value)}>{kinds.map(k=><option value={k.id} key={k.id}>{k.title}</option>)}</select></label>
        <label>Мекеме атауы<input value={data.organization} onChange={e=>update('organization',e.target.value)}/></label>
        <label>Қызметкердің аты-жөні<input value={data.employee} onChange={e=>update('employee',e.target.value)}/></label>
        <label>Лауазымы<input value={data.position} onChange={e=>update('position',e.target.value)}/></label>
        <label>Бөлім / филиал<input value={data.department} onChange={e=>update('department',e.target.value)}/></label>
        <div className="credential-fields-two"><label>Куәлік нөмірі<input value={data.number} onChange={e=>update('number',e.target.value)}/></label><label>Берілген күні<input type="date" value={data.issued} onChange={e=>update('issued',e.target.value)}/></label></div>
        {kind==='electrical'&&<><label>Электр қауіпсіздігі тобы<input value={data.group} onChange={e=>update('group',e.target.value)}/></label><label>Рұқсат етілген кернеу<input value={data.voltage} onChange={e=>update('voltage',e.target.value)}/></label></>}
        {['exam','repeat','extension'].includes(kind)&&<><label>Хаттама нөмірі<input value={data.protocol} onChange={e=>update('protocol',e.target.value)}/></label><label>Тексеру күні<input type="date" value={data.examDate} onChange={e=>update('examDate',e.target.value)}/></label><label>Келесі тексеру / ұзарту күні<input type="date" value={data.nextDate} onChange={e=>update('nextDate',e.target.value)}/></label></>}
        <label>Жарамдылық мерзімі<input type="date" value={data.valid} onChange={e=>update('valid',e.target.value)}/></label>
        <input ref={photoRef} hidden type="file" accept="image/*" onChange={e=>{const f=e.target.files?.[0];if(f){const r=new FileReader();r.onload=()=>setPhoto(String(r.result));r.readAsDataURL(f)}}}/>
        <button className="secondary-btn" type="button" onClick={()=>photoRef.current?.click()}><ImagePlus size={16}/> Қызметкер фотосын қосу</button>
        <div className="credential-export"><button className="primary-btn" onClick={exportPng}><Download size={16}/> PNG жүктеу</button><button className="secondary-btn" onClick={exportPdf}><Printer size={16}/> PDF шығару</button></div>
        <div className="modal-note"><ShieldCheck size={16}/> Бұл — мекеме ішіндегі дизайн үлгісі. Ресми куәлік ретінде тек уәкілетті тұлға бекіткеннен кейін қолданыңыз.</div>
        {notice&&<div className="credential-notice">{notice}</div>}
      </div>
      <div className="credential-preview-wrap"><div className="credential-preview" id="credential-preview"><div className="credential-preview-inner"><div className="credential-org">{data.organization}</div><div className="credential-title">{current.title}</div><div className="credential-body">{photo?<img src={photo} alt="Қызметкер фотосы"/>:<div className="credential-photo-placeholder">ФОТО</div>}<div className="credential-info"><div><small>Куәлік №</small><b>{data.number||'—'}</b></div><div><small>Аты-жөні</small><b>{data.employee||'—'}</b></div><div><small>Лауазымы</small><b>{data.position||'—'}</b></div><div><small>Бөлім / филиал</small><b>{data.department||'—'}</b></div>{kind==='electrical'&&<><div><small>Электр қауіпсіздігі тобы</small><b>{data.group}</b></div><div><small>Рұқсат етілген кернеу</small><b>{data.voltage}</b></div></>}{['exam','repeat','extension'].includes(kind)&&<><div><small>Хаттама</small><b>{data.protocol}</b></div><div><small>Тексеру күні</small><b>{date(data.examDate)}</b></div></>}<div><small>Берілген күні</small><b>{date(data.issued)}</b></div><div><small>Жарамдылық мерзімі</small><b>{date(data.valid||data.nextDate)}</b></div></div></div><div className="credential-sign"><span>Қол қою орны __________________</span><span>Мөр орны</span></div><div className="credential-sample">ҮЛГІ • МЕКЕМЕ ІШІНДЕ ҚОЛДАНУҒА</div></div></div><p className="credential-caption"><FileBadge size={15}/> Алдын ала қарау • {current.subtitle}</p></div>
    </div>
  </div>
}
