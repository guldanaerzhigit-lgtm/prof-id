import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Award, Search, Plus, LayoutDashboard, FolderOpen, UserRound, Settings,
  FileBadge, GraduationCap, BookOpen, ShieldCheck, CalendarDays, Download,
  Eye, Trash2, X, UploadCloud, ChevronRight, Menu, Bell, FileText,
  BadgeCheck, Clock3, SlidersHorizontal, LogOut
} from 'lucide-react'
import AuthScreen from './AuthScreen.jsx'
import CredentialStudio from './CredentialStudio.jsx'

const seed = []
const categories = ['Барлығы', 'Диплом', 'Сертификат', 'Курс сертификаты', 'Біліктілік санаты', 'Алғыс хат', 'Басқа']
const initialProfile = { name: '', role: 'Маман', workplace: '', qualification: '', photoData: '' }
const norm = value => String(value || '').toLocaleLowerCase('kk-KZ').normalize('NFKC').replace(/[і]/g, 'и').replace(/[ң]/g, 'н').replace(/[ғ]/g, 'г').replace(/[үұ]/g, 'у').replace(/[қ]/g, 'к').replace(/[ө]/g, 'о').replace(/[ә]/g, 'а').replace(/[һ]/g, 'х').replace(/[^a-zа-я0-9]+/gi, ' ').trim()

