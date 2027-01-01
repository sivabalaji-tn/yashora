import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, BarChart3, Bell, BellOff, BellRing, Boxes, Check, Eye, EyeOff, FileText, Globe, Inbox, LayoutDashboard, LogOut, Megaphone, MessageCircle, Package, Phone, Plus, Printer, RefreshCw, Search, ShoppingBag, Sparkles, Trash2, UserRound, Volume2, VolumeX, X } from 'lucide-react'
import { AnnouncementBar } from './Announcement'
import { Bottle } from './Bottle'
import { OwnerProfile } from './OwnerProfile'
import {
 getAlertSoundEnabled, getNotificationPermission, playAlertChime,
 requestNotificationPermission, setAlertSoundEnabled, showEnquiryNotification, type AlertPermission
} from './alerts'
import {
 type Store, type Product, type Settings, type Offer, type Bill, type BillLine, type Enquiry, type EnquiryStatus, type AnnouncementStyle, type AnnouncementSpeed, type BottleStyle,
 BOTTLE_COLORS, LOCAL_ADMIN_SESSION_KEY, supabase, verifyLocalAdmin, getAnnouncementStyle,
 saveProduct, removeProduct, saveSettings, saveBill, removeBill, updateEnquiry, removeEnquiry, telLink, customerWhatsApp, uploadImage, money
} from './data'

type Props = { store: Store; update: (fn: (s: Store) => Store) => void; reload: () => Promise<void> }
const message = (e: unknown) => e instanceof Error ? e.message : String(e)
const presetClass = (name: string) => 'preset-' + name.toLowerCase().replace(/\s+/g, '-')

function readLocalSession(): boolean {
 try { return sessionStorage.getItem(LOCAL_ADMIN_SESSION_KEY) === '1' } catch { return false }
}

export function Admin(props: Props) {
 const [session, setSession] = useState<string | null>(null)
 const [localAllowed, setLocalAllowed] = useState<boolean>(() => !supabase && readLocalSession())
 const [allowed, setAllowed] = useState(false)
 const [checking, setChecking] = useState(!!supabase)
 const [email, setEmail] = useState('')
 const [password, setPassword] = useState('')
 const [showPassword, setShowPassword] = useState(false)
 const [signingIn, setSigningIn] = useState(false)
 const [err, setErr] = useState('')
 const [loadErr, setLoadErr] = useState('')

 useEffect(() => {
  if (!supabase) return
  const client = supabase
  let live = true
  client.auth.getSession()
   .then(({ data, error }) => {
    if (!live) return
    if (error) { setErr(error.message); setSession(''); setChecking(false); return }
    setSession(data.session?.user.id || '')
   })
   .catch(e => {
    if (!live) return
    setErr(message(e))
    setSession('')
    setChecking(false)
   })
  const { data } = client.auth.onAuthStateChange((_e, s) => setSession(s?.user.id || ''))
  return () => { live = false; data.subscription.unsubscribe() }
 }, [])

 useEffect(() => {
  if (!supabase || session === null) return
  if (!session) { setAllowed(false); setChecking(false); return }
  let live = true
  setChecking(true)
  Promise.resolve(supabase.from('admin_users').select('user_id').eq('user_id', session).maybeSingle())
   .then(({ data, error }) => {
    if (!live) return
    setAllowed(!!data && !error)
    setChecking(false)
    if (error) setErr(error.message)
   })
   .catch(e => {
    if (!live) return
    setAllowed(false)
    setChecking(false)
    setErr(message(e))
   })
  return () => { live = false }
 }, [session])

 const { reload } = props
 const reloadedFor = useRef('')
 useEffect(() => {
  if (!allowed || !session) { reloadedFor.current = ''; return }
  if (reloadedFor.current === session) return
  reloadedFor.current = session
  let live = true
  reload()
   .then(() => { if (live) setLoadErr('') })
   .catch(e => { if (live) setLoadErr(message(e)) })
  return () => { live = false }
 }, [allowed, session, reload])

 async function signIn(e: FormEvent) {
  e.preventDefault()
  setErr('')
  const cleanEmail = email.trim()
  if (!cleanEmail || !password) { setErr('Enter your email and password.'); return }
  setSigningIn(true)
  try {
   if (supabase) {
    const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password })
    if (error) setErr(error.message)
   } else {
    const ok = await verifyLocalAdmin(cleanEmail, password)
    if (!ok) {
     setErr('Invalid email or password.')
     return
    }
    try { sessionStorage.setItem(LOCAL_ADMIN_SESSION_KEY, '1') } catch {}
    setLocalAllowed(true)
    setPassword('')
   }
  } catch (error) {
   setErr(message(error))
  } finally {
   setSigningIn(false)
  }
 }

 async function signOut() {
  setErr('')
  setLoadErr('')
  setPassword('')
  if (supabase) {
   try { await supabase.auth.signOut() } catch (e) { setErr(message(e)) }
  } else {
   try { sessionStorage.removeItem(LOCAL_ADMIN_SESSION_KEY) } catch {}
   setLocalAllowed(false)
  }
 }

 const isAuthenticated = supabase ? allowed : localAllowed
 if (checking) return <main className="empty">Checking admin access…</main>
 if (!isAuthenticated) {
  return <main className="auth-page"><div className="auth-panel">
   <div className="eyebrow">YASHORA MANAGEMENT</div>
   <h2>Admin sign in</h2>
   {supabase && session ? <>
    <p className="muted">This account does not have admin access.</p>
    <button className="outline-button" onClick={() => void signOut()}>Sign out</button>
   </> : <form onSubmit={e => void signIn(e)}>
    <label>Email
     <input type="email" autoComplete="email" placeholder="business@yashora.com" value={email} onChange={e => setEmail(e.target.value)} required />
    </label>
    <label>Password
     <div className="password-field">
      <input type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required />
      <button type="button" className="password-toggle" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
       {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
     </div>
    </label>
    <button className="gold-button" disabled={signingIn}>{signingIn ? 'Signing in…' : 'Sign in'}</button>
   </form>}
   {err && <p className="form-error" role="alert">{err}</p>}
   <Link to="/" className="back-link"><ArrowLeft size={16} /> Back to website</Link>
  </div></main>
 }
 return <Dashboard {...props} onSignOut={() => void signOut()} loadError={loadErr} clearLoadError={() => setLoadErr('')} />
}

