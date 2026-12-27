import { useCallback, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Flower2, Heart, Menu, MessageCircle, Search, Sparkles, X, Gem, Droplets, Wind } from 'lucide-react'
import { Bottle, HeroScene } from './Bottle'
import { Admin } from './Admin'
import { initial, localRead, localWrite, loadStore, productStatus, supabase, saveActivity, whatsapp, money, type Product, type Store, type Activity } from './data'
import './style.css'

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
 const favCount = ready ? store.products.filter(p=>favorites.includes(p.id)).length : 0
 return <BrowserRouter><ScrollManager/><Header store={store} count={favCount}/>
 {error&&<div className="error-banner" role="alert"><span>{error}</span><button className="banner-close" onClick={()=>setError('')} aria-label="Dismiss message"><X size={16}/></button></div>}
 <Routes>
  <Route path="/" element={<Home store={store} favorites={favorites} toggle={toggleFavorite} track={track} ready={ready}/>}/>
  <Route path="/collection" element={<CollectionPage store={store} favorites={favorites} toggle={toggleFavorite} track={track}/>}/>
  <Route path="/wishlist" element={<Wishlist store={store} favorites={favorites} toggle={toggleFavorite} track={track}/>}/>
  <Route path="/product/:id" element={<ProductPage store={store} favorites={favorites} toggle={toggleFavorite} track={track}/>}/>
  <Route path="/admin" element={<Admin store={store} update={update} reload={async()=>setStore(await loadStore())}/>}/>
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
 return <>
 {store.settings.showAnnouncement&&<div className="announcement"><Sparkles size={13}/><span className={store.settings.announcementMotion?"announcement-motion":""}>{store.settings.announcement}</span><Sparkles size={13}/></div>}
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
 {active?.image?<div className="hero-upload"><img src={active.image} alt={active.name}/></div>:<HeroScene name={active?.name || 'Royal Oud'} tone={active?.tone || 'amber'}/>}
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
 {p.image?<img src={p.image} alt={p.name+' perfume bottle'} loading="lazy"/>:<Bottle tone={p.tone} name={p.name}/>}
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
function ProductPage({store,favorites,toggle,track}:{store:Store;favorites:string[];toggle:(id:string)=>void;track:(id:string,k:'view'|'click')=>void}){
 const {id}=useParams()
 const p=store.products.find(x=>x.id===id)
 useEffect(()=>{if(!p)return;const old=document.title;document.title=p.name+' | Yashora Perfumes';return()=>{document.title=old}},[p?.name])
 useEffect(()=>{if(p)track(p.id,'view')},[p?.id,track])
 if(!p)return <main className="empty"><h2>Fragrance not found</h2><Link to="/collection" className="outline-button">Back to collection</Link></main>
 return <main className="section-wrap inner-page"><Link className="back-link" to="/collection"><ArrowLeft size={16}/> Collection</Link>
 <div className="detail-grid"><div className={'detail-art tone-'+p.tone}>{p.image?<img src={p.image} alt={p.name}/>:<Bottle tone={p.tone} name={p.name}/>}</div>
 <div><div className="eyebrow"><span className="short-line"/> {p.id}</div><h1 className="detail-title">{p.name}</h1><p className="muted">{p.concentration} · {p.size} ml · {p.family}</p>
 <div className="detail-price">{money(p.price)}</div><p className="description">{p.description}</p><span className="badge inline">{productStatus(p)}</span>
 <div className="detail-actions"><WhatsAppButton p={p} track={track}/><button className="outline-button" onClick={()=>toggle(p.id)}><Heart size={17} fill={favorites.includes(p.id)?'currentColor':'none'}/> Wishlist</button></div>
 <h3>Fragrance notes</h3><div className="notes">{[['Top',p.top],['Heart',p.middle],['Base',p.base]].map(([a,b])=><div key={a}><strong>{a}</strong><span>{b||'—'}</span></div>)}</div>
 </div></div></main>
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
function Footer(){return <footer><div className="footer-inner"><div><span className="footer-brand">Yashora Perfumes</span><p>Luxury in Every Spray.</p></div><div className="footer-links"><Link to="/collection">Collection</Link><a href={whatsapp()} target="_blank" rel="noreferrer">WhatsApp <ArrowUpRight size={14}/></a></div></div><div className="copyright">© {new Date().getFullYear()} Yashora Perfumes · India</div></footer>}
createRoot(document.getElementById('root')!).render(<App/>)




