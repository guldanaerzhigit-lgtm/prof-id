import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Award, Search, Plus, LayoutDashboard, FolderOpen, UserRound, Settings,
  FileBadge, GraduationCap, BookOpen, ShieldCheck, CalendarDays, Download,
  Eye, Trash2, X, UploadCloud, ChevronRight, Menu, Bell, FileText,
  BadgeCheck, Clock3, SlidersHorizontal
} from 'lucide-react'

const seed = [
  { id: 'demo-1', title: 'Педагогтердің біліктілігін арттыру курсы', type: 'Курс сертификаты', issuer: '«Өрлеу» БАҰО', date: '2026-02-18', number: 'ОР-2026-01842', status: 'Тексерілген', demo: true },
  { id: 'demo-2', title: 'Жоғары білім туралы диплом', type: 'Диплом', issuer: 'А. Байтұрсынұлы атындағы ҚӨУ', date: '2018-06-25', number: 'ЖБ-БАК 004821', status: 'Тексерілген', demo: true },
  { id: 'demo-3', title: 'Инклюзивті білім беру негіздері', type: 'Сертификат', issuer: 'Ұлттық білім академиясы', date: '2025-11-09', number: 'СЕР-251109', status: 'Қаралуда', demo: true }
]
const categories = ['Барлығы', 'Диплом', 'Сертификат', 'Курс сертификаты', 'Біліктілік санаты', 'Алғыс хат', 'Басқа']
const initialProfile = { name: 'Пайдаланушы', role: 'Маман', workplace: '' }
const readDocs = () => {
  try { return JSON.parse(localStorage.getItem('profid-documents') || 'null') || seed }
  catch { return seed }
}
const norm = value => String(value || '').toLocaleLowerCase('kk-KZ').normalize('NFKC').replace(/[і]/g, 'и').replace(/[ң]/g, 'н').replace(/[ғ]/g, 'г').replace(/[үұ]/g, 'у').replace(/[қ]/g, 'к').replace(/[ө]/g, 'о').replace(/[ә]/g, 'а').replace(/[һ]/g, 'х').replace(/[^a-zа-я0-9]+/gi, ' ').trim()