const tabs = [['Overview', LayoutDashboard], ['Enquiries', Inbox], ['Products', Package], ['Inventory', Boxes], ['Homepage', Megaphone], ['Offers', Sparkles], ['Analytics', BarChart3], ['Billing', FileText], ['Owner', UserRound]] as const

function Dashboard({ store, update, reload, onSignOut, loadError, clearLoadError }: Props & { onSignOut: () => void; loadError: string; clearLoadError: () => void }) {
 const [tab, setTab] = useState('Overview')
 const [notice, setNotice] = useState('')
 const [edit, setEdit] = useState<Product | null>(null)
 const [search, setSearch] = useState('')
 const [notifPerm, setNotifPerm] = useState<AlertPermission>(() => getNotificationPermission())
 const [soundOn, setSoundOn] = useState<boolean>(() => getAlertSoundEnabled())
 const [liveState, setLiveState] = useState<'connecting' | 'live' | 'offline'>(supabase ? 'connecting' : 'live')
 const [unseenAlerts, setUnseenAlerts] = useState(0)
 const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
 const baseTitle = useRef<string>(typeof document !== 'undefined' ? document.title : 'Yashora Perfumes')
 const seenEnquiryIds = useRef<Set<string>>(new Set(store.enquiries.map(e => e.id)))
 const soundRef = useRef(soundOn)
 const notifyRef = useRef<(s: string) => void>(() => {})

 useEffect(() => { soundRef.current = soundOn }, [soundOn])
 useEffect(() => {
  for (const e of store.enquiries) seenEnquiryIds.current.add(e.id)
 }, [store.enquiries])

 useEffect(() => () => {
  if (toastTimer.current) clearTimeout(toastTimer.current)
  document.title = baseTitle.current
 }, [])

 const notify = (s: string) => {
  setNotice(s)
  if (toastTimer.current) clearTimeout(toastTimer.current)
  toastTimer.current = setTimeout(() => setNotice(''), 5000)
 }
 notifyRef.current = notify

 // Clear unseen tab title alert when window becomes visible again
 useEffect(() => {
  const clear = () => {
   if (!document.hidden) setUnseenAlerts(0)
  }
  document.addEventListener('visibilitychange', clear)
  window.addEventListener('focus', clear)
  return () => {
   document.removeEventListener('visibilitychange', clear)
   window.removeEventListener('focus', clear)
  }
 }, [])

 useEffect(() => {
  document.title = unseenAlerts > 0 ? `(${unseenAlerts}) New Enquiry | Yashora Admin` : baseTitle.current
 }, [unseenAlerts])

 // Handle a newly arrived customer enquiry (toast + sound + native browser notification)
 const handleIncomingEnquiry = useRef<(enq: Enquiry) => void>(() => {})
 handleIncomingEnquiry.current = (enq: Enquiry) => {
  if (!enq?.id || seenEnquiryIds.current.has(enq.id)) return
  seenEnquiryIds.current.add(enq.id)
  update(s => ({ ...s, enquiries: [enq, ...s.enquiries.filter(x => x.id !== enq.id)] }))
  if (soundRef.current) playAlertChime()
  notifyRef.current(`New enquiry from ${enq.customerName} for ${enq.productName}!`)
  if (document.hidden) setUnseenAlerts(n => n + 1)
  showEnquiryNotification(enq, () => {
   setTab('Enquiries')
   setSearch('')
   setUnseenAlerts(0)
  })
 }

 // Live Supabase Realtime listener (plus cross-tab localStorage listener in local preview mode)
 useEffect(() => {
  if (supabase) {
   const client = supabase
   setLiveState('connecting')
   const channel = client
    .channel('yashora-enquiries-live')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'enquiries' }, payload => {
     const enq = (payload.new as { data?: Enquiry } | null)?.data
     if (enq?.id) handleIncomingEnquiry.current(enq)
    })
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'enquiries' }, payload => {
     const enq = (payload.new as { data?: Enquiry } | null)?.data
     if (enq?.id) {
      update(s => ({ ...s, enquiries: s.enquiries.map(x => x.id === enq.id ? enq : x) }))
     }
    })
    .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'enquiries' }, payload => {
     const oldId = (payload.old as { id?: string } | null)?.id
     if (oldId) {
      update(s => ({ ...s, enquiries: s.enquiries.filter(x => x.id !== oldId) }))
     }
    })
    .subscribe(status => {
     if (status === 'SUBSCRIBED') setLiveState('live')
     else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') setLiveState('offline')
    })
   return () => { void client.removeChannel(channel) }
  }
  const onStorage = (ev: StorageEvent) => {
   if (ev.key !== 'yashora-catalogue-v1' || !ev.newValue) return
   try {
    const parsed = JSON.parse(ev.newValue) as { enquiries?: Enquiry[] }
    if (!Array.isArray(parsed.enquiries)) return
    for (const enq of parsed.enquiries) {
     if (enq?.id && !seenEnquiryIds.current.has(enq.id)) {
      handleIncomingEnquiry.current(enq)
     }
    }
   } catch {}
  }
  window.addEventListener('storage', onStorage)
  return () => window.removeEventListener('storage', onStorage)
 }, [update])

 async function enableNotifications() {
  const res = await requestNotificationPermission()
  setNotifPerm(res)
  if (res === 'granted') {
   if (soundOn) playAlertChime()
   notify('Browser notifications enabled!')
  } else if (res === 'denied') {
   notify('Notifications blocked — allow them in your browser site settings.')
  } else if (res === 'unsupported') {
   notify('This browser does not support desktop notifications.')
  }
 }

 function toggleSound() {
  const next = !soundOn
  setSoundOn(next)
  setAlertSoundEnabled(next)
  if (next) playAlertChime()
  notify(next ? 'Alert sound turned ON' : 'Alert sound muted')
 }

 function testAlert() {
  if (soundOn) playAlertChime()
  if (notifPerm === 'granted') {
   showEnquiryNotification({
    id: 'TEST-' + Date.now(),
    productId: 'YP-001',
    productName: 'Sample Fragrance',
    customerName: 'Test Customer',
    phone: '8015238009',
    message: 'Live browser alert is working properly!',
    status: 'New',
    at: new Date().toISOString()
   }, () => { setTab('Enquiries'); setSearch('') })
   notify('Test notification & sound sent!')
  } else {
   notify('Sound played! Click "Enable notifications" to test popup alerts.')
  }
 }

 async function act(fn: () => Promise<void>) {
  try { await fn() } catch (e) { notify(message(e)) }
 }

 async function putProduct(p: Product) {
  await saveProduct(p)
  update(s => ({ ...s, products: [...s.products.filter(x => x.id !== p.id), p].sort((a, b) => a.id.localeCompare(b.id)) }))
  notify('Product saved')
  setEdit(null)
 }

 async function delProduct(p: Product) {
  if (!confirm('Delete ' + p.name + '?')) return
  await removeProduct(p.id)
  update(s => ({ ...s, products: s.products.filter(x => x.id !== p.id) }))
  notify('Product deleted')
 }

 async function putSettings(settings: Settings, msg = 'Settings saved') {
  await saveSettings(settings)
  update(s => ({ ...s, settings }))
  notify(msg)
 }

 function newProduct() {
  const max = Math.max(0, ...store.products.map(p => Number(p.id.replace(/^YP-/, '')) || 0))
  setEdit({ id: 'YP-' + String(max + 1).padStart(3, '0'), name: '', family: 'Oud', concentration: 'Attar Oil', size: 12, price: 0, stock: 0, description: '', top: '', middle: '', base: '', image: '', tone: 'amber', bottleStyle: 'attar', featured: false, bestseller: false, status: 'Available' })
 }

 const { views, clicks, counts } = useMemo(() => {
  let v = 0
  let c = 0
  const map = new Map<string, { views: number; clicks: number }>()
  for (const a of store.activity) {
   const entry = map.get(a.productId) || { views: 0, clicks: 0 }
   if (a.kind === 'view') { v++; entry.views++ }
   else { c++; entry.clicks++ }
   map.set(a.productId, entry)
  }
  return { views: v, clicks: c, counts: map }
 }, [store.activity])

 const low = store.products.filter(p => p.stock <= 5)
 const newEnquiries = store.enquiries.filter(e => e.status === 'New').length

 return <main className="admin-layout"><aside className="admin-sidebar"><div className="admin-brand"><img src="/yashora-logo.png" alt="" /><div><span className="eyebrow">YASHORA</span><h3>Management</h3></div></div>
  {tabs.map(([t, I]) => <button key={t} className={tab === t ? 'admin-tab active' : 'admin-tab'} onClick={() => { setTab(t); setSearch('') }}><I size={18} /><span>{t}</span>{t === 'Enquiries' && newEnquiries > 0 && <span className="tab-badge">{newEnquiries}</span>}</button>)}
  <Link to="/" className="back-link"><ArrowLeft size={16} /> View website</Link>
  <button className="admin-tab signout-tab" onClick={onSignOut}><LogOut size={16} /> Sign out</button>
 </aside><div className="admin-content">
  <div className="admin-heading">
   <div><div className="eyebrow">ADMIN WORKSPACE</div><h1>{tab}</h1></div>
   <div className="heading-pills">
    <button type="button" className={'live-pill status-' + liveState} onClick={() => { setTab('Enquiries'); setSearch('') }} title="Live enquiry monitoring status">
     <span className="live-dot" />
     {liveState === 'live' ? 'Live alerts' : liveState === 'connecting' ? 'Connecting…' : 'Alerts offline'}
    </button>
    {!supabase && <span className="demo-pill">Local preview</span>}
   </div>
  </div>
  {!supabase && <p className="preview-note">Changes are saved in this browser. Connect Supabase to share the catalogue and admin data across devices.</p>}
  {loadError && <div className="admin-error" role="alert"><span>Unable to refresh admin data: {loadError}</span><button className="banner-close" onClick={clearLoadError} aria-label="Dismiss error"><X size={16} /></button></div>}
  {tab === 'Overview' && <>
   <div className="stats-grid">{[['New enquiries', newEnquiries, Inbox], ['Products', store.products.length, Package], ['Bottles in stock', store.products.reduce((n, p) => n + p.stock, 0), Boxes], ['Product views', views, BarChart3], ['Product clicks', clicks, ShoppingBag]].map(([label, value, I]) => { const Icon = I as typeof Package; return <div className="stat" key={String(label)}><Icon size={20} /><strong>{String(value)}</strong><span>{String(label)}</span></div> })}</div>
   <div className="panel"><h3>Low stock</h3>{low.length ? low.map(p => <div className="table-row" key={p.id}><span>{p.name} · {p.id}</span><strong>{p.stock} left</strong></div>) : <p className="muted">All products have more than 5 bottles.</p>}<button className="outline-button" onClick={() => setTab('Inventory')}>Manage inventory</button></div>
   <div className="panel"><h3>Quick actions</h3><div className="action-row"><button className="gold-button" onClick={() => setTab('Enquiries')}><Inbox size={16} /> View enquiries{newEnquiries > 0 ? ` (${newEnquiries})` : ''}</button><button className="outline-button" onClick={newProduct}><Plus size={16} /> Add product</button><button className="outline-button" onClick={() => setTab('Billing')}><Printer size={16} /> Create bill</button><button className="outline-button" onClick={() => setTab('Offers')}>Manage offers</button></div></div>
  </>}
  {tab === 'Enquiries' && <EnquiriesPanel enquiries={store.enquiries} update={update} reload={reload} notify={notify} notifPerm={notifPerm} soundOn={soundOn} liveState={liveState} onEnableNotif={() => void enableNotifications()} onToggleSound={toggleSound} onTestAlert={testAlert} />}
  {tab === 'Products' && <div className="panel"><div className="panel-head"><h3>Catalogue products</h3><button className="gold-button" onClick={newProduct}><Plus size={16} /> Add product</button></div>
   <label className="search-box"><Search size={16} /><input placeholder="Search by name or ID" value={search} onChange={e => setSearch(e.target.value)} /></label>
   {store.products.filter(p => (p.name + ' ' + p.id).toLowerCase().includes(search.toLowerCase())).map(p => <div className="table-row" key={p.id}><div><strong>{p.name}</strong><small>{p.id} · {p.family} · {money(p.price)}</small></div><div className="action-row"><button className="outline-button" onClick={() => setEdit(p)}>Edit</button><button className="icon-button" aria-label={'Delete ' + p.name} onClick={() => void act(() => delProduct(p))}><Trash2 size={16} /></button></div></div>)}
  </div>}
  {tab === 'Inventory' && <div className="panel"><h3>Bottle inventory</h3><p className="muted">Track available bottles for each product. Low stock is flagged at 5 bottles or fewer.</p>
   {store.products.length ? store.products.map(p => <StockRow key={p.id} p={p} onSave={stock => act(() => putProduct({ ...p, stock }))} />) : <p className="muted">No products yet.</p>}</div>}
  {tab === 'Homepage' && <HomepageEditor settings={store.settings} onSave={(s, msg) => act(() => putSettings(s, msg))} />}
  {tab === 'Offers' && <OfferEditor settings={store.settings} products={store.products} onSave={s => act(() => putSettings(s, 'Offer saved'))} notify={notify} />}
  {tab === 'Analytics' && <div className="panel"><h3>Product activity</h3><p className="muted">Views count product detail visits. Clicks count product links and WhatsApp enquiries.</p>
   <div className="stats-grid two"><div className="stat"><strong>{views}</strong><span>Views</span></div><div className="stat"><strong>{clicks}</strong><span>Clicks</span></div></div>
   <div className="analytics-head"><span>Product</span><span>Views</span><span>Clicks</span></div>
   {store.products.map(p => {
    const c = counts.get(p.id) || { views: 0, clicks: 0 }
    return <div className="analytics-row" key={p.id}><span>{p.name}<small>{p.id}</small></span><strong>{c.views}</strong><strong>{c.clicks}</strong></div>
   })}
   <p className="muted">Shows the latest 5,000 recorded events (totals include events for removed products if any).</p>
   <button className="outline-button" onClick={() => void act(async () => { await reload(); notify('Activity refreshed') })}>Refresh activity</button></div>}
  {tab === 'Billing' && <Billing store={store} update={update} notify={notify} />}
  {tab === 'Owner' && <OwnerProfile store={store} onNavigate={t => { setTab(t); setSearch('') }} notify={notify} />}
 </div>
  {edit && <ProductEditor key={edit.id} product={edit} existing={store.products.some(p => p.id === edit.id)} onClose={() => setEdit(null)} onSave={p => act(() => putProduct(p))} />}
  {notice && <div className="toast" role="status">{notice}</div>}
 </main>
}