export default function App() {
  const [auth, setAuth] = useState({ loading: true, user: null })
  const [docs, setDocs] = useState([])
  const [profile, setProfile] = useState(initialProfile)
  const [active, setActive] = useState('overview')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('Барлығы')
  const [modal, setModal] = useState(false)
  const [selected, setSelected] = useState(null)
  const [mobileNav, setMobileNav] = useState(false)
  const [form, setForm] = useState({ title: '', type: 'Сертификат', issuer: '', date: new Date().toISOString().slice(0,10), number: '' })
  const [file, setFile] = useState(null)
  const [fileName, setFileName] = useState('')
  const [toast, setToast] = useState('')
  const fileRef = useRef(null)

  useEffect(() => {
    fetch('/api/auth/me').then(async r => {
      if (!r.ok) throw new Error('not signed in')
      const data = await r.json()
      setAuth({ loading: false, user: data.user })
      setProfile(p => ({ ...p, name: data.user.name, role: data.user.profession || 'Маман', workplace: data.user.workplace || '', qualification: data.user.qualification || '', photoData: data.user.photoData || '' }))
    }).catch(() => setAuth({ loading: false, user: null }))
  }, [])
  useEffect(() => {
    if (!auth.user) { setDocs([]); return }
    fetch('/api/documents').then(async r => {
      if (!r.ok) throw new Error('Құжаттарды жүктеу мүмкін болмады')
      const data = await r.json()
      setDocs(data.documents || [])
    }).catch(() => setToast('Құжаттарды жүктеу кезінде қате пайда болды'))
  }, [auth.user?.id])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2800); return () => clearTimeout(t) }, [toast])

  const filtered = useMemo(() => docs.filter(d => {
    const text = norm([d.title, d.type, d.issuer, d.number].join(' '))
    return (!query || text.includes(norm(query))) && (category === 'Барлығы' || d.type === category)
  }), [docs, query, category])

  const saveDoc = async e => {
    e.preventDefault()
    if (!form.title.trim()) return
    if (file && file.size > 5 * 1024 * 1024) { setToast('Файл көлемі 5 МБ-тан аспауы керек'); return }
    const payload = new FormData()
    Object.entries(form).forEach(([key, value]) => payload.append(key, value))
    if (file) payload.append('file', file)
    try {
      const response = await fetch('/api/documents', { method: 'POST', body: payload })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Құжатты сақтау мүмкін болмады')
      setDocs(data.documents || [])
      setModal(false); setForm({ title: '', type: 'Сертификат', issuer: '', date: new Date().toISOString().slice(0,10), number: '' }); setFile(null); setFileName('')
      setToast('Құжат Cloudflare жүйесінде сақталды')
    } catch (error) { setToast(error.message || 'Құжатты сақтау кезінде қате пайда болды') }
  }
  const removeDoc = async id => {
    if (!confirm('Бұл құжатты өшіргіңіз келе ме?')) return
    try {
      const response = await fetch('/api/documents/' + id, { method: 'DELETE' })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Құжатты өшіру мүмкін болмады')
      setDocs(prev => prev.filter(d => d.id !== id)); setSelected(null); setToast('Құжат өшірілді')
    } catch (error) { setToast(error.message || 'Қате пайда болды') }
  }
  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {})
    setAuth({ loading: false, user: null }); setDocs([]); setProfile(initialProfile); setActive('overview')
  }
  const navItems = [
    { id: 'overview', label: 'Басты бет', icon: LayoutDashboard },
    { id: 'documents', label: 'Құжаттарым', icon: FolderOpen },
    { id: 'credentials', label: 'Куәлік жасау', icon: FileBadge },
    { id: 'profile', label: 'Профиль', icon: UserRound }
  ]
  const openDoc = d => setSelected(d)
  const dateText = date => date ? new Date(date + 'T00:00:00').toLocaleDateString('kk-KZ', { day:'2-digit', month:'long', year:'numeric' }) : 'Күні көрсетілмеген'

  if (auth.loading) return <div className="auth-loading">PROF ID жүктелуде...</div>
  if (!auth.user) return <AuthScreen onAuth={user => { setAuth({ loading: false, user }); setProfile(p => ({ ...p, name: user.name, role: user.profession || 'Маман', workplace: user.workplace || '', qualification: user.qualification || '', photoData: user.photoData || '' })) }}/>

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
      <div className="brand"><div className="brand-mark"><Award size={22}/></div><div><b>PROF <span>ID</span></b><small>КӘСІБИ ҚҰЖАТТАР</small></div></div>
      <div className="side-label">МӘЗІР</div>
      <nav>{navItems.map(item => <button key={item.id} className={active === item.id ? 'nav-item active' : 'nav-item'} onClick={() => { setActive(item.id); setMobileNav(false) }}><item.icon size={19}/><span>{item.label}</span>{item.id === 'documents' && <em>{docs.length}</em>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="secure-card"><div className="secure-icon"><ShieldCheck size={18}/></div><b>Құжаттарыңыз бір жерде</b><p>Кәсіби жетістіктеріңізді жинақтаңыз және реттеңіз.</p></div><div className="user-mini"><div className="avatar">{(profile.name || 'П').slice(0,1).toUpperCase()}</div><div className="user-meta"><b>{profile.name || 'Пайдаланушы'}</b><small>{profile.role || 'Маман'}</small></div><button aria-label="Профиль" onClick={() => setActive('profile')}><Settings size={17}/></button></div></div>
    </aside>
    {mobileNav && <button className="scrim" onClick={() => setMobileNav(false)} aria-label="Жабу"/>}
    <main className="main-area">
      <header className="topbar"><button className="icon-btn mobile-menu" onClick={() => setMobileNav(true)}><Menu size={21}/></button><div className="breadcrumb">PROF ID <ChevronRight size={14}/> <span>{navItems.find(n => n.id === active)?.label || 'Басты бет'}</span></div><div className="top-actions"><span className="top-date"><CalendarDays size={15}/> {new Date().toLocaleDateString('kk-KZ', { day:'numeric', month:'long', year:'numeric' })}</span><button className="icon-btn" title="Хабарландырулар"><Bell size={18}/></button><div className="avatar avatar-small">{(profile.name || 'П').slice(0,1).toUpperCase()}</div></div></header>
      <div className="content">
        {active === 'overview' && <>
          <section className="welcome-row"><div><div className="eyebrow">ЖЕКЕ КАБИНЕТ</div><h1>Қош келдіңіз, {profile.name.split(' ')[0] || 'Маман'}!</h1><p>Кәсіби құжаттарыңызды бір жерден басқарыңыз.</p></div><button className="primary-btn" onClick={() => setModal(true)}><Plus size={18}/> Құжат қосу</button></section>
          <section className="stats-grid">
            <div className="stat-card"><div className="stat-icon blue"><FileBadge size={21}/></div><div><small>Барлық құжат</small><strong>{docs.length}</strong><span>Жеке қорда</span></div></div>
            <div className="stat-card"><div className="stat-icon green"><BadgeCheck size={21}/></div><div><small>Тексерілген</small><strong>{docs.filter(d => d.status === 'Тексерілген').length}</strong><span>Расталған құжат</span></div></div>
            <div className="stat-card"><div className="stat-icon orange"><Clock3 size={21}/></div><div><small>Қаралуда</small><strong>{docs.filter(d => d.status === 'Қаралуда').length}</strong><span>Тексеруді күтуде</span></div></div>
            <div className="stat-card"><div className="stat-icon purple"><GraduationCap size={21}/></div><div><small>Құжат түрлері</small><strong>{new Set(docs.map(d => d.type)).size}</strong><span>Әртүрлі санат</span></div></div>
          </section>
          <section className="section-head"><div><h2>Соңғы құжаттар</h2><p>Жақында қосылған құжаттарыңыз</p></div><button className="text-btn" onClick={() => setActive('documents')}>Барлығын көру <ChevronRight size={16}/></button></section>
          <DocumentTable docs={docs.slice(0,4)} onOpen={openDoc} dateText={dateText} onDelete={removeDoc}/>
          <section className="tip-banner"><div className="tip-symbol"><BookOpen size={23}/></div><div><b>Кәсіби портфолиоңызды толықтырыңыз</b><p>Диплом, сертификат және біліктілікті арттыру құжаттарын қосып, барлығын бір жерден сақтаңыз.</p></div><button onClick={() => setModal(true)}>Құжат қосу <ChevronRight size={16}/></button></section>
        </>}
        {active === 'documents' && <>
          <section className="page-heading"><div><div className="eyebrow">ЖЕКЕ ҚОР</div><h1>Құжаттарым</h1><p>Барлық кәсіби құжаттарыңыз бір тізімде.</p></div><button className="primary-btn" onClick={() => setModal(true)}><Plus size={18}/> Құжат қосу</button></section>
          <div className="toolbar"><div className="search-box"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Атауы, мекеме немесе нөмірі бойынша іздеу..."/>{query && <button onClick={() => setQuery('')}><X size={15}/></button>}</div><div className="filter-label"><SlidersHorizontal size={16}/><span>Санат:</span></div></div>
          <div className="chips">{categories.map(c => <button key={c} className={category === c ? 'chip selected' : 'chip'} onClick={() => setCategory(c)}>{c}</button>)}</div>
          <div className="results-label">{filtered.length} құжат табылды</div>
          <DocumentTable docs={filtered} onOpen={openDoc} dateText={dateText} onDelete={removeDoc} empty/>
        </>}
        {active === 'credentials' && <CredentialStudio profile={profile} />}
        {active === 'profile' && <>
          <section className="page-heading"><div><div className="eyebrow">ЖЕКЕ АҚПАРАТ</div><h1>Профиль</h1><p>Өзіңіз туралы негізгі мәліметтерді толтырыңыз.</p></div></section>
          <form className="profile-card" onSubmit={async e => { e.preventDefault(); try { const r = await fetch('/api/profile', { method:'PATCH', headers:{'Content-Type':'application/json'}, body:JSON.stringify({name:profile.name,profession:profile.role,workplace:profile.workplace,qualification:profile.qualification,photoData:profile.photoData}) }); const data = await r.json(); if (!r.ok) throw new Error(data.error); setAuth(a => ({...a,user:data.user})); setProfile(p => ({...p,name:data.user.name,role:data.user.profession,workplace:data.user.workplace,qualification:data.user.qualification || '',photoData:data.user.photoData || ''})); setToast('Профиль сақталды') } catch(err) { setToast(err.message || 'Сақтау кезінде қате пайда болды') } }}><div className="profile-avatar">{profile.photoData ? <img src={profile.photoData} alt="Профиль фотосы" style={{width:"100%",height:"100%",objectFit:"cover",borderRadius:"50%"}}/> : (profile.name || 'П').slice(0,1).toUpperCase()}</div><div className="profile-fields"><label>Профиль фотосы<input type="file" accept="image/*" onChange={e => { const f=e.target.files?.[0]; if(!f)return; if(f.size>2*1024*1024){setToast("Фото 2 МБ-тан аспауы керек");return;} const rd=new FileReader(); rd.onload=()=>{const im=new Image(); im.onload=()=>{const scale=Math.min(1,800/Math.max(im.width,im.height));const canvas=document.createElement("canvas");canvas.width=Math.round(im.width*scale);canvas.height=Math.round(im.height*scale);canvas.getContext("2d").drawImage(im,0,0,canvas.width,canvas.height);setProfile(p=>({...p,photoData:canvas.toDataURL("image/jpeg",0.78)}));};im.src=String(rd.result);}; rd.readAsDataURL(f); }}/></label><label>Email мекенжайы<input value={auth.user.email} readOnly/></label><label>Аты-жөні<input value={profile.name} onChange={e => setProfile(p => ({...p, name:e.target.value}))} placeholder="Аты-жөніңіз"/></label><label>Лауазымы<input value={profile.role} onChange={e => setProfile(p => ({...p, role:e.target.value}))} placeholder="Мысалы: Электромонтер"/></label><label>Жұмыс орны<input value={profile.workplace} onChange={e => setProfile(p => ({...p, workplace:e.target.value}))} placeholder="Бөлім / филиал"/></label><label>Біліктілігі<input value={profile.qualification} onChange={e => setProfile(p => ({...p, qualification:e.target.value}))} placeholder="Біліктілік санаты"/></label><button className="primary-btn" type="submit">Өзгерістерді сақтау</button><button className="secondary-btn" type="button" onClick={logout}><LogOut size={16}/> Жүйеден шығу</button></div></form>
        </>}
      </div>
      <footer>© {new Date().getFullYear()} PROF ID <span>Кәсіби құжаттарды басқару платформасы</span></footer>
    </main>

    {modal && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setModal(false) }}><form className="modal" onSubmit={saveDoc}><div className="modal-head"><div><div className="eyebrow">ЖАҢА ҚҰЖАТ</div><h2>Құжат қосу</h2><p>Құжат туралы ақпаратты енгізіңіз.</p></div><button type="button" className="icon-btn" onClick={() => setModal(false)}><X size={20}/></button></div><label>Құжат атауы <b className="required">*</b><input required autoFocus value={form.title} onChange={e => setForm(f => ({...f,title:e.target.value}))} placeholder="Мысалы: Біліктілікті арттыру сертификаты"/></label><div className="form-row"><label>Құжат түрі<select value={form.type} onChange={e => setForm(f => ({...f,type:e.target.value}))}>{categories.filter(c => c !== 'Барлығы').map(c => <option key={c}>{c}</option>)}</select></label><label>Берілген күні<input type="date" value={form.date} onChange={e => setForm(f => ({...f,date:e.target.value}))}/></label></div><label>Берген мекеме<input value={form.issuer} onChange={e => setForm(f => ({...f,issuer:e.target.value}))} placeholder="Ұйымның немесе оқу орнының атауы"/></label><label>Құжат нөмірі<input value={form.number} onChange={e => setForm(f => ({...f,number:e.target.value}))} placeholder="Сериясы және нөмірі"/></label><input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png" hidden onChange={e => { setFile(e.target.files?.[0] || null); setFileName(e.target.files?.[0]?.name || '') }}/><button type="button" className="upload-zone" onClick={() => fileRef.current?.click()}><UploadCloud size={24}/><b>{fileName || 'Құжат файлын тіркеу'}</b><span>PDF, JPG немесе PNG · 5 МБ дейін</span></button><div className="modal-note"><ShieldCheck size={16}/> Құжат деректері жеке аккаунтыңызға байланыстырылып, Cloudflare-де сақталады.</div><div className="modal-actions"><button type="button" className="secondary-btn" onClick={() => setModal(false)}>Болдырмау</button><button className="primary-btn" type="submit">Сақтау</button></div></form></div>}

    {selected && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setSelected(null) }}><div className="modal detail-modal"><div className="modal-head"><div><div className="eyebrow">ҚҰЖАТ АҚПАРАТЫ</div><h2>{selected.title}</h2></div><button className="icon-btn" onClick={() => setSelected(null)}><X size={20}/></button></div><div className="detail-list"><div><small>Құжат түрі</small><b>{selected.type}</b></div><div><small>Берген мекеме</small><b>{selected.issuer || 'Көрсетілмеген'}</b></div><div><small>Берілген күні</small><b>{dateText(selected.date)}</b></div><div><small>Құжат нөмірі</small><b>{selected.number || 'Көрсетілмеген'}</b></div><div><small>Мәртебесі</small><b><span className="status-pill">{selected.status}</span></b></div></div>{selected.fileName && <a className="download-link" href={'/api/documents/' + selected.id + '/file'}><Download size={17}/> Файлды жүктеу</a>}{!selected.fileName && <div className="modal-note"><FileText size={16}/> Бұл құжатқа файл тіркелмеген.</div>}<div className="modal-actions"><button className="danger-btn" onClick={() => removeDoc(selected.id)}><Trash2 size={16}/> Өшіру</button><button className="primary-btn" onClick={() => setSelected(null)}>Жабу</button></div></div></div>}
    {toast && <div className="toast"><BadgeCheck size={17}/>{toast}</div>}
  </div>
}