export default function App() {
  const [docs, setDocs] = useState(readDocs)
  const [profile, setProfile] = useState(() => {
    try { return { ...initialProfile, ...JSON.parse(localStorage.getItem('profid-profile') || '{}') } } catch { return initialProfile }
  })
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

  useEffect(() => { localStorage.setItem('profid-documents', JSON.stringify(docs)) }, [docs])
  useEffect(() => { localStorage.setItem('profid-profile', JSON.stringify(profile)) }, [profile])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 2800); return () => clearTimeout(t) }, [toast])

  const filtered = useMemo(() => docs.filter(d => {
    const text = norm([d.title, d.type, d.issuer, d.number].join(' '))
    return (!query || text.includes(norm(query))) && (category === 'Барлығы' || d.type === category)
  }), [docs, query, category])

  const saveDoc = async e => {
    e.preventDefault()
    if (!form.title.trim()) return
    let fileData = ''
    if (file) {
      if (file.size > 5 * 1024 * 1024) { setToast('Файл көлемі 5 МБ-тан аспауы керек'); return }
      fileData = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = reject
        reader.readAsDataURL(file)
      })
    }
    const item = { ...form, id: crypto.randomUUID?.() || String(Date.now()), status: 'Жеке құжат', fileData, fileName }
    setDocs(prev => [item, ...prev])
    setModal(false); setForm({ title: '', type: 'Сертификат', issuer: '', date: new Date().toISOString().slice(0,10), number: '' }); setFile(null); setFileName('')
    setToast('Құжат осы құрылғыда сақталды')
  }
  const removeDoc = id => {
    if (!confirm('Бұл құжатты өшіргіңіз келе ме?')) return
    setDocs(prev => prev.filter(d => d.id !== id)); setSelected(null); setToast('Құжат өшірілді')
  }
  const navItems = [
    { id: 'overview', label: 'Басты бет', icon: LayoutDashboard },
    { id: 'documents', label: 'Құжаттарым', icon: FolderOpen },
    { id: 'profile', label: 'Профиль', icon: UserRound }
  ]
  const openDoc = d => setSelected(d)
  const dateText = date => date ? new Date(date + 'T00:00:00').toLocaleDateString('kk-KZ', { day:'2-digit', month:'long', year:'numeric' }) : 'Күні көрсетілмеген'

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
        {active === 'profile' && <>
          <section className="page-heading"><div><div className="eyebrow">ЖЕКЕ АҚПАРАТ</div><h1>Профиль</h1><p>Өзіңіз туралы негізгі мәліметтерді толтырыңыз.</p></div></section>
          <form className="profile-card" onSubmit={e => { e.preventDefault(); setToast('Профиль сақталды') }}><div className="profile-avatar">{(profile.name || 'П').slice(0,1).toUpperCase()}</div><div className="profile-fields"><label>Аты-жөні<input value={profile.name} onChange={e => setProfile(p => ({...p, name:e.target.value}))} placeholder="Аты-жөніңіз"/></label><label>Мамандығы / рөлі<input value={profile.role} onChange={e => setProfile(p => ({...p, role:e.target.value}))} placeholder="Мысалы: Педагог"/></label><label>Жұмыс орны<input value={profile.workplace} onChange={e => setProfile(p => ({...p, workplace:e.target.value}))} placeholder="Мекеме атауы"/></label><button className="primary-btn" type="submit">Өзгерістерді сақтау</button></div></form>
        </>}
      </div>
      <footer>© {new Date().getFullYear()} PROF ID <span>Кәсіби құжаттарды басқару платформасы</span></footer>
    </main>

    {modal && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setModal(false) }}><form className="modal" onSubmit={saveDoc}><div className="modal-head"><div><div className="eyebrow">ЖАҢА ҚҰЖАТ</div><h2>Құжат қосу</h2><p>Құжат туралы ақпаратты енгізіңіз.</p></div><button type="button" className="icon-btn" onClick={() => setModal(false)}><X size={20}/></button></div><label>Құжат атауы <b className="required">*</b><input required autoFocus value={form.title} onChange={e => setForm(f => ({...f,title:e.target.value}))} placeholder="Мысалы: Біліктілікті арттыру сертификаты"/></label><div className="form-row"><label>Құжат түрі<select value={form.type} onChange={e => setForm(f => ({...f,type:e.target.value}))}>{categories.filter(c => c !== 'Барлығы').map(c => <option key={c}>{c}</option>)}</select></label><label>Берілген күні<input type="date" value={form.date} onChange={e => setForm(f => ({...f,date:e.target.value}))}/></label></div><label>Берген мекеме<input value={form.issuer} onChange={e => setForm(f => ({...f,issuer:e.target.value}))} placeholder="Ұйымның немесе оқу орнының атауы"/></label><label>Құжат нөмірі<input value={form.number} onChange={e => setForm(f => ({...f,number:e.target.value}))} placeholder="Сериясы және нөмірі"/></label><input ref={fileRef} type="file" accept=".pdf,.jpg,.jpeg,.png" hidden onChange={e => { setFile(e.target.files?.[0] || null); setFileName(e.target.files?.[0]?.name || '') }}/><button type="button" className="upload-zone" onClick={() => fileRef.current?.click()}><UploadCloud size={24}/><b>{fileName || 'Құжат файлын тіркеу'}</b><span>PDF, JPG немесе PNG · 5 МБ дейін</span></button><div className="modal-note"><ShieldCheck size={16}/> Қазіргі нұсқада ақпарат тек осы браузерде сақталады.</div><div className="modal-actions"><button type="button" className="secondary-btn" onClick={() => setModal(false)}>Болдырмау</button><button className="primary-btn" type="submit">Сақтау</button></div></form></div>}

    {selected && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setSelected(null) }}><div className="modal detail-modal"><div className="modal-head"><div><div className="eyebrow">ҚҰЖАТ АҚПАРАТЫ</div><h2>{selected.title}</h2></div><button className="icon-btn" onClick={() => setSelected(null)}><X size={20}/></button></div><div className="detail-list"><div><small>Құжат түрі</small><b>{selected.type}</b></div><div><small>Берген мекеме</small><b>{selected.issuer || 'Көрсетілмеген'}</b></div><div><small>Берілген күні</small><b>{dateText(selected.date)}</b></div><div><small>Құжат нөмірі</small><b>{selected.number || 'Көрсетілмеген'}</b></div><div><small>Мәртебесі</small><b><span className="status-pill">{selected.status}</span></b></div></div>{selected.fileData && <a className="download-link" href={selected.fileData} download={selected.fileName || 'document'}><Download size={17}/> Файлды жүктеу</a>}{!selected.fileData && <div className="modal-note"><FileText size={16}/> Бұл құжатқа файл тіркелмеген.</div>}<div className="modal-actions"><button className="danger-btn" onClick={() => removeDoc(selected.id)}><Trash2 size={16}/> Өшіру</button><button className="primary-btn" onClick={() => setSelected(null)}>Жабу</button></div></div></div>}
    {toast && <div className="toast"><BadgeCheck size={17}/>{toast}</div>}
  </div>
}

function DocumentTable({ docs, onOpen, dateText, onDelete, empty = false }) {
  if (!docs.length) return <div className="empty-state"><div><FolderOpen size={28}/></div><b>{empty ? 'Құжат табылмады' : 'Әзірге құжат жоқ'}</b><p>Іздеу шартын өзгертіңіз немесе жаңа құжат қосыңыз.</p></div>
  return <div className="table-card"><div className="table-wrap"><table><thead><tr><th>ҚҰЖАТ АТАУЫ</th><th>БЕРГЕН МЕКЕМЕ</th><th>БЕРІЛГЕН КҮНІ</th><th>МӘРТЕБЕСІ</th><th></th></tr></thead><tbody>{docs.map(d => <tr key={d.id}><td><button className="doc-name" onClick={() => onOpen(d)}><span className="doc-icon"><FileText size={18}/></span><span><b>{d.title}</b><small>{d.type} {d.number ? '· ' + d.number : ''}</small></span></button></td><td className="issuer">{d.issuer || '—'}</td><td className="date-cell">{dateText(d.date)}</td><td><span className={d.status === 'Тексерілген' ? 'status-pill verified' : 'status-pill'}>{d.status}</span></td><td><button className="row-action" title="Көру" onClick={() => onOpen(d)}><Eye size={17}/></button></td></tr>)}</tbody></table></div></div>
}