function StockRow({ p, onSave }: { p: Product; onSave: (n: number) => Promise<void> }) {
 const [stock, setStock] = useState(String(p.stock))
 const [busy, setBusy] = useState(false)
 useEffect(() => setStock(String(p.stock)), [p.stock])
 async function save() {
  const n = Math.max(0, Math.floor(Number(stock) || 0))
  setBusy(true)
  try { await onSave(n); setStock(String(n)) } finally { setBusy(false) }
 }
 return <div className="table-row"><div><strong>{p.name}</strong><small>{p.id}{p.stock <= 5 ? ' · Low stock' : ''}</small></div>
  <div className="action-row"><input className="stock-input" aria-label={'Stock for ' + p.name} type="number" min="0" step="1" value={stock} onChange={e => setStock(e.target.value)} /><button className="outline-button" disabled={busy} onClick={() => void save()}>{busy ? 'Saving…' : 'Save'}</button></div></div>
}

function Field({ label, children }: { label: string; children: React.ReactNode }) { return <label className="field"><span>{label}</span>{children}</label> }

function ProductEditor({ product, existing, onClose, onSave }: { product: Product; existing: boolean; onClose: () => void; onSave: (p: Product) => Promise<void> }) {
 const [p, setP] = useState(product)
 const [err, setErr] = useState('')
 const [busy, setBusy] = useState(false)
 const [saving, setSaving] = useState(false)
 const change = <K extends keyof Product>(k: K, v: Product[K]) => setP(x => ({ ...x, [k]: v }))

 useEffect(() => {
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
  window.addEventListener('keydown', onKey)
  return () => window.removeEventListener('keydown', onKey)
 }, [onClose])

 async function image(file?: File) {
  if (!file) return
  setBusy(true)
  try { change('image', await uploadImage(file)); setErr('') } catch (e) { setErr(message(e)) } finally { setBusy(false) }
 }

 async function submit(e: FormEvent) {
  e.preventDefault()
  setErr('')
  const name = p.name.trim()
  const family = p.family.trim()
  if (!name) { setErr('Product name is required.'); return }
  if (!family) { setErr('Fragrance family is required.'); return }
  const size = Math.max(1, Math.floor(Number(p.size) || 0))
  const price = Math.max(0, Number.isFinite(p.price) ? p.price : 0)
  const stock = Math.max(0, Math.floor(Number.isFinite(p.stock) ? p.stock : 0))
  setSaving(true)
  try {
   await onSave({ ...p, name, family, concentration: p.concentration.trim() || 'Eau de Parfum', description: p.description.trim(), top: p.top.trim(), middle: p.middle.trim(), base: p.base.trim(), size, price, stock })
  } finally {
   setSaving(false)
  }
 }

 return <div className="modal-backdrop" onClick={onClose}><div className="editor-modal" role="dialog" aria-modal="true" aria-label="Product editor" onClick={e => e.stopPropagation()}>
  <div className="panel-head"><h2>{existing ? 'Edit product' : 'Add product'}</h2><button className="icon-button" onClick={onClose} aria-label="Close"><X size={20} /></button></div>
  <form onSubmit={e => void submit(e)}>
   <div className="bottle-designer">
    <div className="bottle-designer-head">
     <span className="designer-label">Bottle design</span>
     <span className="designer-hint">{p.image ? 'Custom photo uploaded — remove photo to show illustration' : 'Live preview updates with name & colour'}</span>
    </div>
    <div className="bottle-style-grid">
     {([
      { id: 'attar', title: 'Small Attar Bottle', sub: 'Fluted glass · Gold diamond cap' },
      { id: 'spray', title: 'Spray Bottle', sub: 'Classic glass · Black ribbed cap' }
     ] as { id: BottleStyle; title: string; sub: string }[]).map(opt => {
      const selected = (p.bottleStyle || 'spray') === opt.id
      return <button type="button" key={opt.id} className={'bottle-option' + (selected ? ' active' : '')} onClick={() => change('bottleStyle', opt.id)}>
       <div className={'bottle-thumb tone-' + p.tone}>
        <Bottle tone={p.tone} name={p.name || 'Yashora'} bottleStyle={opt.id} concentration={opt.id === 'attar' ? (p.bottleStyle === 'attar' && p.concentration ? p.concentration : 'Attar Oil') : (p.bottleStyle === 'spray' && p.concentration ? p.concentration : 'Eau de Parfum')} />
       </div>
       <div className="bottle-option-copy">
        <strong>{opt.title}</strong>
        <span>{opt.sub}</span>
       </div>
       {selected && <span className="bottle-check" aria-hidden="true"><Check size={13} /></span>}
      </button>
     })}
    </div>
    <div className="color-picker-block">
     <div className="color-picker-head">
      <span className="designer-label">Bottle colour</span>
      <span className="color-current">{BOTTLE_COLORS.find(c => c.id === p.tone)?.label || p.tone}</span>
     </div>
     <div className="color-swatch-grid">
      {BOTTLE_COLORS.map(c => <button type="button" key={c.id} className={'color-swatch' + (p.tone === c.id ? ' active' : '')} onClick={() => change('tone', c.id)} title={c.label} aria-label={c.label} aria-pressed={p.tone === c.id}>
       <span className="swatch-dot" style={{ background: `linear-gradient(135deg, ${c.light} 0%, ${c.mid} 55%, ${c.dark} 100%)` }} />
       <span className="swatch-name">{c.label.split(' ').pop()}</span>
      </button>)}
     </div>
    </div>
   </div>
   <div className="form-grid">
   <Field label="Product ID"><input value={p.id} disabled /></Field>
   <Field label="Product name"><input required value={p.name} onChange={e => change('name', e.target.value)} /></Field>
   <Field label="Fragrance family"><input required value={p.family} onChange={e => change('family', e.target.value)} /></Field>
   <Field label="Concentration"><input value={p.concentration} onChange={e => change('concentration', e.target.value)} placeholder={(p.bottleStyle || 'spray') === 'attar' ? 'Attar Oil' : 'Eau de Parfum'} /></Field>
   <Field label="Size (ml)"><input type="number" min="1" required value={p.size} onChange={e => change('size', Math.max(0, Number(e.target.value) || 0))} /></Field>
   <Field label="Price (₹)"><input type="number" min="0" step=".01" required value={p.price} onChange={e => change('price', Math.max(0, Number(e.target.value) || 0))} /></Field>
   <Field label="Stock (bottles)"><input type="number" min="0" step="1" required value={p.stock} onChange={e => change('stock', Math.max(0, Math.floor(Number(e.target.value) || 0)))} /></Field>
   <Field label="Availability"><select value={p.status} onChange={e => change('status', e.target.value as Product['status'])}>{['Available', 'Coming soon', 'Sold out'].map(s => <option key={s}>{s}</option>)}</select></Field>
   {(['top', 'middle', 'base'] as const).map(k => <Field key={k} label={k[0].toUpperCase() + k.slice(1) + ' notes'}><input value={p[k]} onChange={e => change(k, e.target.value)} /></Field>)}
  </div><Field label="Description"><textarea rows={3} value={p.description} onChange={e => change('description', e.target.value)} /></Field>
   <Field label="Custom bottle photo (optional, max 5 MB)"><input type="file" accept="image/*" onChange={e => void image(e.target.files?.[0])} /></Field>
   {p.image && <div className="image-preview"><img src={p.image} alt="Bottle preview" /><button type="button" className="outline-button" onClick={() => change('image', '')}>Remove image</button></div>}
   <div className="action-row"><label className="check-label"><input type="checkbox" checked={p.featured} onChange={e => change('featured', e.target.checked)} /> Featured</label><label className="check-label"><input type="checkbox" checked={p.bestseller} onChange={e => change('bestseller', e.target.checked)} /> Bestseller</label></div>
   {err && <p className="form-error" role="alert">{err}</p>}<button className="gold-button" disabled={busy || saving}><Check size={16} /> {busy ? 'Uploading…' : saving ? 'Saving…' : 'Save product'}</button>
  </form></div></div>
}

