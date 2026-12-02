import { useRef,useState } from 'react'
import { Download,Printer,ImagePlus,FileBadge,ShieldCheck } from 'lucide-react'
const kinds=[
 {id:'employee',title:'ҚЫЗМЕТТІК КУӘЛІК',sub:'Мекеме қызметкерінің куәлігі'},
 {id:'exam',title:'БІЛІМІН ТЕКСЕРУ КУӘЛІГІ',sub:'Емтихан және комиссия қорытындысы'},
 {id:'electrical',title:'ЭЛЕКТР ҚАУІПСІЗДІГІ КУӘЛІГІ',sub:'Электр қондырғыларында жұмыс істеуге рұқсат'}
]
const blank={organization:'Мекеме атауы',employee:'Аты-жөні',position:'Лауазымы',department:'Бөлім / филиал',number:'001',issued:new Date().toISOString().slice(0,10),valid:'',group:'III',voltage:'1000 В дейін',role:'Электромонтер',protocol:'',protocolDate:'',chair:'',members:'',reason:'',basis:'',extension1:'',extension2:'',extension3:''}
const makeRows=()=>Array.from({length:4},()=>({date:'',reason:'',group:'',grade:'',next:'',sign:''}))
const fmt=v=>v?new Date(v+'T00:00:00').toLocaleDateString('kk-KZ'):''
export default function CredentialStudio(){
 const [kind,setKind]=useState('employee'),[data,setData]=useState(blank),[photo,setPhoto]=useState(''),[rows,setRows]=useState(makeRows()),[notice,setNotice]=useState('')
 const photoRef=useRef(null),current=kinds.find(k=>k.id===kind),update=(k,v)=>setData(d=>({...d,[k]:v})),rowUpdate=(i,k,v)=>setRows(a=>a.map((r,n)=>n===i?{...r,[k]:v}:r))
 const draw=async()=>{
  const c=document.createElement('canvas');c.width=2400;c.height=1650;const x=c.getContext('2d')
  const page=(left)=>{x.fillStyle='#fffdf8';x.fillRect(left,0,1200,1650);x.strokeStyle='#164d68';x.lineWidth=30;x.strokeRect(left+15,15,1170,1620);x.strokeStyle='#c7a76a';x.lineWidth=5;x.strokeRect(left+48,48,1104,1554)}
  page(0);page(1200);x.fillStyle=kind==='employee'?'#164c77':kind==='exam'?'#286c75':'#762d40';x.fillRect(1185,0,30,1650)
  const center=(s,y,size=40,color='#24334a')=>{x.textAlign='center';x.fillStyle=color;x.font='bold '+size+'px Arial';x.fillText(s,600,y,980)}
  const line=(label,value,y,left=100,width=1000)=>{x.textAlign='left';x.fillStyle='#596779';x.font='25px Arial';x.fillText(label,left,y);x.fillStyle='#172c4c';x.font='bold 30px Arial';x.fillText(value||'________________________________',left,y+43,width)}
  const stamp=(left,y)=>{x.save();x.translate(left,y);x.strokeStyle='#4c80a3';x.lineWidth=5;x.beginPath();x.arc(0,0,105,0,Math.PI*2);x.stroke();x.beginPath();x.arc(0,0,88,0,Math.PI*2);x.stroke();x.fillStyle='#4c80a3';x.textAlign='center';x.font='bold 18px Arial';x.fillText('МЕКЕМЕ МӨРІ',0,8);x.restore()}
  center(data.organization,145,36,kind==='employee'?'#164c77':'#24334a')
  center(current.title,265,40)
  center('№ '+data.number,335,28)
  if(photo){const im=new Image();im.src=photo;await new Promise(r=>{im.onload=r;im.onerror=r});if(im.width)x.drawImage(im,105,410,350,455)}
  line('Тегі, аты-жөні',data.employee,440,500,600);line('Лауазымы',data.position,590,500,600);line('Бөлім / филиал',data.department,740,500,600)
  if(kind==='electrical'){line('Біліктілігі',data.role,890,500,600);line('Қауіпсіздік тобы',data.group,1040,500,600);line('Рұқсат етілген кернеу',data.voltage,1190,500,600)}
  line('Берілген күні',fmt(data.issued),kind==='electrical'?1370:950,105,360);line('Жарамды мерзімі',fmt(data.valid),kind==='electrical'?1470:1070,500,600)
  x.fillStyle='#27384f';x.font='24px Arial';x.textAlign='left';x.fillText('М.П. ______________',105,1530);x.fillText('Қолы ______________',700,1530);stamp(900,1160)
  center('АРТҚЫ БЕТ',1200+600,110,'#fffdf8')
  if(kind==='employee'){
   x.textAlign='center';x.fillStyle='#24334a';x.font='bold 36px Arial';x.fillText('БЕРІЛГЕН УАҚЫТТЫ ҰЗАРТУ',1800,185)
   ;[0,1,2,3].forEach(i=>{const yy=340+i*290;x.textAlign='left';x.fillStyle='#24334a';x.font='bold 28px Arial';x.fillText('HR / КАДР БӨЛІМІ',1300,yy);x.font='25px Arial';x.fillText('Куәлік мерзімі '+(i+1)+' рет ұзартылды',1300,yy+70);x.fillText('Күні: ______________________',1300,yy+135);x.fillText('Жауапты тұлға: ______________',1300,yy+200);if(i<3){x.strokeStyle='#d5d0c7';x.beginPath();x.moveTo(1300,yy+240);x.lineTo(2300,yy+240);x.stroke()}});stamp(2150,1380)
  }else if(kind==='exam'){
   x.textAlign='center';x.fillStyle='#24334a';x.font='bold 34px Arial';x.fillText('ҚАЙТА ТАПСЫРУ ЕМТИХАНЫ ТУРАЛЫ МӘЛІМЕТ',1800,180)
   const labels=[['Лауазымы',data.position],['Жұмыс орны',data.department],['Емтихан тапсыратын ереже',data.reason],['Негіздеме',data.basis],['Хаттама №',data.protocol],['Емтихан күні',fmt(data.protocolDate)],['Комиссия төрағасы',data.chair],['Комиссия мүшелері',data.members]]
   labels.forEach((r,i)=>{const yy=330+i*135;x.textAlign='left';x.fillStyle='#34445a';x.font='23px Arial';x.fillText(r[0],1320,yy);x.fillStyle='#1d2d45';x.font='bold 27px Arial';x.fillText(r[1]||'________________________________',1320,yy+43,820);x.strokeStyle='#b7bdc5';x.beginPath();x.moveTo(1320,yy+60);x.lineTo(2280,yy+60);x.stroke()});stamp(2150,1450)
  }else{
   x.textAlign='center';x.fillStyle='#24334a';x.font='bold 35px Arial';x.fillText('НОРМАТИВТІК ҚҰЖАТТАР БОЙЫНША',1800,150);x.fillText('БІЛІМІН ТЕКСЕРУ НӘТИЖЕЛЕРІ',1800,200)
   x.textAlign='left';x.font='24px Arial';x.fillText('Қызметкер: '+data.employee,1300,270);x.fillText('Тобы: '+data.group,1300,320)
   const xs=[1300,1460,1640,1800,1940,2160,2300],heads=['Күні','Себебі','Тобы','Жалпы баға','Келесі тексеру','Төраға қолы']
   const top=390,rh=220;x.strokeStyle='#667085';x.lineWidth=2
   for(const xx of xs){x.beginPath();x.moveTo(xx,top);x.lineTo(xx,top+rh*4);x.stroke()}for(let i=0;i<=4;i++){x.beginPath();x.moveTo(1300,top+i*rh);x.lineTo(2300,top+i*rh);x.stroke()}
   x.fillStyle='#24334a';x.font='bold 19px Arial';heads.forEach((h,i)=>{const words=h.split(' ');words.forEach((w,j)=>x.fillText(w,xs[i]+5,top+34+j*23))})
   x.font='19px Arial';rows.forEach((r,i)=>[fmt(r.date),r.reason,r.group,r.grade,fmt(r.next),r.sign].forEach((v,j)=>x.fillText(String(v||'').slice(0,16),xs[j]+5,top+(i+1)*rh+60)))
   x.font='24px Arial';x.fillText('Комиссия төрағасы: _________________________',1300,1370);x.fillText('Мөр орны',1300,1460);stamp(2150,1450)
  }
  x.textAlign='center';x.fillStyle='#9a3434';x.font='bold 22px Arial';x.fillText('ҮЛГІ • МЕКЕМЕ ІШІНДЕ ҚОЛДАНУҒА',600,1600);x.fillText('ҮЛГІ • МЕКЕМЕ ІШІНДЕ ҚОЛДАНУҒА',1800,1600)
  return c
 }
 const png=async()=>{const c=await draw(),a=document.createElement('a');a.download='prof-id-'+kind+'.png';a.href=c.toDataURL('image/png');a.click();setNotice('Кітапша макеті PNG форматында жүктелді')}
 const pdf=async()=>{const c=await draw(),w=window.open('','_blank');if(!w){setNotice('PDF шығару үшін қалқымалы терезеге рұқсат беріңіз');return}w.document.write('<html><head><meta charset="utf-8"><style>@page{size:A4 landscape;margin:0}html,body{margin:0}img{width:297mm;height:210mm}</style></head><body><img src="'+c.toDataURL('image/png')+'"><script>window.onload=()=>window.print()<\\/script></body></html>');w.document.close();setNotice('PDF сақтау үшін «Save as PDF» таңдаңыз')}
 const input=(label,key,type='text')=><label>{label}<input type={type} value={data[key]} onChange={e=>update(key,e.target.value)}/></label>
 return <div className="credential-studio"><section className="page-heading"><div><div className="eyebrow">ҚҰЖАТ ҚҰРАСТЫРУ</div><h1>Қызметтік куәлік үлгілері</h1><p>Суреттегі кітапша үлгілеріне жақын үш түрлі макет.</p></div></section><div className="credential-layout booklet-layout"><div className="credential-editor">
 <label>Куәлік түрі<select value={kind} onChange={e=>setKind(e.target.value)}>{kinds.map(k=><option value={k.id} key={k.id}>{k.title}</option>)}</select></label>
 {input('Мекеме атауы','organization')}{input('Тегі, аты-жөні','employee')}{input('Лауазымы','position')}{input('Бөлім / филиал','department')}
 <div className="credential-fields-two">{input('Куәлік №','number')}{input('Берілген күні','issued','date')}</div>
 {kind==='electrical'&&<>{input('Біліктілігі','role')}{input('Электр қауіпсіздігі тобы','group')}{input('Рұқсат етілген кернеу','voltage')}{input('Жарамды мерзімі','valid','date')}<div className="credential-form-divider">Артқы бет — білімін тексеру кестесі</div>{rows.map((r,i)=><div className="booklet-row-editor" key={i}><b>Тексеру {i+1}</b><div className="credential-fields-two"><label>Күні<input type="date" value={r.date} onChange={e=>rowUpdate(i,'date',e.target.value)}/></label><label>Келесі тексеру<input type="date" value={r.next} onChange={e=>rowUpdate(i,'next',e.target.value)}/></label></div><div className="credential-fields-two"><label>Себебі<input value={r.reason} onChange={e=>rowUpdate(i,'reason',e.target.value)}/></label><label>Тобы<input value={r.group} onChange={e=>rowUpdate(i,'group',e.target.value)}/></label></div><label>Жалпы баға / қолы<input value={r.grade} onChange={e=>rowUpdate(i,'grade',e.target.value)}/></label></div>)}</>}
 {kind==='employee'&&<>{input('Жарамды мерзімі','valid','date')}<div className="credential-form-divider">Артқы бет — мерзімін ұзарту</div>{[1,2,3,4].map(i=><div className="booklet-row-editor" key={i}><b>Ұзарту {i}</b>{input('Ұзарту күні','extension'+i,'date')}</div>)}</>}
 {kind==='exam'&&<><div className="credential-form-divider">Артқы бет — емтихан деректері</div>{input('Жұмыс орны','department')}{input('Ереже / емтихан тақырыбы','reason')}{input('Негіздеме','basis')}{input('Хаттама №','protocol')}{input('Емтихан күні','protocolDate','date')}{input('Комиссия төрағасы','chair')}{input('Комиссия мүшелері','members')}</>}
 <input ref={photoRef} hidden type="file" accept="image/*" onChange={e=>{const f=e.target.files?.[0];if(f){const rd=new FileReader();rd.onload=()=>setPhoto(String(rd.result));rd.readAsDataURL(f)}}}/><button className="secondary-btn" onClick={()=>photoRef.current?.click()}><ImagePlus size={16}/> Фото қосу</button><div className="credential-export"><button className="primary-btn" onClick={png}><Download size={16}/> PNG жүктеу</button><button className="secondary-btn" onClick={pdf}><Printer size={16}/> PDF шығару</button></div><div className="modal-note"><ShieldCheck size={16}/> Бұл — мекеме ішіндегі үлгі. Ресми куәлікті мекеме уәкілетті тұлғасы бекітеді.</div>{notice&&<div className="credential-notice">{notice}</div>}
 </div><div className="credential-preview-wrap"><div className="booklet-spread"><div className="booklet-page"><div className="booklet-inner-border"><div className="booklet-org">{data.organization}</div><div className="booklet-heading">{current.title}</div><div className="booklet-no">№ {data.number}</div><div className="booklet-front-content">{photo?<img src={photo} alt="Қызметкер фотосы"/>:<div className="booklet-photo-placeholder">ФОТО</div>}<div className="booklet-front-fields">{[['Тегі, аты-жөні',data.employee],['Лауазымы',data.position],['Бөлім / филиал',data.department],...(kind==='electrical'?[['Біліктілігі',data.role],['Қауіпсіздік тобы',data.group],['Кернеу',data.voltage]]:[]),['Берілген күні',fmt(data.issued)],...(kind!=='exam'?[['Жарамды мерзімі',fmt(data.valid)]]:[])].map(([l,v])=><div key={l}><small>{l}</small><b>{v||'________________'}</b></div>)}</div></div><div className="booklet-sign"><span>М.П. ____________</span><span>Қолы __________</span></div><div className="booklet-sample">ҮЛГІ • МЕКЕМЕ ІШІНДЕ ҚОЛДАНУҒА</div></div></div><div className="booklet-fold"></div><div className="booklet-page"><div className="booklet-inner-border">
 {kind==='employee'&&<><div className="booklet-back-title">БЕРІЛГЕН УАҚЫТТЫ ҰЗАРТУ</div>{[1,2,3,4].map(i=><div className="booklet-extension" key={i}><b>HR / КАДР БӨЛІМІ</b><span>Куәлік мерзімі ұзартылды</span><span>Күні: {fmt(data['extension'+i])||'________________'}</span><span>Жауапты тұлға: __________________</span></div>)}</>}
 {kind==='exam'&&<><div className="booklet-back-title">ҚАЙТА ТАПСЫРУ ЕМТИХАНЫ ТУРАЛЫ МӘЛІМЕТ</div>{[['Лауазымы',data.position],['Жұмыс орны',data.department],['Ереже / емтихан тақырыбы',data.reason],['Негіздеме',data.basis],['Хаттама №',data.protocol],['Емтихан күні',fmt(data.protocolDate)],['Комиссия төрағасы',data.chair],['Комиссия мүшелері',data.members]].map(([l,v])=><div className="booklet-exam-line" key={l}><small>{l}</small><b>{v||'________________________________'}</b></div>)}</>}
 {kind==='electrical'&&<><div className="booklet-back-title">НОРМАТИВТІК ҚҰЖАТТАР БОЙЫНША БІЛІМІН ТЕКСЕРУ НӘТИЖЕЛЕРІ</div><div className="booklet-back-person"><b>{data.employee}</b><span>{data.position} • {data.group} топ</span></div><table className="booklet-table"><thead><tr><th>Күні</th><th>Себебі</th><th>Тобы</th><th>Жалпы баға</th><th>Келесі тексеру</th><th>Төраға қолы</th></tr></thead><tbody>{rows.map((r,i)=><tr key={i}><td>{fmt(r.date)}</td><td>{r.reason}</td><td>{r.group}</td><td>{r.grade}</td><td>{fmt(r.next)}</td><td>{r.sign}</td></tr>)}</tbody></table><div className="booklet-back-sign">Комиссия төрағасы: __________________<br/>Мөр орны: __________________</div></>}
 <div className="booklet-sample">ҮЛГІ • МЕКЕМЕ ІШІНДЕ ҚОЛДАНУҒА</div></div></div></div><p className="credential-caption"><FileBadge size={15}/> Ашылған кітапша • алдын ала қарау</p></div></div></div>
}