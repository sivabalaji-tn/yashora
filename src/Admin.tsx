import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, BarChart3, Boxes, Check, ClipboardList, FileText, ImagePlus, LayoutDashboard, Megaphone, Package, Plus, Printer, Search, ShoppingBag, Sparkles, Trash2, Upload, X } from 'lucide-react'
import { type Store, type Product, type Settings, type Offer, type Bill, type BillLine, supabase, saveProduct, removeProduct, saveSettings, saveBill, uploadImage, money } from './data'

type Props={store:Store;update:(fn:(s:Store)=>Store)=>void;reload:()=>Promise<void>}
const message=(e:unknown)=>e instanceof Error?e.message:String(e)
export function Admin(props:Props){
 const [session,setSession]=useState<string|null>(null)
 const [allowed,setAllowed]=useState(!supabase)
 const [checking,setChecking]=useState(!!supabase)
 const [email,setEmail]=useState('')
 const [password,setPassword]=useState('')
 const [err,setErr]=useState('')
 useEffect(()=>{
  if(!supabase)return
  const client=supabase
  void client.auth.getSession().then(({data})=>setSession(data.session?.user.id || ''))
  const {data}=client.auth.onAuthStateChange((_e,s)=>setSession(s?.user.id || ''))
  return ()=>data.subscription.unsubscribe()
 },[])
 useEffect(()=>{
  if(!supabase||session===null)return
  if(!session){setAllowed(false);setChecking(false);return}
  let live=true
  setChecking(true)
  void supabase.from('admin_users').select('user_id').eq('user_id',session).maybeSingle().then(({data,error})=>{
   if(live){setAllowed(!!data&&!error);setChecking(false);if(error)setErr(error.message)}
  })
  return ()=>{live=false}
 },[session])
 async function signIn(e:FormEvent){
  e.preventDefault();setErr('')
  if(!supabase)return
  const {error}=await supabase.auth.signInWithPassword({email,password})
  if(error)setErr(error.message)
 }
 useEffect(()=>{if(allowed&&session)void props.reload().catch(e=>setErr(message(e)))},[allowed,session])
 if(checking)return <main className="empty">Checking admin access…</main>
 if(!allowed)return <main className="auth-page"><div className="auth-panel"><div className="eyebrow">YASHORA MANAGEMENT</div><h2>Admin sign in</h2>
 {session?<><p>This account does not have admin access.</p><button className="outline-button" onClick={()=>void supabase?.auth.signOut()}>Sign out</button></>:<form onSubmit={signIn}><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/></label><button className="gold-button">Sign in</button></form>}
 {err&&<p className="form-error">{err}</p>}<Link to="/" className="back-link"><ArrowLeft size={16}/> Back to website</Link></div></main>
 return <Dashboard {...props}/>
}
const tabs=[['Overview',LayoutDashboard],['Products',Package],['Inventory',Boxes],['Homepage',Megaphone],['Offers',Sparkles],['Analytics',BarChart3],['Billing',FileText]] as const
function Dashboard({store,update,reload}:Props){
 const [tab,setTab]=useState('Overview')
 const [notice,setNotice]=useState('')
 const [edit,setEdit]=useState<Product|null>(null)
 const [search,setSearch]=useState('')
 function notify(s:string){setNotice(s);setTimeout(()=>setNotice(''),4000)}
 async function act(fn:()=>Promise<void>){try{await fn()}catch(e){notify(message(e))}}
 async function putProduct(p:Product){
  await saveProduct(p);update(s=>({...s,products:[...s.products.filter(x=>x.id!==p.id),p].sort((a,b)=>a.id.localeCompare(b.id))}));notify('Product saved');setEdit(null)
 }
 async function delProduct(p:Product){
  if(!confirm('Delete '+p.name+'?'))return
  await removeProduct(p.id);update(s=>({...s,products:s.products.filter(x=>x.id!==p.id)}));notify('Product deleted')
 }
 async function putSettings(settings:Settings){await saveSettings(settings);update(s=>({...s,settings}));notify('Settings saved')}
 function newProduct(){
  const max=Math.max(0,...store.products.map(p=>Number(p.id.replace(/^YP-/,''))||0))
  setEdit({id:'YP-'+String(max+1).padStart(3,'0'),name:'',family:'Oud',concentration:'Eau de Parfum',size:50,price:0,stock:0,description:'',top:'',middle:'',base:'',image:'',tone:'amber',featured:false,bestseller:false,status:'Available'})
 }
 const views=store.activity.filter(a=>a.kind==='view').length
 const clicks=store.activity.filter(a=>a.kind==='click').length
 const low=store.products.filter(p=>p.stock<=5)
 return <main className="admin-layout"><aside className="admin-sidebar"><div className="admin-brand"><span className="eyebrow">YASHORA</span><h3>Management</h3></div>
 {tabs.map(([t,I])=><button key={t} className={tab===t?'admin-tab active':'admin-tab'} onClick={()=>{setTab(t);setSearch('')}}><I size={18}/>{t}</button>)}
 <Link to="/" className="back-link"><ArrowLeft size={16}/> View website</Link>
 {supabase&&<button className="admin-tab" onClick={()=>void supabase?.auth.signOut()}>Sign out</button>}
 </aside><div className="admin-content">
 <div className="admin-heading"><div><div className="eyebrow">ADMIN WORKSPACE</div><h1>{tab}</h1></div>{!supabase&&<span className="demo-pill">Local preview</span>}</div>
 {!supabase&&<p className="preview-note">Changes are saved in this browser. Connect Supabase to share the catalogue and admin data across devices.</p>}
 {tab==='Overview'&&<>
 <div className="stats-grid">{[['Products',store.products.length,Package],['Bottles in stock',store.products.reduce((n,p)=>n+p.stock,0),Boxes],['Product views',views,BarChart3],['Product clicks',clicks,ShoppingBag]].map(([label,value,I])=>{const Icon=I as typeof Package;return <div className="stat" key={String(label)}><Icon size={20}/><strong>{String(value)}</strong><span>{String(label)}</span></div>})}</div>
 <div className="panel"><h3>Low stock</h3>{low.length?low.map(p=><div className="table-row" key={p.id}><span>{p.name} · {p.id}</span><strong>{p.stock} left</strong></div>):<p className="muted">All products have more than 5 bottles.</p>}<button className="outline-button" onClick={()=>setTab('Inventory')}>Manage inventory</button></div>
 <div className="panel"><h3>Quick actions</h3><div className="action-row"><button className="gold-button" onClick={newProduct}><Plus size={16}/> Add product</button><button className="outline-button" onClick={()=>setTab('Billing')}><Printer size={16}/> Create bill</button><button className="outline-button" onClick={()=>setTab('Offers')}>Manage offers</button></div></div>
 </>}
 {tab==='Products'&&<div className="panel"><div className="panel-head"><h3>Catalogue products</h3><button className="gold-button" onClick={newProduct}><Plus size={16}/> Add product</button></div>
 <label className="search-box"><Search size={16}/><input placeholder="Search by name or ID" value={search} onChange={e=>setSearch(e.target.value)}/></label>
 {store.products.filter(p=>(p.name+' '+p.id).toLowerCase().includes(search.toLowerCase())).map(p=><div className="table-row" key={p.id}><div><strong>{p.name}</strong><small>{p.id} · {p.family} · {money(p.price)}</small></div><div className="action-row"><button className="outline-button" onClick={()=>setEdit(p)}>Edit</button><button className="icon-button" aria-label={'Delete '+p.name} onClick={()=>void act(()=>delProduct(p))}><Trash2 size={16}/></button></div></div>)}
 </div>}
 {tab==='Inventory'&&<div className="panel"><h3>Bottle inventory</h3><p className="muted">Track available bottles for each product. Low stock is flagged at 5 bottles or fewer.</p>
 {store.products.map(p=><StockRow key={p.id} p={p} onSave={stock=>act(()=>putProduct({...p,stock}))}/>)}</div>}
 {tab==='Homepage'&&<HomepageEditor settings={store.settings} onSave={s=>act(()=>putSettings(s))}/>}
 {tab==='Offers'&&<OfferEditor settings={store.settings} products={store.products} onSave={s=>act(()=>putSettings(s))} notify={notify}/>}
 {tab==='Analytics'&&<div className="panel"><h3>Product activity</h3><p className="muted">Views count product detail visits. Clicks count product links and WhatsApp enquiries.</p>
 <div className="stats-grid two"><div className="stat"><strong>{views}</strong><span>Views</span></div><div className="stat"><strong>{clicks}</strong><span>Clicks</span></div></div>
 <div className="analytics-head"><span>Product</span><span>Views</span><span>Clicks</span></div>
 {store.products.map(p=><div className="analytics-row" key={p.id}><span>{p.name}<small>{p.id}</small></span><strong>{store.activity.filter(a=>a.productId===p.id&&a.kind==='view').length}</strong><strong>{store.activity.filter(a=>a.productId===p.id&&a.kind==='click').length}</strong></div>)}
 <p className="muted">Shows the latest 5,000 recorded events.</p><button className="outline-button" onClick={()=>void act(reload)}>Refresh activity</button></div>}
 {tab==='Billing'&&<Billing store={store} update={update} notify={notify}/>}
 </div>
 {edit&&<ProductEditor key={edit.id} product={edit} existing={store.products.some(p=>p.id===edit.id)} onClose={()=>setEdit(null)} onSave={p=>act(()=>putProduct(p))}/>}
 {notice&&<div className="toast" role="status">{notice}</div>}
 </main>
}
function StockRow({p,onSave}:{p:Product;onSave:(n:number)=>Promise<void>}){
 const [stock,setStock]=useState(p.stock)
 useEffect(()=>setStock(p.stock),[p.stock])
 return <div className="table-row"><div><strong>{p.name}</strong><small>{p.id} {p.stock<=5?' · Low stock':''}</small></div>
 <div className="action-row"><input className="stock-input" aria-label={'Stock for '+p.name} type="number" min="0" step="1" value={stock} onChange={e=>setStock(Math.max(0,Math.floor(Number(e.target.value))))}/><button className="outline-button" onClick={()=>void onSave(stock)}>Save</button></div></div>
}
function Field({label,children}:{label:string;children:React.ReactNode}){return <label className="field"><span>{label}</span>{children}</label>}
function ProductEditor({product,existing,onClose,onSave}:{product:Product;existing:boolean;onClose:()=>void;onSave:(p:Product)=>Promise<void>}){
 const [p,setP]=useState(product)
 const [err,setErr]=useState('')
 const [busy,setBusy]=useState(false)
 const change=<K extends keyof Product>(k:K,v:Product[K])=>setP(x=>({...x,[k]:v}))
 async function image(file?:File){if(!file)return;setBusy(true);try{change('image',await uploadImage(file));setErr('')}catch(e){setErr(message(e))}finally{setBusy(false)}}
 return <div className="modal-backdrop"><div className="editor-modal" role="dialog" aria-modal="true" aria-label="Product editor">
 <div className="panel-head"><h2>{existing?'Edit product':'Add product'}</h2><button className="icon-button" onClick={onClose} aria-label="Close"><X size={20}/></button></div>
 <form onSubmit={e=>{e.preventDefault();void onSave(p)}}><div className="form-grid">
 <Field label="Product ID"><input value={p.id} disabled/></Field>
 <Field label="Product name"><input required value={p.name} onChange={e=>change('name',e.target.value)}/></Field>
 <Field label="Fragrance family"><input required value={p.family} onChange={e=>change('family',e.target.value)}/></Field>
 <Field label="Concentration"><input value={p.concentration} onChange={e=>change('concentration',e.target.value)}/></Field>
 <Field label="Size (ml)"><input type="number" min="1" required value={p.size} onChange={e=>change('size',Number(e.target.value))}/></Field>
 <Field label="Price (₹)"><input type="number" min="0" step=".01" required value={p.price} onChange={e=>change('price',Number(e.target.value))}/></Field>
 <Field label="Stock (bottles)"><input type="number" min="0" step="1" required value={p.stock} onChange={e=>change('stock',Number(e.target.value))}/></Field>
 <Field label="Availability"><select value={p.status} onChange={e=>change('status',e.target.value as Product['status'])}>{['Available','Coming soon','Sold out'].map(s=><option key={s}>{s}</option>)}</select></Field>
 {(['top','middle','base'] as const).map(k=><Field key={k} label={k[0].toUpperCase()+k.slice(1)+' notes'}><input value={p[k]} onChange={e=>change(k,e.target.value)}/></Field>)}
 <Field label="Illustration colour"><select value={p.tone} onChange={e=>change('tone',e.target.value)}>{['amber','rose','gold','citrus'].map(c=><option key={c}>{c}</option>)}</select></Field>
 </div><Field label="Description"><textarea rows={3} value={p.description} onChange={e=>change('description',e.target.value)}/></Field>
 <Field label="Bottle photo"><input type="file" accept="image/*" onChange={e=>void image(e.target.files?.[0])}/></Field>
 {p.image&&<div className="image-preview"><img src={p.image} alt="Bottle preview"/><button type="button" className="outline-button" onClick={()=>change('image','')}>Remove image</button></div>}
 <div className="action-row"><label className="check-label"><input type="checkbox" checked={p.featured} onChange={e=>change('featured',e.target.checked)}/> Featured</label><label className="check-label"><input type="checkbox" checked={p.bestseller} onChange={e=>change('bestseller',e.target.checked)}/> Bestseller</label></div>
 {err&&<p className="form-error">{err}</p>}<button className="gold-button" disabled={busy}><Check size={16}/> {busy?'Uploading…':'Save product'}</button>
 </form></div></div>
}