const motionStyles: { id: AnnouncementStyle; label: string; desc: string }[] = [
 { id: 'static', label: 'Static', desc: 'Clean centered bar' },
 { id: 'scroll', label: 'Smooth Scroll', desc: 'Seamless marquee loop' },
 { id: 'shimmer', label: 'Gold Shimmer', desc: 'Sweeping metallic shine' },
 { id: 'glow', label: 'Luxury Glow', desc: 'Gentle pulsing highlight' }
]
const speedOptions: { id: AnnouncementSpeed; label: string }[] = [
 { id: 'slow', label: 'Slow' },
 { id: 'normal', label: 'Normal' },
 { id: 'fast', label: 'Fast' }
]
function HomepageEditor({ settings, onSave }: { settings: Settings; onSave: (s: Settings, msg: string) => Promise<void> }) {
 const settingsKey = JSON.stringify(settings)
 const [s, setS] = useState<Settings>(() => ({
  ...settings,
  announcementStyle: getAnnouncementStyle(settings),
  announcementSpeed: settings.announcementSpeed || 'normal'
 }))
 useEffect(() => {
  const next = JSON.parse(settingsKey) as Settings
  setS({
   ...next,
   announcementStyle: getAnnouncementStyle(next),
   announcementSpeed: next.announcementSpeed || 'normal'
  })
 }, [settingsKey])
 const activeStyle = getAnnouncementStyle(s)
 const pickStyle = (style: AnnouncementStyle) => setS({ ...s, announcementStyle: style, announcementMotion: style === 'scroll' })
 return <div className="panel">
  <form onSubmit={e => { e.preventDefault(); void onSave({ ...settings, showAnnouncement: s.showAnnouncement, announcementMotion: activeStyle === 'scroll', announcementStyle: activeStyle, announcementSpeed: s.announcementSpeed || 'normal', announcement: s.announcement.trim() }, 'Announcement saved') }}>
   <h3>Homepage announcement</h3>
   <p className="muted">Publish a message in the gold announcement bar above the navigation and choose its animation style.</p>
   <label className="check-label"><input type="checkbox" checked={s.showAnnouncement} onChange={e => setS({ ...s, showAnnouncement: e.target.checked })} /> Show announcement bar</label>
   <Field label="Announcement text"><textarea rows={2} value={s.announcement} onChange={e => setS({ ...s, announcement: e.target.value })} required /></Field>
   <h4>Animation style</h4>
   <div className="motion-grid">
    {motionStyles.map(m => <button type="button" key={m.id} className={'motion-option' + (activeStyle === m.id ? ' active' : '')} onClick={() => pickStyle(m.id)}>
     <strong>{m.label}</strong>
     <span>{m.desc}</span>
    </button>)}
   </div>
   {activeStyle === 'scroll' && <div className="speed-row">
    <span className="speed-label">Scroll speed</span>
    <div className="chips">
     {speedOptions.map(sp => <button type="button" key={sp.id} className={'chip' + ((s.announcementSpeed || 'normal') === sp.id ? ' active' : '')} onClick={() => setS({ ...s, announcementSpeed: sp.id })}>{sp.label}</button>)}
    </div>
   </div>}
   <h4>Live preview</h4>
   <AnnouncementBar settings={s} preview />
   {!s.showAnnouncement && <p className="muted">Currently hidden on the live website.</p>}
   <button className="gold-button">Publish announcement</button>
  </form>
  <form onSubmit={e => { e.preventDefault(); void onSave({ ...settings, business: s.business.trim() || 'Yashora Perfumes', gst: s.gst.trim(), address: s.address.trim() }, 'Business details saved') }}>
   <h3 className="business-heading">Bill business details</h3>
   <div className="form-grid">
    <Field label="Business name"><input required value={s.business} onChange={e => setS({ ...s, business: e.target.value })} /></Field>
    <Field label="GSTIN (optional)"><input value={s.gst} onChange={e => setS({ ...s, gst: e.target.value })} /></Field>
   </div>
   <Field label="Business address (optional)"><textarea rows={2} value={s.address} onChange={e => setS({ ...s, address: e.target.value })} /></Field>
   <button className="gold-button">Save business details</button>
  </form>
 </div>
}

