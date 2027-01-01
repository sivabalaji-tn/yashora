import { useCallback, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, ChevronLeft, ChevronRight, Flower2, Heart, Mail, Menu, MessageCircle, Search, Sparkles, X, Gem, Droplets, Wind } from 'lucide-react'
import { Bottle, HeroScene } from './Bottle'
import { AnnouncementBar } from './Announcement'
import { Admin } from './Admin'
import { captureTrafficSource, getTrafficSource } from './alerts'
import { initial, localRead, localWrite, loadStore, productStatus, supabase, saveActivity, saveEnquiry, whatsapp, money, type Product, type Store, type Activity, type Enquiry } from './data'
import './style.css'

captureTrafficSource()

function App() {
 const [store,setStore] = useState<Store>(()=>supabase?{...structuredClone(initial),products:[]}:localRead())
 const [error,setError] = useState('')
 const [ready,setReady] = useState(!supabase)
 const [favorites,setFavorites] = useState<string[]>(()=>{try{const v=JSON.parse(localStorage.getItem('yashora-favorites') || '[]');return Array.isArray(v)?v:[]}catch{return []}})
 useEffect(()=>{loadStore().then(s=>{setStore(s);setReady(true)}).catch(e=>{setError('Unable to load the catalogue: '+e.message);setReady(true)})},[])
 const update = useCallback((fn:(s:Store)=>Store)=>setStore(s=>{const next=fn(s);if(!supabase){const writeErr=localWrite(next);if(writeErr)setError(writeErr)}return next}),[])
 const toggleFavorite = (id:string)=>setFavorites(f=>{const n=f.includes(id)?f.filter(x=>x!==id):[...f,id];try{localStorage.setItem('yashora-favorites',JSON.stringify(n))}catch{}return n})
 const track = useCallback((id:string,kind:'view'|'click')=>{
  const a:Activity={id:crypto.randomUUID(),productId:id,kind,at:new Date().toISOString()}
  update(s=>({...s,activity:[a,...s.activity].slice(0,5000)}))
  if(supabase) void saveActivity(a).catch(()=>{})
 },[update])
 const submitEnquiry = useCallback(async (e: Enquiry) => {
  await saveEnquiry(e)
  update(s=>({...s,enquiries:[e,...s.enquiries]}))
  track(e.productId,'click')
 },[update,track])
 const reload = useCallback(async () => setStore(await loadStore()), [])
 const favCount = ready ? store.products.filter(p=>favorites.includes(p.id)).length : 0
 return <BrowserRouter><ScrollManager/><Header store={store} count={favCount}/>
 {error&&<div className="error-banner" role="alert"><span>{error}</span><button className="banner-close" onClick={()=>setError('')} aria-label="Dismiss message"><X size={16}/></button></div>}
 <Routes>
  <Route path="/" element={<Home store={store} favorites={favorites} toggle={toggleFavorite} track={track} ready={ready}/>}/>
  <Route path="/collection" element={<CollectionPage store={store} favorites={favorites} toggle={toggleFavorite} track={track}/>}/>
  <Route path="/wishlist" element={<Wishlist store={store} favorites={favorites} toggle={toggleFavorite} track={track}/>}/>
  <Route path="/product/:id" element={<ProductPage store={store} favorites={favorites} toggle={toggleFavorite} track={track} onEnquire={submitEnquiry}/>}/>
  <Route path="/admin" element={<Admin store={store} update={update} reload={reload}/>}/>
  <Route path="*" element={<main className="empty"><h1>Page not found</h1><Link className="gold-button" to="/">Return home</Link></main>}/>
 </Routes>
 <Footer/><OfferPopup store={store} ready={ready}/></BrowserRouter>
}
function ScrollManager(){
 const {pathname,hash}=useLocation()
 useEffect(()=>{if(hash){setTimeout(()=>document.getElementById(hash.slice(1))?.scrollIntoView({behavior:'smooth'}),80)}else window.scrollTo(0,0)},[pathname,hash])
 return null
}
function Header({store,count}:{store:Store;count:number}){
 const [menu,setMenu]=useState(false)
 const {pathname}=useLocation()
 useEffect(()=>setMenu(false),[pathname])
 if(pathname.startsWith('/admin'))return null
 return <>
 <AnnouncementBar settings={store.settings}/>
 <header className="header"><div className="nav-inner">
 <Link className="brand" to="/" aria-label="Yashora Perfumes home"><img src="/yashora-logo.png" alt=""/><span className="brand-text">Yashora<small>PERFUMES</small></span></Link>
 <nav className={menu?'nav-links open':'nav-links'}>
 <Link to="/collection" onClick={()=>setMenu(false)}>Collection</Link>
 <Link to="/#scent-guide" onClick={()=>setMenu(false)}>Scent Guide</Link>
 <Link to="/#our-story" onClick={()=>setMenu(false)}>Our Story</Link>
 </nav>
 <div className="nav-actions"><Link className="icon-button" to="/wishlist" aria-label="Wishlist"><Heart size={20}/>{count>0&&<span className="count">{count}</span>}</Link>

 <button className="icon-button menu-toggle" onClick={()=>setMenu(!menu)} aria-label="Toggle menu">{menu?<X size={22}/>:<Menu size={22}/>}</button></div>
 </div></header></>
}
function Home({store,favorites,toggle,track,ready}:{store:Store;favorites:string[];toggle:(id:string)=>void;track:(id:string,k:'view'|'click')=>void;ready:boolean}){
 const [slide,setSlide]=useState(0)
 const featured=store.products.filter(p=>p.featured)
 const active=featured[slide % Math.max(featured.length,1)]
 return <main>
 <section className="hero"><div className="hero-inner">
 <div className="hero-copy">
 <div className="eyebrow"><span className="short-line"/> THE YASHORA COLLECTION</div>
 <h1>Luxury in<br/><em>Every Spray.</em></h1>
 <p>Discover a collection of exquisite fragrances, crafted to leave a lasting impression.</p>
 <div className="hero-buttons"><Link to="/collection" className="gold-button">Explore Collection <ArrowRight size={18}/></Link></div>
 </div>
 <div className="hero-art">
 {active?.image?<div className="hero-upload"><img src={active.image} alt={active.name}/></div>:<HeroScene name={active?.name || 'Royal Oud'} tone={active?.tone || 'amber'} bottleStyle={active?.bottleStyle || 'spray'} concentration={active?.concentration}/>}
 {active&&<div className="slide-controls"><span className="slide-name">{active.name}</span><span className="slide-index">{String(slide%featured.length+1).padStart(2,'0')} <i>/</i> {String(featured.length).padStart(2,'0')}</span>
 {featured.length>1&&<><button aria-label="Previous fragrance" onClick={()=>setSlide((slide-1+featured.length)%featured.length)}><ChevronLeft size={17}/></button>
 <button aria-label="Next fragrance" onClick={()=>setSlide((slide+1)%featured.length)}><ChevronRight size={17}/></button></>}</div>}
 </div></div></section>
 <div className="benefits"><div><Gem size={19}/><span>Luxury fragrances</span></div><i/><div><Droplets size={19}/><span>Premium glass bottles</span></div><i/><div><MessageCircle size={19}/><span>Order via WhatsApp</span></div></div>
 <Catalogue store={store} favorites={favorites} toggle={toggle} track={track} home/>
 <section className="guide section-wrap" id="scent-guide"><div className="eyebrow"><span className="short-line"/> FRAGRANCE GUIDE</div><h2>Explore scent families</h2>
 <div className="family-grid">{[['Oud',Gem],['Floral',Flower2],['Woody',Wind],['Citrus',Droplets]].map(([name,Icon])=>{const I=Icon as typeof Gem;return <Link key={String(name)} to={'/collection?family='+name}><I size={25}/><span>{String(name)}</span><ArrowUpRight size={16}/></Link>})}</div></section>
 <section className="story section-wrap" id="our-story"><div className="eyebrow"><span className="short-line"/> OUR STORY</div><h2>Welcome to Yashora</h2><p>A fragrance collection for those who appreciate the finer details. Explore our glass-bottled perfumes and find a scent that feels like yours.</p><a className="text-link" href={whatsapp()} target="_blank" rel="noreferrer">Talk to us on WhatsApp <ArrowUpRight size={16}/></a></section>
 {!ready&&<div className="loading">Loading catalogue…</div>}
 </main>
}
type CardProps={p:Product;favorite:boolean;toggle:(id:string)=>void;track:(id:string,k:'view'|'click')=>void}
function ProductCard({p,favorite,toggle,track}:CardProps){
 const status=productStatus(p)
 return <article className="product-card">
 <div className={'card-art tone-'+p.tone}>
 <Link to={'/product/'+encodeURIComponent(p.id)} className="art-link" onClick={()=>track(p.id,'click')} aria-label={'View '+p.name}>
 {p.image?<img src={p.image} alt={p.name+' perfume bottle'} loading="lazy"/>:<Bottle tone={p.tone} name={p.name} bottleStyle={p.bottleStyle || 'spray'} concentration={p.concentration}/>}
 </Link>
 {status!=='Available'?<span className="badge status-badge">{status}</span>:p.bestseller&&<span className="badge">Bestseller</span>}
 <button className={'favorite '+(favorite?'selected':'')} aria-label={favorite?'Remove from wishlist':'Save to wishlist'} onClick={()=>toggle(p.id)}><Heart size={17} fill={favorite?'currentColor':'none'}/></button>
 </div>
 <div className="card-body"><div className="card-meta">{p.family} <span>·</span> {p.size} ML</div>
 <Link className="product-name" to={'/product/'+encodeURIComponent(p.id)} onClick={()=>track(p.id,'click')}>{p.name}</Link>
 <div className="card-bottom"><span className="price">{money(p.price)}</span><WhatsAppButton p={p} track={track} compact/></div>
 </div></article>
}
function WhatsAppButton({p,track,compact=false}:{p:Product;track:(id:string,k:'view'|'click')=>void;compact?:boolean}){
 return <a className={compact?'wa-small':'gold-button'} href={whatsapp(p)} target="_blank" rel="noreferrer" onClick={()=>track(p.id,'click')} aria-label={'Enquire on WhatsApp about '+p.name}><MessageCircle size={16}/>{compact?'Enquire':'Enquire on WhatsApp'}</a>
}
function Catalogue({store,favorites,toggle,track,home=false}:{store:Store;favorites:string[];toggle:(id:string)=>void;track:(id:string,k:'view'|'click')=>void;home?:boolean}){
 const {search:query}=useLocation()
 const [family,setFamily]=useState(new URLSearchParams(query).get('family') || 'All')
 const [search,setSearch]=useState('')
 useEffect(()=>setFamily(new URLSearchParams(query).get('family') || 'All'),[query])
 const families=['All',...Array.from(new Set(store.products.map(p=>p.family)))]
 const products=store.products.filter(p=>(family==='All'||p.family===family)&&[p.name,p.id,p.family,p.top,p.middle,p.base].join(' ').toLowerCase().includes(search.toLowerCase()))
 return <section className="catalogue section-wrap" id="collection">
 <div className="section-heading"><div><div className="eyebrow"><span className="short-line"/> {home?'CURATED FOR YOU':'YASHORA PERFUMES'}</div><h2>{home?'The Fragrance Collection':'Our Collection'}</h2></div>
 {home&&<Link className="outline-button view-all" to="/collection">View all perfumes <ArrowRight size={16}/></Link>}</div>
 <div className="filters"><div className="chips">{families.map(f=><button className={family===f?'chip active':'chip'} key={f} onClick={()=>setFamily(f)}>{f==='All'?'All fragrances':f}</button>)}</div>
 {!home&&<label className="search-box"><Search size={17}/><input placeholder="Search fragrances" value={search} onChange={e=>setSearch(e.target.value)}/></label>}</div>
 <div className="product-grid">{products.map(p=><ProductCard key={p.id} p={p} favorite={favorites.includes(p.id)} toggle={toggle} track={track}/>)}</div>
 {products.length===0&&<p className="muted">No fragrances match your selection.</p>}
 </section>
}
function CollectionPage(props:{store:Store;favorites:string[];toggle:(id:string)=>void;track:(id:string,k:'view'|'click')=>void}){return <main className="inner-page"><Catalogue {...props}/></main>}
function Wishlist({store,favorites,toggle,track}:{store:Store;favorites:string[];toggle:(id:string)=>void;track:(id:string,k:'view'|'click')=>void}){
 const items=store.products.filter(p=>favorites.includes(p.id))
 return <main className="section-wrap inner-page"><div className="eyebrow"><span className="short-line"/> SAVED FOR LATER</div><h2>Your Wishlist</h2>
 {items.length?<div className="product-grid">{items.map(p=><ProductCard key={p.id} p={p} favorite toggle={toggle} track={track}/>)}</div>:<div className="empty"><Heart/><p>Your wishlist is empty.</p><Link className="gold-button" to="/collection">Explore Collection <ArrowRight size={16}/></Link></div>}</main>
}
function ProductPage({store,favorites,toggle,track,onEnquire}:{store:Store;favorites:string[];toggle:(id:string)=>void;track:(id:string,k:'view'|'click')=>void;onEnquire:(e:Enquiry)=>Promise<void>}){
 const {id}=useParams()
 const [enquireOpen,setEnquireOpen]=useState(false)
 const p=store.products.find(x=>x.id===id)
 useEffect(()=>{if(!p)return;const old=document.title;document.title=p.name+' | Yashora Perfumes';return()=>{document.title=old}},[p?.name])
 useEffect(()=>{if(p)track(p.id,'view')},[p?.id,track])
 useEffect(()=>setEnquireOpen(false),[p?.id])
 if(!p)return <main className="empty"><h2>Fragrance not found</h2><Link to="/collection" className="outline-button">Back to collection</Link></main>
 return <main className="section-wrap inner-page"><Link className="back-link" to="/collection"><ArrowLeft size={16}/> Collection</Link>
 <div className="detail-grid"><div className={'detail-art tone-'+p.tone}>{p.image?<img src={p.image} alt={p.name}/>:<Bottle tone={p.tone} name={p.name} bottleStyle={p.bottleStyle || 'spray'} concentration={p.concentration}/>}</div>
 <div><div className="eyebrow"><span className="short-line"/> {p.id}</div><h1 className="detail-title">{p.name}</h1><p className="muted">{p.concentration} · {p.size} ml · {p.family}</p>
 <div className="detail-price">{money(p.price)}</div><p className="description">{p.description}</p><span className="badge inline">{productStatus(p)}</span>
 <div className="detail-actions">
  <button className="gold-button" onClick={()=>setEnquireOpen(true)}><Mail size={17}/> Enquire here</button>
  <a className="outline-button" href={whatsapp(p)} target="_blank" rel="noreferrer" onClick={()=>track(p.id,'click')}><MessageCircle size={17}/> WhatsApp</a>
  <button className="outline-button" onClick={()=>toggle(p.id)}><Heart size={17} fill={favorites.includes(p.id)?'currentColor':'none'}/> Wishlist</button>
 </div>
 <h3>Fragrance notes</h3><div className="notes">{[['Top',p.top],['Heart',p.middle],['Base',p.base]].map(([a,b])=><div key={a}><strong>{a}</strong><span>{b||'—'}</span></div>)}</div>
 </div></div>
 {enquireOpen&&<EnquiryModal product={p} onClose={()=>setEnquireOpen(false)} onSubmit={onEnquire}/>}
 </main>
}
function EnquiryModal({product,onClose,onSubmit}:{product:Product;onClose:()=>void;onSubmit:(e:Enquiry)=>Promise<void>}){
 const [customerName,setCustomerName]=useState('')
 const [phone,setPhone]=useState('')
 const [message,setMessage]=useState('')
 const [busy,setBusy]=useState(false)
 const [err,setErr]=useState('')
 const [sent,setSent]=useState(false)
 useEffect(()=>{
  const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape')onClose()}
  window.addEventListener('keydown',onKey)
  return()=>window.removeEventListener('keydown',onKey)
 },[onClose])
 async function submit(e:React.FormEvent){
  e.preventDefault()
  setErr('')
  const name=customerName.trim()
  const ph=phone.trim()
  const digits=ph.replace(/\D/g,'')
  if(!name){setErr('Please enter your name.');return}
  if(digits.length<8){setErr('Please enter a valid phone number.');return}
  const enquiry:Enquiry={
   id:'ENQ-'+Date.now().toString(36).toUpperCase()+'-'+Math.random().toString(36).slice(2,5).toUpperCase(),
   productId:product.id,
   productName:product.name,
   customerName:name,
   phone:ph,
   message:message.trim(),
   status:'New',
   at:new Date().toISOString(),
   source:getTrafficSource()
  }
  setBusy(true)
  try{
   await onSubmit(enquiry)
   setSent(true)
  }catch(error){
   setErr(error instanceof Error?error.message:String(error))
  }finally{
   setBusy(false)
  }
 }
 return <div className="modal-backdrop" onClick={onClose}>
  <div className="enquiry-modal" role="dialog" aria-modal="true" aria-label={'Enquire about '+product.name} onClick={e=>e.stopPropagation()}>
   <button className="modal-close" onClick={onClose} aria-label="Close enquiry form"><X size={19}/></button>
   {sent?<div className="enquiry-success">
    <CheckCircle2 size={46}/>
    <div className="eyebrow">ENQUIRY RECEIVED</div>
    <h2>Thank you, {customerName.trim()}</h2>
    <p>Your enquiry for <strong>{product.name}</strong> ({product.id}) has been sent to our team. We will contact you shortly on <strong>{phone.trim()}</strong>.</p>
    <div className="action-row">
     <button className="gold-button" onClick={onClose}>Done</button>
     <a className="outline-button" href={whatsapp(product)} target="_blank" rel="noreferrer"><MessageCircle size={16}/> Also chat on WhatsApp</a>
    </div>
   </div>:<>
    <div className="enquiry-header">
     <div className="eyebrow"><span className="short-line"/> PRODUCT ENQUIRY</div>
     <h2>Enquire about {product.name}</h2>
     <p className="muted">Leave your details and our team will get back to you on phone or WhatsApp.</p>
    </div>
    <form className="enquiry-form" onSubmit={e=>void submit(e)}>
     <div className="enquiry-grid">
      <label className="field"><span>Product ID <i>*</i></span><input value={product.id} readOnly className="readonly-input"/></label>
      <label className="field"><span>Product name <i>*</i></span><input value={product.name} readOnly className="readonly-input"/></label>
     </div>
     <div className="enquiry-grid">
      <label className="field"><span>Your name <i>*</i></span><input required placeholder="Name" value={customerName} onChange={e=>setCustomerName(e.target.value)} autoComplete="name"/></label>
      <label className="field"><span>Phone number <i>*</i></span><input required type="tel" placeholder="Your phone number" value={phone} onChange={e=>setPhone(e.target.value)} autoComplete="tel"/></label>
     </div>
     <label className="field"><span>Your message <small>Optional</small></span><textarea rows={4} placeholder="What would you like to know about this fragrance?" value={message} onChange={e=>setMessage(e.target.value)}/></label>
     <p className="enquiry-note">Yashora Perfumes will use your details to respond to this product enquiry.</p>
     {err&&<p className="form-error" role="alert">{err}</p>}
     <button className="gold-button enquiry-submit" disabled={busy}>{busy?'Sending enquiry…':'Send Product Enquiry'} {!busy&&<ArrowRight size={17}/>}</button>
    </form>
   </>}
  </div>
 </div>
}
function OfferPopup({store,ready}:{store:Store;ready:boolean}){
 const [open,setOpen]=useState(false)
 const offer=store.settings.offer
 const {pathname}=useLocation()
 useEffect(()=>{if(ready&&pathname==='/'&&offer.enabled&&!sessionStorage.getItem('yashora-offer-seen')){const t=setTimeout(()=>setOpen(true),700);return()=>clearTimeout(t)}},[ready,pathname,offer.enabled])
 const close=useCallback(()=>{setOpen(false);try{sessionStorage.setItem('yashora-offer-seen','1')}catch{}},[])
 useEffect(()=>{
  if(!open)return
  const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape')close()}
  window.addEventListener('keydown',onKey)
  return()=>window.removeEventListener('keydown',onKey)
 },[open,close])
 if(!open||pathname!=='/'||!offer.enabled)return null
 const target=offer.productId&&store.products.some(p=>p.id===offer.productId)?'/product/'+encodeURIComponent(offer.productId):'/collection'
 return <div className="modal-backdrop" onClick={close}><div role="dialog" aria-modal="true" aria-label={offer.title} className={'offer-modal preset-'+offer.preset.toLowerCase().replace(/\s+/g,'-')} onClick={e=>e.stopPropagation()}>
 <button className="modal-close" onClick={close} aria-label="Close offer"><X size={20}/></button>
 {offer.image&&<img className="offer-image" src={offer.image} alt="Offer"/>}
 <div className="offer-content"><div className="eyebrow"><Sparkles size={14}/> SPECIAL OFFER</div><h2>{offer.title}</h2><p>{offer.text}</p>
 <Link className="gold-button" onClick={close} to={target}>{offer.action||'Explore collection'} <ArrowRight size={16}/></Link></div>
 </div></div>
}
function Footer(){
 const {pathname}=useLocation()
 if(pathname.startsWith('/admin'))return null
 return <footer><div className="footer-inner"><div><span className="footer-brand">Yashora Perfumes</span><p>Luxury in Every Spray.</p></div><div className="footer-links"><Link to="/collection">Collection</Link><a href={whatsapp()} target="_blank" rel="noreferrer">WhatsApp <ArrowUpRight size={14}/></a></div></div><div className="copyright">© {new Date().getFullYear()} Yashora Perfumes · India</div></footer>
}
createRoot(document.getElementById('root')!).render(<App/>)