function HomepageEditor({settings,onSave}:{settings:Settings;onSave:(s:Settings)=>Promise<void>}){
 const [s,setS]=useState(settings)
 return <form className="panel" onSubmit={e=>{e.preventDefault();void onSave(s)}}><h3>Homepage announcement</h3>
 <p className="muted">Publish a message in the gold announcement bar above the navigation.</p>
 <label className="check-label"><input type="checkbox" checked={s.showAnnouncement} onChange={e=>setS({...s,showAnnouncement:e.target.checked})}/> Show announcement</label>
 <label className="check-label"><input type="checkbox" checked={!!s.announcementMotion} onChange={e=>setS({...s,announcementMotion:e.target.checked})}/> Scroll announcement</label>
 <Field label="Announcement text"><textarea rows={3} value={s.announcement} onChange={e=>setS({...s,announcement:e.target.value})} required/></Field>
 <div className="announcement preview-announcement"><Megaphone size={14}/> {s.announcement}</div>
 <button className="gold-button">Publish announcement</button>
 <h3 className="business-heading">Bill business details</h3><div className="form-grid">
 <Field label="Business name"><input required value={s.business} onChange={e=>setS({...s,business:e.target.value})}/></Field>
 <Field label="GSTIN (optional)"><input value={s.gst} onChange={e=>setS({...s,gst:e.target.value})}/></Field></div>
 <Field label="Business address (optional)"><textarea rows={2} value={s.address} onChange={e=>setS({...s,address:e.target.value})}/></Field>
 <button className="gold-button">Save business details</button></form>
}
const presets=['Gold Classic','Velvet Noir','Festive Gold','Rose Luxe','Midnight Blue','Minimal Ivory','Hot Sale','Image Spotlight']
function OfferEditor({settings,products,onSave,notify}:{settings:Settings;products:Product[];onSave:(s:Settings)=>Promise<void>;notify:(s:string)=>void}){
 const [offer,setOffer]=useState<Offer>(settings.offer)
 const [busy,setBusy]=useState(false)
 const change=<K extends keyof Offer>(k:K,v:Offer[K])=>setOffer(o=>({...o,[k]:v}))
 async function image(file?:File){if(!file)return;setBusy(true);try{change('image',await uploadImage(file))}catch(e){notify(message(e))}finally{setBusy(false)}}
 return <form className="panel" onSubmit={e=>{e.preventDefault();void onSave({...settings,offer})}}>
 <h3>Homepage offer popup</h3><p className="muted">Choose a layout, add your campaign details and publish it to the homepage.</p>
 <label className="check-label"><input type="checkbox" checked={offer.enabled} onChange={e=>change('enabled',e.target.checked)}/> Enable offer popup</label>
 <h4>Choose a preset</h4><div className="preset-grid">{presets.map(p=><button type="button" key={p} className={'preset-tile preset-'+p.toLowerCase().replace(/ /g,'-')+(offer.preset===p?' chosen':'')} onClick={()=>change('preset',p)}><Sparkles size={16}/><span>{p}</span></button>)}</div>
 <div className="form-grid"><Field label="Offer title"><input required value={offer.title} onChange={e=>change('title',e.target.value)}/></Field>
 <Field label="Button text"><input value={offer.action} onChange={e=>change('action',e.target.value)}/></Field>
 <Field label="Offer description"><textarea rows={3} value={offer.text} onChange={e=>change('text',e.target.value)}/></Field>
 <Field label="Button destination"><select value={offer.productId} onChange={e=>change('productId',e.target.value)}><option value="">Full collection</option>{products.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
 </div><Field label="Campaign image"><input type="file" accept="image/*" onChange={e=>void image(e.target.files?.[0])}/></Field>
 {offer.image&&<div className="image-preview"><img src={offer.image} alt="Campaign preview"/><button type="button" className="outline-button" onClick={()=>change('image','')}>Remove image</button></div>}
 <h4>Popup preview</h4><div className={'offer-preview preset-'+offer.preset.toLowerCase().replace(/ /g,'-')}>{offer.image&&<img src={offer.image} alt=""/>}<div className="offer-content"><div className="eyebrow">SPECIAL OFFER</div><h2>{offer.title}</h2><p>{offer.text}</p><span className="gold-button">{offer.action||'Explore collection'}</span></div></div>
 <button className="gold-button" disabled={busy}>{busy?'Uploading…':'Save offer'}</button></form>
}
function makeBill():Bill{
 const id='INV-'+Date.now().toString(36).toUpperCase()
 return {id,date:new Date().toISOString().slice(0,10),customer:'',phone:'',payment:'COD',delivery:0,filename:'Yashora-'+id,lines:[]}
}
function Billing({store,update,notify}:{store:Store;update:Props['update'];notify:(s:string)=>void}){
 const [bill,setBill]=useState<Bill>(makeBill)
 const [query,setQuery]=useState('')
 const [selected,setSelected]=useState('')
 const [busy,setBusy]=useState(false)
 const change=<K extends keyof Bill>(k:K,v:Bill[K])=>setBill(b=>({...b,[k]:v}))
 const subtotal=bill.lines.reduce((n,l)=>n+l.qty*l.price,0)
 const products=store.products.filter(p=>(p.name+' '+p.id).toLowerCase().includes(query.toLowerCase()))
 function add(){
  const p=store.products.find(x=>x.id===selected)
  if(!p)return
  const old=bill.lines.find(l=>l.productId===p.id)
  change('lines',old?bill.lines.map(l=>l.productId===p.id?{...l,qty:l.qty+1}:l):[...bill.lines,{productId:p.id,name:p.name,qty:1,price:p.price}])
  setSelected('');setQuery('')
 }
 function lineChange(index:number,field:keyof BillLine,value:string|number){
  change('lines',bill.lines.map((l,i)=>i===index?{...l,[field]:value}:l))
 }
 async function save(print=false){
  if(!bill.lines.length){notify('Add at least one product to the bill.');return}
  setBusy(true)
  try{
   await saveBill(bill);update(s=>({...s,bills:[bill,...s.bills.filter(b=>b.id!==bill.id)]}))
   if(print){
    const old=document.title
    document.title=(bill.filename||bill.id).replace(/[\\/:*?"<>|]/g,'-')
    const restore=()=>{document.title=old;window.removeEventListener('afterprint',restore)}
    window.addEventListener('afterprint',restore)
    setTimeout(()=>window.print(),100)
   }else notify('Bill saved')
  }catch(e){notify(message(e))}finally{setBusy(false)}
 }
 return <>
 <div className="panel"><div className="panel-head"><h3>Bill editor</h3><button className="outline-button" onClick={()=>{setBill(makeBill());setSelected('');setQuery('')}}><Plus size={16}/> New bill</button></div>
 <div className="form-grid">
 <Field label="Invoice number"><input value={bill.id} onChange={e=>change('id',e.target.value)}/></Field>
 <Field label="Date"><input type="date" value={bill.date} onChange={e=>change('date',e.target.value)}/></Field>
 <Field label="Customer name"><input value={bill.customer} onChange={e=>change('customer',e.target.value)} placeholder="Customer name"/></Field>
 <Field label="Customer phone"><input type="tel" value={bill.phone} onChange={e=>change('phone',e.target.value)} placeholder="Optional"/></Field>
 <Field label="Payment method"><select value={bill.payment} onChange={e=>change('payment',e.target.value as Bill['payment'])}><option>COD</option><option>Online</option></select></Field>
 <Field label="Delivery charge (₹)"><input type="number" min="0" step=".01" value={bill.delivery} onChange={e=>change('delivery',Math.max(0,Number(e.target.value)))}/></Field>
 <Field label="PDF filename"><input value={bill.filename} onChange={e=>change('filename',e.target.value)} placeholder="Bill filename"/></Field>
 </div><h4>Add products</h4><div className="form-grid">
 <label className="search-box"><Search size={16}/><input value={query} onChange={e=>{setQuery(e.target.value);setSelected('')}} placeholder="Search product name or ID"/></label>
 <select aria-label="Select product" value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Select product</option>{products.map(p=><option key={p.id} value={p.id}>{p.name} · {p.id} · {money(p.price)}</option>)}</select></div>
 <button className="outline-button" disabled={!selected} onClick={add}><Plus size={16}/> Add to bill</button>
 <div className="bill-lines">{bill.lines.map((l,i)=><div className="bill-line" key={l.productId}><div><strong>{l.name}</strong><small>{l.productId}</small></div>
 <Field label="Qty"><input type="number" min="1" step="1" value={l.qty} onChange={e=>lineChange(i,'qty',Math.max(1,Math.floor(Number(e.target.value))))}/></Field>
 <Field label="Unit price"><input type="number" min="0" step=".01" value={l.price} onChange={e=>lineChange(i,'price',Math.max(0,Number(e.target.value)))}/></Field>
 <strong>{money(l.qty*l.price)}</strong><button className="icon-button" aria-label="Remove line" onClick={()=>change('lines',bill.lines.filter((_,j)=>i!==j))}><Trash2 size={16}/></button></div>)}</div>
 <div className="bill-total"><span>Subtotal {money(subtotal)}</span><span>Delivery {money(bill.delivery)}</span><strong>Total {money(subtotal+bill.delivery)}</strong></div>
 <div className="action-row"><button className="outline-button" disabled={busy} onClick={()=>void save()}>Save bill</button><button className="gold-button" disabled={busy} onClick={()=>void save(true)}><Printer size={16}/> Print A6 / Save PDF</button></div>
 <p className="muted">The print dialog lets you print or save as PDF. The filename above is used as the suggested document title.</p>
 </div>
 <div className="panel"><h3>Recent bills</h3>{store.bills.length?store.bills.slice(0,20).map(b=><div className="table-row" key={b.id}><div><strong>{b.id}</strong><small>{b.date} · {b.customer||'Walk-in customer'} · {b.payment}</small></div><button className="outline-button" onClick={()=>setBill(b)}>Open</button></div>):<p className="muted">Saved bills will appear here.</p>}</div>
 <div className="bill-print"><div className="print-brand">{store.settings.business}</div>
 <div className="print-tag">Luxury in Every Spray</div>{store.settings.address&&<p>{store.settings.address}</p>}{store.settings.gst&&<p>GSTIN: {store.settings.gst}</p>}
 <h3>INVOICE</h3><div className="print-meta"><span>{bill.id}</span><span>{bill.date}</span></div>
 {bill.customer&&<p>Customer: {bill.customer}</p>}{bill.phone&&<p>Phone: {bill.phone}</p>}<p>Payment: {bill.payment}</p>
 <table><thead><tr><th>Product</th><th>Qty</th><th>Amount</th></tr></thead><tbody>{bill.lines.map(l=><tr key={l.productId}><td>{l.name}<small>{l.productId}</small></td><td>{l.qty}</td><td>{money(l.qty*l.price)}</td></tr>)}</tbody></table>
 <div className="print-meta"><span>Subtotal</span><span>{money(subtotal)}</span></div><div className="print-meta"><span>Delivery</span><span>{money(bill.delivery)}</span></div>
 <div className="print-meta print-total"><strong>Total</strong><strong>{money(subtotal+bill.delivery)}</strong></div><p className="print-thanks">Thank you for choosing Yashora.</p>
 </div>
 </>
}