type EnquiriesPanelProps = {
 enquiries: Enquiry[]
 update: Props['update']
 reload: Props['reload']
 notify: (s: string) => void
 notifPerm: AlertPermission
 soundOn: boolean
 liveState: 'connecting' | 'live' | 'offline'
 onEnableNotif: () => void
 onToggleSound: () => void
 onTestAlert: () => void
}
function EnquiriesPanel({ enquiries, update, reload, notify, notifPerm, soundOn, liveState, onEnableNotif, onToggleSound, onTestAlert }: EnquiriesPanelProps) {
 const [filter, setFilter] = useState<'All' | EnquiryStatus>('All')
 const [search, setSearch] = useState('')
 const [busyId, setBusyId] = useState('')
 const [refreshing, setRefreshing] = useState(false)

 const filtered = enquiries.filter(e => {
  if (filter !== 'All' && e.status !== filter) return false
  const hay = `${e.customerName} ${e.phone} ${e.productId} ${e.productName} ${e.message} ${e.source || ''}`.toLowerCase()
  return hay.includes(search.toLowerCase())
 })

 async function changeStatus(e: Enquiry, status: EnquiryStatus) {
  const next: Enquiry = { ...e, status }
  setBusyId(e.id)
  try {
   await updateEnquiry(next)
   update(s => ({ ...s, enquiries: s.enquiries.map(x => x.id === e.id ? next : x) }))
   notify('Marked as ' + status)
  } catch (err) {
   notify(message(err))
  } finally {
   setBusyId('')
  }
 }

 async function del(e: Enquiry) {
  if (!confirm(`Delete enquiry from ${e.customerName}?`)) return
  setBusyId(e.id)
  try {
   await removeEnquiry(e.id)
   update(s => ({ ...s, enquiries: s.enquiries.filter(x => x.id !== e.id) }))
   notify('Enquiry deleted')
  } catch (err) {
   notify(message(err))
  } finally {
   setBusyId('')
  }
 }

 async function refresh() {
  setRefreshing(true)
  try { await reload(); notify('Enquiries refreshed') } catch (err) { notify(message(err)) } finally { setRefreshing(false) }
 }

 const formatTime = (iso: string) => {
  try { return new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) } catch { return iso }
 }

 return <div className="panel">
  <div className="panel-head">
   <h3>Customer enquiries</h3>
   <button className="outline-button" disabled={refreshing} onClick={() => void refresh()}><RefreshCw size={15} /> {refreshing ? 'Refreshing…' : 'Refresh'}</button>
  </div>
  <p className="muted">Enquiries appear here in real time while this tab is open. Call or reply on WhatsApp directly from each card.</p>
  <div className="alert-toolbar">
   <div className="alert-toolbar-info">
    <span className={'live-pill status-' + liveState}><span className="live-dot" />{liveState === 'live' ? 'Realtime connected' : liveState === 'connecting' ? 'Connecting…' : 'Realtime offline'}</span>
    <span className="alert-hint">Keep this tab open or minimized to get instant alerts.</span>
   </div>
   <div className="action-row">
    {notifPerm === 'granted' ? <span className="notif-on-pill"><BellRing size={14} /> Notifications ON</span>
     : notifPerm === 'denied' ? <span className="notif-blocked-pill"><BellOff size={14} /> Blocked in browser</span>
     : notifPerm === 'unsupported' ? null
     : <button type="button" className="gold-button alert-btn" onClick={onEnableNotif}><Bell size={14} /> Enable notifications</button>}
    <button type="button" className={'outline-button alert-btn' + (soundOn ? ' sound-active' : '')} onClick={onToggleSound}>
     {soundOn ? <Volume2 size={14} /> : <VolumeX size={14} />} {soundOn ? 'Sound ON' : 'Muted'}
    </button>
    <button type="button" className="outline-button alert-btn" onClick={onTestAlert}>Test alert</button>
   </div>
  </div>
  <div className="enquiry-controls">
   <div className="chips">
    {(['All', 'New', 'Contacted', 'Closed'] as const).map(st => {
     const count = st === 'All' ? enquiries.length : enquiries.filter(x => x.status === st).length
     return <button key={st} className={'chip' + (filter === st ? ' active' : '')} onClick={() => setFilter(st)}>{st} ({count})</button>
    })}
   </div>
   <label className="search-box"><Search size={16} /><input placeholder="Search name, phone or product" value={search} onChange={e => setSearch(e.target.value)} /></label>
  </div>
  {filtered.length ? <div className="enquiry-list">
   {filtered.map(enq => <article className={'enquiry-card status-border-' + enq.status.toLowerCase()} key={enq.id}>
    <div className="enquiry-top">
     <div className="enquiry-product-meta">
      <span className="product-pill">{enq.productId} · {enq.productName}</span>
      {enq.source && <span className="source-pill"><Globe size={11} /> {enq.source}</span>}
      <span className="enquiry-time">{formatTime(enq.at)}</span>
     </div>
     <div className="action-row">
      <select className={'status-select status-' + enq.status.toLowerCase()} aria-label={'Status for ' + enq.customerName} value={enq.status} disabled={busyId === enq.id} onChange={e => void changeStatus(enq, e.target.value as EnquiryStatus)}>
       <option value="New">New</option>
       <option value="Contacted">Contacted</option>
       <option value="Closed">Closed</option>
      </select>
      <button className="icon-button" aria-label={'Delete enquiry from ' + enq.customerName} disabled={busyId === enq.id} onClick={() => void del(enq)}><Trash2 size={15} /></button>
     </div>
    </div>
    <div className="enquiry-customer">
     <strong>{enq.customerName}</strong>
     <span className="enquiry-phone"><Phone size={13} /> {enq.phone}</span>
    </div>
    {enq.message ? <p className="enquiry-message">{enq.message}</p> : <p className="enquiry-message empty-msg">No message provided — customer requested a callback/reply.</p>}
    <div className="enquiry-actions">
     <a className="outline-button call-btn" href={telLink(enq.phone)}><Phone size={15} /> Call</a>
     <a className="gold-button wa-reply-btn" href={customerWhatsApp(enq)} target="_blank" rel="noreferrer" onClick={() => { if (enq.status === 'New') void changeStatus(enq, 'Contacted') }}><MessageCircle size={15} /> Reply on WhatsApp</a>
    </div>
   </article>)}
  </div> : <p className="muted empty-enquiries">{enquiries.length ? 'No enquiries match your filter.' : 'No customer enquiries yet. Enquiries submitted from product pages will appear here.'}</p>}
 </div>
}