function DocumentTable({ docs, onOpen, dateText, onDelete, empty = false }) {
  if (!docs.length) return <div className="empty-state"><div><FolderOpen size={28}/></div><b>{empty ? 'Құжат табылмады' : 'Әзірге құжат жоқ'}</b><p>Іздеу шартын өзгертіңіз немесе жаңа құжат қосыңыз.</p></div>
  return <div className="table-card"><div className="table-wrap"><table><thead><tr><th>ҚҰЖАТ АТАУЫ</th><th>БЕРГЕН МЕКЕМЕ</th><th>БЕРІЛГЕН КҮНІ</th><th>МӘРТЕБЕСІ</th><th></th></tr></thead><tbody>{docs.map(d => <tr key={d.id}><td><button className="doc-name" onClick={() => onOpen(d)}><span className="doc-icon"><FileText size={18}/></span><span><b>{d.title}</b><small>{d.type} {d.number ? '· ' + d.number : ''}</small></span></button></td><td className="issuer">{d.issuer || '—'}</td><td className="date-cell">{dateText(d.date)}</td><td><span className={d.status === 'Тексерілген' ? 'status-pill verified' : 'status-pill'}>{d.status}</span></td><td><button className="row-action" title="Көру" onClick={() => onOpen(d)}><Eye size={17}/></button></td></tr>)}</tbody></table></div></div>
}