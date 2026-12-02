import { useState } from 'react'
import { Award, Mail, LockKeyhole, UserRound, Eye, EyeOff, ArrowRight, ShieldCheck } from 'lucide-react'

export default function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async e => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const response = await fetch(mode === 'register' ? '/api/auth/register' : '/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mode === 'register' ? { name, email, password } : { email, password })
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Қате орын алды. Қайталап көріңіз.')
      onAuth(data.user)
    } catch (err) {
      setError(err.message || 'Сервермен байланыс болмады.')
    } finally {
      setBusy(false)
    }
  }

  return <div className="auth-page">
    <div className="auth-card">
      <div className="auth-brand"><div className="brand-mark"><Award size={23}/></div><div><b>PROF <span>ID</span></b><small>КӘСІБИ ҚҰЖАТТАР ПЛАТФОРМАСЫ</small></div></div>
      <div className="auth-heading"><div className="eyebrow">ЖЕКЕ КАБИНЕТ</div><h1>{mode === 'register' ? 'Аккаунт ашу' : 'Қош келдіңіз!'}</h1><p>{mode === 'register' ? 'PROF ID жүйесінде жеке кабинетіңізді жасаңыз.' : 'Құжаттарыңызға қол жеткізу үшін жүйеге кіріңіз.'}</p></div>
      <div className="auth-tabs"><button className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setError('') }}>Кіру</button><button className={mode === 'register' ? 'active' : ''} onClick={() => { setMode('register'); setError('') }}>Тіркелу</button></div>
      <form className="auth-form" onSubmit={submit}>
        {mode === 'register' && <label>Аты-жөніңіз<div className="auth-input"><UserRound size={17}/><input required minLength={2} maxLength={100} value={name} onChange={e => setName(e.target.value)} placeholder="Аты-жөніңізді енгізіңіз"/></div></label>}
        <label>Email мекенжайы<div className="auth-input"><Mail size={17}/><input required type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="example@mail.com"/></div></label>
        <label>Құпиясөз<div className="auth-input"><LockKeyhole size={17}/><input required type={showPassword ? 'text' : 'password'} minLength={mode === 'register' ? 10 : 1} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} placeholder={mode === 'register' ? 'Кемінде 10 таңба' : 'Құпиясөзіңіз'}/><button type="button" onClick={() => setShowPassword(v => !v)} aria-label="Құпиясөзді көрсету">{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label>
        {error && <div className="auth-error">{error}</div>}
        <button className="primary-btn auth-submit" disabled={busy} type="submit">{busy ? 'Күтіңіз...' : mode === 'register' ? 'Тіркелу' : 'Жеке кабинетке кіру'} <ArrowRight size={17}/></button>
      </form>
      <div className="auth-security"><ShieldCheck size={17}/><span>Деректеріңіз қорғалған. Құпиясөз қауіпсіз хэш түрінде сақталады.</span></div>
      {mode === 'register' && <p className="auth-footnote">Тіркелу үшін ЖСН қажет емес. Қазір email растау хаты жіберілмейді.</p>}
    </div>
    <div className="auth-footer">© {new Date().getFullYear()} PROF ID · Кәсіби құжаттарыңыз әрдайым қолжетімді</div>
  </div>
}