const presets = ['Gold Classic', 'Velvet Noir', 'Festive Gold', 'Rose Luxe', 'Midnight Blue', 'Minimal Ivory', 'Hot Sale', 'Image Spotlight']
function OfferEditor({ settings, products, onSave, notify }: { settings: Settings; products: Product[]; onSave: (s: Settings) => Promise<void>; notify: (s: string) => void }) {
 const offerKey = JSON.stringify(settings.offer)
 const [offer, setOffer] = useState<Offer>(settings.offer)
 const [busy, setBusy] = useState(false)
 useEffect(() => setOffer(JSON.parse(offerKey) as Offer), [offerKey])
 const change = <K extends keyof Offer>(k: K, v: Offer[K]) => setOffer(o => ({ ...o, [k]: v }))
 async function image(file?: File) {
  if (!file) return
  setBusy(true)
  try { change('image', await uploadImage(file)) } catch (e) { notify(message(e)) } finally { setBusy(false) }
 }
 return <form className="panel" onSubmit={e => { e.preventDefault(); void onSave({ ...settings, offer: { ...offer, title: offer.title.trim(), text: offer.text.trim(), action: offer.action.trim() } }) }}>
  <h3>Homepage offer popup</h3><p className="muted">Choose a layout, add your campaign details and publish it to the homepage.</p>
  <label className="check-label"><input type="checkbox" checked={offer.enabled} onChange={e => change('enabled', e.target.checked)} /> Enable offer popup</label>
  <h4>Choose a preset</h4><div className="preset-grid">{presets.map(p => <button type="button" key={p} className={'preset-tile ' + presetClass(p) + (offer.preset === p ? ' chosen' : '')} onClick={() => change('preset', p)}><Sparkles size={16} /><span>{p}</span></button>)}</div>
  <div className="form-grid"><Field label="Offer title"><input required value={offer.title} onChange={e => change('title', e.target.value)} /></Field>
   <Field label="Button text"><input value={offer.action} onChange={e => change('action', e.target.value)} /></Field>
   <Field label="Offer description"><textarea rows={3} value={offer.text} onChange={e => change('text', e.target.value)} /></Field>
   <Field label="Button destination"><select value={offer.productId} onChange={e => change('productId', e.target.value)}><option value="">Full collection</option>{products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
  </div><Field label="Campaign image (max 5 MB)"><input type="file" accept="image/*" onChange={e => void image(e.target.files?.[0])} /></Field>
  {offer.image && <div className="image-preview"><img src={offer.image} alt="Campaign preview" /><button type="button" className="outline-button" onClick={() => change('image', '')}>Remove image</button></div>}
  <h4>Popup preview</h4><div className={'offer-preview ' + presetClass(offer.preset)}>{offer.image && <img src={offer.image} alt="" />}<div className="offer-content"><div className="eyebrow">SPECIAL OFFER</div><h2>{offer.title}</h2><p>{offer.text}</p><span className="gold-button">{offer.action || 'Explore collection'}</span></div></div>
  <button className="gold-button" disabled={busy}>{busy ? 'Uploading…' : 'Save offer'}</button></form>
}

function makeBill(): Bill {
 const id = 'INV-' + Date.now().toString(36).toUpperCase()
 return { id, date: new Date().toISOString().slice(0, 10), customer: '', phone: '', payment: 'COD', delivery: 0, filename: 'Yashora-' + id, lines: [] }
}

function Billing({ store, update, notify }: { store: Store; update: Props['update']; notify: (s: string) => void }) {
 const [bill, setBill] = useState<Bill>(makeBill)
 const [query, setQuery] = useState('')
 const [selected, setSelected] = useState('')
 const [busy, setBusy] = useState(false)
 const change = <K extends keyof Bill>(k: K, v: Bill[K]) => setBill(b => ({ ...b, [k]: v }))
 const safeDelivery = Number.isFinite(bill.delivery) ? Math.max(0, bill.delivery) : 0
 const subtotal = bill.lines.reduce((n, l) => n + (Number.isFinite(l.qty) ? l.qty : 0) * (Number.isFinite(l.price) ? l.price : 0), 0)
 const products = store.products.filter(p => (p.name + ' ' + p.id).toLowerCase().includes(query.toLowerCase()))

 function add() {
  const p = store.products.find(x => x.id === selected)
  if (!p) return
  const old = bill.lines.find(l => l.productId === p.id)
  change('lines', old ? bill.lines.map(l => l.productId === p.id ? { ...l, qty: l.qty + 1 } : l) : [...bill.lines, { productId: p.id, name: p.name, qty: 1, price: p.price }])
  setSelected(''); setQuery('')
 }

 function lineChange(index: number, field: keyof BillLine, value: string | number) {
  change('lines', bill.lines.map((l, i) => i === index ? { ...l, [field]: value } : l))
 }

 async function save(print = false) {
  const id = bill.id.trim()
  if (!id) { notify('Enter an invoice number.'); return }
  if (!bill.lines.length) { notify('Add at least one product to the bill.'); return }
  const cleanBill: Bill = { ...bill, id, customer: bill.customer.trim(), phone: bill.phone.trim(), delivery: safeDelivery, filename: (bill.filename.trim() || id).replace(/[\\/:*?"<>|]/g, '-') }
  setBusy(true)
  try {
   await saveBill(cleanBill)
   update(s => ({ ...s, bills: [cleanBill, ...s.bills.filter(b => b.id !== cleanBill.id)] }))
   setBill(cleanBill)
   if (print) {
    const old = document.title
    document.title = cleanBill.filename
    const restore = () => { document.title = old; window.removeEventListener('afterprint', restore) }
    window.addEventListener('afterprint', restore)
    setTimeout(() => window.print(), 100)
   } else notify('Bill saved')
  } catch (e) { notify(message(e)) } finally { setBusy(false) }
 }

 async function delBill(b: Bill) {
  if (!confirm('Delete bill ' + b.id + '?')) return
  try {
   await removeBill(b.id)
   update(s => ({ ...s, bills: s.bills.filter(x => x.id !== b.id) }))
   if (bill.id === b.id) setBill(makeBill())
   notify('Bill deleted')
  } catch (e) { notify(message(e)) }
 }

 return <>
  <div className="panel"><div className="panel-head"><h3>Bill editor</h3><button className="outline-button" onClick={() => { setBill(makeBill()); setSelected(''); setQuery('') }}><Plus size={16} /> New bill</button></div>
   <div className="form-grid">
    <Field label="Invoice number"><input value={bill.id} onChange={e => change('id', e.target.value)} /></Field>
    <Field label="Date"><input type="date" value={bill.date} onChange={e => change('date', e.target.value)} /></Field>
    <Field label="Customer name"><input value={bill.customer} onChange={e => change('customer', e.target.value)} placeholder="Customer name" /></Field>
    <Field label="Customer phone"><input type="tel" value={bill.phone} onChange={e => change('phone', e.target.value)} placeholder="Optional" /></Field>
    <Field label="Payment method"><select value={bill.payment} onChange={e => change('payment', e.target.value as Bill['payment'])}><option>COD</option><option>Online</option></select></Field>
    <Field label="Delivery charge (₹)"><input type="number" min="0" step=".01" value={bill.delivery} onChange={e => change('delivery', Math.max(0, Number(e.target.value) || 0))} /></Field>
    <Field label="PDF filename"><input value={bill.filename} onChange={e => change('filename', e.target.value)} placeholder="Bill filename" /></Field>
   </div><h4>Add products</h4><div className="form-grid">
    <label className="search-box"><Search size={16} /><input value={query} onChange={e => { setQuery(e.target.value); setSelected('') }} placeholder="Search product name or ID" /></label>
    <select aria-label="Select product" value={selected} onChange={e => setSelected(e.target.value)}><option value="">Select product</option>{products.map(p => <option key={p.id} value={p.id}>{p.name} · {p.id} · {money(p.price)}</option>)}</select></div>
   <button className="outline-button" disabled={!selected} onClick={add}><Plus size={16} /> Add to bill</button>
   <div className="bill-lines">{bill.lines.map((l, i) => <div className="bill-line" key={l.productId}><div><strong>{l.name}</strong><small>{l.productId}</small></div>
    <Field label="Qty"><input type="number" min="1" step="1" value={l.qty} onChange={e => lineChange(i, 'qty', Math.max(1, Math.floor(Number(e.target.value) || 1)))} /></Field>
    <Field label="Unit price"><input type="number" min="0" step=".01" value={l.price} onChange={e => lineChange(i, 'price', Math.max(0, Number(e.target.value) || 0))} /></Field>
    <strong>{money(l.qty * l.price)}</strong><button className="icon-button" aria-label="Remove line" onClick={() => change('lines', bill.lines.filter((_, j) => i !== j))}><Trash2 size={16} /></button></div>)}</div>
   <div className="bill-total"><span>Subtotal {money(subtotal)}</span><span>Delivery {money(safeDelivery)}</span><strong>Total {money(subtotal + safeDelivery)}</strong></div>
   <div className="action-row"><button className="outline-button" disabled={busy} onClick={() => void save()}>Save bill</button><button className="gold-button" disabled={busy} onClick={() => void save(true)}><Printer size={16} /> Print A6 / Save PDF</button></div>
   <p className="muted">The print dialog lets you print or save as PDF. The filename above is used as the suggested document title.</p>
  </div>
  <div className="panel"><h3>Recent bills</h3>{store.bills.length ? store.bills.slice(0, 20).map(b => <div className="table-row" key={b.id}><div><strong>{b.id}</strong><small>{b.date} · {b.customer || 'Walk-in customer'} · {b.payment}</small></div><div className="action-row"><button className="outline-button" onClick={() => setBill(b)}>Open</button><button className="icon-button" aria-label={'Delete bill ' + b.id} onClick={() => void delBill(b)}><Trash2 size={16} /></button></div></div>) : <p className="muted">Saved bills will appear here.</p>}</div>
  <div className="bill-print"><div className="print-brand">{store.settings.business}</div>
   <div className="print-tag">Luxury in Every Spray</div>{store.settings.address && <p>{store.settings.address}</p>}{store.settings.gst && <p>GSTIN: {store.settings.gst}</p>}
   <h3>INVOICE</h3><div className="print-meta"><span>{bill.id}</span><span>{bill.date}</span></div>
   {bill.customer && <p>Customer: {bill.customer}</p>}{bill.phone && <p>Phone: {bill.phone}</p>}<p>Payment: {bill.payment}</p>
   <table><thead><tr><th>Product</th><th>Qty</th><th>Amount</th></tr></thead><tbody>{bill.lines.map(l => <tr key={l.productId}><td>{l.name}<small>{l.productId}</small></td><td>{l.qty}</td><td>{money(l.qty * l.price)}</td></tr>)}</tbody></table>
   <div className="print-meta"><span>Subtotal</span><span>{money(subtotal)}</span></div><div className="print-meta"><span>Delivery</span><span>{money(safeDelivery)}</span></div>
   <div className="print-meta print-total"><strong>Total</strong><strong>{money(subtotal + safeDelivery)}</strong></div><p className="print-thanks">Thank you for choosing Yashora.</p>
  </div>
 </>
}
