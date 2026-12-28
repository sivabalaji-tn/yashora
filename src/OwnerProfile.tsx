import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
 Boxes, Building2, CalendarDays, Check, Copy, ExternalLink, FileText, Globe,
 Inbox, MapPin, Megaphone, MessageCircle, Package, Phone, Quote, RefreshCw,
 Sparkles, StickyNote, UserRound
} from 'lucide-react'
import { money, type Store } from './data'

type DailyQuote = { quote: string; author: string; category: string; date: string; source: 'api' | 'daily' }

const QUOTE_CACHE_KEY = 'yashora-daily-quote-v1'
const NOTES_KEY = 'yashora-owner-notes-v1'
const QUOTES_API_URL = 'https://api.api-ninjas.com/v2/quotes?categories=success%2Cwisdom'
const OWNER_PHONE = '8015238009'
const OWNER_WHATSAPP = '918015238009'

const FALLBACK_QUOTES: Omit<DailyQuote, 'date' | 'source'>[] = [
 { quote: 'Success usually comes to those who are too busy to be looking for it.', author: 'Henry David Thoreau', category: 'success' },
 { quote: 'The quality of a fragrance is remembered long after the moment has passed.', author: 'Yashora Philosophy', category: 'wisdom' },
 { quote: 'Do not wait to strike till the iron is hot; make it hot by striking.', author: 'William Butler Yeats', category: 'success' },
 { quote: 'Small daily improvements over time lead to stunning results.', author: 'Robin Sharma', category: 'wisdom' },
 { quote: 'Opportunities do not happen. You create them.', author: 'Chris Grosser', category: 'success' },
 { quote: 'Excellence is never an accident. It is the result of high intention and sincere effort.', author: 'Aristotle', category: 'wisdom' },
 { quote: 'Great things in business are never done in a rush — they are built with care and consistency.', author: 'Daily Wisdom', category: 'wisdom' },
 { quote: 'The secret of getting ahead is getting started.', author: 'Mark Twain', category: 'success' },
 { quote: 'Turn your wounds into wisdom and your challenges into stepping stones.', author: 'Oprah Winfrey', category: 'wisdom' },
 { quote: 'Action is the foundational key to all success.', author: 'Pablo Picasso', category: 'success' },
 { quote: 'Consistency creates trust, and trust builds an unforgettable brand.', author: 'Daily Wisdom', category: 'wisdom' },
 { quote: 'Believe you can and you are halfway there.', author: 'Theodore Roosevelt', category: 'success' },
 { quote: 'Patience, persistence, and perspiration make an unbeatable combination for success.', author: 'Napoleon Hill', category: 'success' },
 { quote: 'The only way to do great work is to love what you do.', author: 'Steve Jobs', category: 'success' },
 { quote: 'Knowing yourself is the beginning of all wisdom.', author: 'Aristotle', category: 'wisdom' },
 { quote: 'Luxury lies in detail, authenticity, and the emotion you leave behind.', author: 'Daily Wisdom', category: 'wisdom' },
 { quote: 'Dream big, start small, act now.', author: 'Robin Sharma', category: 'success' },
 { quote: 'Success is the sum of small efforts, repeated day in and day out.', author: 'Robert Collier', category: 'success' },
 { quote: 'In the middle of every difficulty lies opportunity.', author: 'Albert Einstein', category: 'wisdom' },
 { quote: 'Make every customer feel valued, and your business will grow beyond expectations.', author: 'Daily Wisdom', category: 'wisdom' },
 { quote: 'Discipline is the bridge between goals and accomplishment.', author: 'Jim Rohn', category: 'success' },
 { quote: 'Stay curious, stay humble, and keep creating beauty that lasts.', author: 'Daily Wisdom', category: 'wisdom' },
 { quote: 'A brand is a voice and a product is a souvenir.', author: 'Lisa Gansky', category: 'wisdom' },
 { quote: 'Well done is better than well said.', author: 'Benjamin Franklin', category: 'wisdom' },
 { quote: 'Focus on being productive instead of busy.', author: 'Tim Ferriss', category: 'success' },
 { quote: 'You do not have to be great to start, but you have to start to be great.', author: 'Zig Ziglar', category: 'success' },
 { quote: 'The future belongs to those who believe in the beauty of their dreams.', author: 'Eleanor Roosevelt', category: 'wisdom' },
 { quote: 'Hard work beats talent when talent does not work hard.', author: 'Tim Notke', category: 'success' },
 { quote: 'Simplicity is the ultimate sophistication.', author: 'Leonardo da Vinci', category: 'wisdom' },
 { quote: 'Build a reputation so strong that your name opens doors before you arrive.', author: 'Daily Wisdom', category: 'success' },
 { quote: 'Every morning brings new potential — make today count.', author: 'Daily Wisdom', category: 'wisdom' }
]

function todayKey(d = new Date()): string {
 const y = d.getFullYear()
 const m = String(d.getMonth() + 1).padStart(2, '0')
 const day = String(d.getDate()).padStart(2, '0')
 return `${y}-${m}-${day}`
}

function dayOfYear(d = new Date()): number {
 const start = new Date(d.getFullYear(), 0, 0)
 return Math.floor((d.getTime() - start.getTime()) / 86400000)
}

function fallbackForToday(offset = 0): DailyQuote {
 const idx = (dayOfYear() + offset) % FALLBACK_QUOTES.length
 const pick = FALLBACK_QUOTES[idx]
 return { ...pick, date: todayKey(), source: 'daily' }
}

function readCachedQuote(): DailyQuote | null {
 try {
  const raw = localStorage.getItem(QUOTE_CACHE_KEY)
  if (!raw) return null
  const parsed = JSON.parse(raw) as DailyQuote
  if (parsed && parsed.quote && parsed.date === todayKey()) return parsed
  return null
 } catch {
  return null
 }
}

function writeCachedQuote(q: DailyQuote) {
 try { localStorage.setItem(QUOTE_CACHE_KEY, JSON.stringify(q)) } catch {}
}

async function fetchQuoteFromApi(): Promise<DailyQuote | null> {
 const apiKey = import.meta.env.VITE_API_NINJAS_KEY as string | undefined
 const headers: Record<string, string> = {}
 if (apiKey) headers['X-Api-Key'] = apiKey
 try {
  const res = await fetch(QUOTES_API_URL, { headers })
  if (!res.ok) return null
  const data = await res.json() as Array<{ quote?: string; author?: string; category?: string; categories?: string[] }>
  const first = Array.isArray(data) ? data[0] : null
  if (!first?.quote) return null
  const category = first.category || (Array.isArray(first.categories) ? first.categories[0] : '') || 'wisdom'
  return {
   quote: first.quote.trim(),
   author: (first.author || 'Unknown').trim(),
   category: String(category).toLowerCase(),
   date: todayKey(),
   source: 'api'
  }
 } catch {
  return null
 }
}

function greetingFor(hour: number): string {
 if (hour < 12) return 'Good morning'
 if (hour < 17) return 'Good afternoon'
 return 'Good evening'
}

export function OwnerProfile({ store, onNavigate, notify }: { store: Store; onNavigate: (tab: string) => void; notify: (msg: string) => void }) {
 const [now, setNow] = useState(() => new Date())
 const [dailyQuote, setDailyQuote] = useState<DailyQuote>(() => readCachedQuote() || fallbackForToday())
 const [loadingQuote, setLoadingQuote] = useState(false)
 const [fallbackStep, setFallbackStep] = useState(0)
 const [copiedKey, setCopiedKey] = useState('')
 const [notes, setNotes] = useState<string>(() => {
  try { return localStorage.getItem(NOTES_KEY) || '' } catch { return '' }
 })
 const [noteSaved, setNoteSaved] = useState(false)

 // Live clock update every second
 useEffect(() => {
  const timer = setInterval(() => setNow(new Date()), 1000)
  return () => clearInterval(timer)
 }, [])

 // Auto-fetch quote once per day (if API key configured and today's quote isn't already from API)
 useEffect(() => {
  const cached = readCachedQuote()
  if (cached?.source === 'api') return
  const apiKey = import.meta.env.VITE_API_NINJAS_KEY as string | undefined
  if (!apiKey) return
  let live = true
  setLoadingQuote(true)
  fetchQuoteFromApi()
   .then(fresh => {
    if (!live || !fresh) return
    setDailyQuote(fresh)
    writeCachedQuote(fresh)
   })
   .finally(() => { if (live) setLoadingQuote(false) })
  return () => { live = false }
 }, [])

 const refreshQuote = useCallback(async () => {
  setLoadingQuote(true)
  try {
   const apiKey = import.meta.env.VITE_API_NINJAS_KEY as string | undefined
   if (apiKey) {
    const fresh = await fetchQuoteFromApi()
    if (fresh) {
     setDailyQuote(fresh)
     writeCachedQuote(fresh)
     notify('Quote updated')
     return
    }
   }
   const nextStep = fallbackStep + 1
   setFallbackStep(nextStep)
   const next = fallbackForToday(nextStep)
   setDailyQuote(next)
   writeCachedQuote(next)
   notify('Quote refreshed')
  } finally {
   setLoadingQuote(false)
  }
 }, [fallbackStep, notify])

 function saveNotes(value: string) {
  setNotes(value)
  try { localStorage.setItem(NOTES_KEY, value) } catch {}
  setNoteSaved(true)
 }

 useEffect(() => {
  if (!noteSaved) return
  const t = setTimeout(() => setNoteSaved(false), 1600)
  return () => clearTimeout(t)
 }, [noteSaved, notes])

 async function copyText(key: string, value: string, label: string) {
  try {
   await navigator.clipboard.writeText(value)
   setCopiedKey(key)
   notify(`${label} copied`)
   setTimeout(() => setCopiedKey(k => (k === key ? '' : k)), 1800)
  } catch {
   notify(`Could not copy ${label.toLowerCase()}`)
  }
 }

 const dayName = now.toLocaleDateString('en-IN', { weekday: 'long' })
 const dayNum = String(now.getDate()).padStart(2, '0')
 const monthName = now.toLocaleDateString('en-IN', { month: 'long' })
 const yearNum = now.getFullYear()
 const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }).toUpperCase()

 const totalStock = store.products.reduce((n, p) => n + p.stock, 0)
 const stockValue = store.products.reduce((n, p) => n + p.stock * p.price, 0)
 const newEnquiries = store.enquiries.filter(e => e.status === 'New').length
 const siteUrl = typeof window !== 'undefined' ? window.location.origin : 'https://yashoraperfumes.netlify.app'
 const siteLabel = siteUrl.replace(/^https?:\/\//, '')

 return <div className="owner-page">
  {/* Hero Brand & Live Calendar Card */}
  <section className="owner-hero">
   <div className="owner-brand-block">
    <div className="owner-logo-ring">
     <img src="/yashora-logo.png" alt="Yashora Perfumes logo" />
    </div>
    <div className="owner-brand-copy">
     <div className="eyebrow"><span className="short-line" /> FOUNDER &amp; PROPRIETOR</div>
     <h2>Yashora Perfumes</h2>
     <p className="owner-tagline">Luxury in Every Spray</p>
     <span className="owner-pill"><Sparkles size={13} /> Owned by Yashiga S · Theni</span>
    </div>
   </div>

   <div className="owner-calendar-card" aria-label="Today's date">
    <div className="calendar-greeting">{greetingFor(now.getHours())}, Yashiga</div>
    <div className="calendar-main">
     <span className="calendar-day-num">{dayNum}</span>
     <div className="calendar-stack">
      <strong className="calendar-weekday">{dayName}</strong>
      <span className="calendar-month-year">{monthName} {yearNum}</span>
     </div>
    </div>
    <div className="calendar-meta">
     <span><CalendarDays size={13} /> Day {dayOfYear(now)} of {yearNum}</span>
     <span className="calendar-time">{timeStr}</span>
    </div>
   </div>
  </section>

  {/* Owner Details + Daily Motivation */}
  <div className="owner-grid">
   <section className="panel owner-details-card">
    <div className="panel-head">
     <h3>Owner &amp; business details</h3>
    </div>
    <div className="owner-detail-list">
     <div className="owner-detail-row">
      <span className="detail-icon"><Building2 size={18} /></span>
      <div>
       <small>Business Name</small>
       <strong>Yashora Perfumes</strong>
      </div>
     </div>
     <div className="owner-detail-row">
      <span className="detail-icon"><UserRound size={18} /></span>
      <div>
       <small>Owner Name</small>
       <strong>Yashiga S</strong>
      </div>
     </div>
     <div className="owner-detail-row">
      <span className="detail-icon"><MapPin size={18} /></span>
      <div>
       <small>Address</small>
       <strong>Theni</strong>
       {store.settings.address && <span className="detail-sub">{store.settings.address}</span>}
      </div>
     </div>
     <div className="owner-detail-row">
      <span className="detail-icon"><Phone size={18} /></span>
      <div className="detail-grow">
       <small>Phone Number</small>
       <strong>+91 {OWNER_PHONE}</strong>
      </div>
      <div className="detail-mini-actions">
       <button type="button" className="mini-btn" onClick={() => void copyText('phone', OWNER_PHONE, 'Phone number')} aria-label="Copy phone number">
        {copiedKey === 'phone' ? <Check size={14} /> : <Copy size={14} />}
       </button>
       <a className="mini-btn" href={`tel:${OWNER_PHONE}`} aria-label="Call owner"><Phone size={14} /></a>
       <a className="mini-btn" href={`https://wa.me/${OWNER_WHATSAPP}`} target="_blank" rel="noreferrer" aria-label="Message on WhatsApp"><MessageCircle size={14} /></a>
      </div>
     </div>
     <div className="owner-detail-row">
      <span className="detail-icon"><Globe size={18} /></span>
      <div className="detail-grow">
       <small>Storefront Website</small>
       <strong className="detail-url">{siteLabel}</strong>
      </div>
      <div className="detail-mini-actions">
       <button type="button" className="mini-btn" onClick={() => void copyText('url', siteUrl, 'Website link')} aria-label="Copy website link">
        {copiedKey === 'url' ? <Check size={14} /> : <Copy size={14} />}
       </button>
       <Link className="mini-btn" to="/" aria-label="Open storefront"><ExternalLink size={14} /></Link>
      </div>
     </div>
     {store.settings.gst && <div className="owner-detail-row">
      <span className="detail-icon"><FileText size={18} /></span>
      <div>
       <small>GSTIN</small>
       <strong>{store.settings.gst}</strong>
      </div>
     </div>}
    </div>
   </section>

   <section className="panel owner-quote-card">
    <div className="quote-top">
     <div className="eyebrow"><Sparkles size={13} /> DAILY MOTIVATION</div>
     <button type="button" className="outline-button quote-refresh" disabled={loadingQuote} onClick={() => void refreshQuote()}>
      <RefreshCw size={14} className={loadingQuote ? 'spin' : ''} /> {loadingQuote ? 'Updating…' : 'New quote'}
     </button>
    </div>
    <div className="quote-body">
     <Quote size={34} className="quote-mark" aria-hidden="true" />
     <blockquote className="quote-text">“{dailyQuote.quote}”</blockquote>
     <div className="quote-author">— {dailyQuote.author}</div>
    </div>
    <div className="quote-footer">
     <span className="quote-chip">{dailyQuote.category}</span>
     <span className="quote-source">
      {dailyQuote.source === 'api' ? 'Updated via API Ninjas' : 'Daily Success & Wisdom'} · {dayNum} {monthName.slice(0, 3)} {yearNum}
     </span>
    </div>
   </section>
  </div>

  {/* Live Business Snapshot */}
  <section className="owner-stats">
   {[
    { label: 'Products', value: String(store.products.length), icon: Package },
    { label: 'Bottles in Stock', value: String(totalStock), icon: Boxes },
    { label: 'Inventory Value', value: money(stockValue), icon: Sparkles },
    { label: 'New Enquiries', value: String(newEnquiries), icon: Inbox },
    { label: 'Saved Bills', value: String(store.bills.length), icon: FileText }
   ].map(({ label, value, icon: Icon }) => (
    <div className="stat owner-stat" key={label}>
     <Icon size={19} />
     <strong>{value}</strong>
     <span>{label}</span>
    </div>
   ))}
  </section>

  {/* Notes + Quick Shortcuts */}
  <div className="owner-grid">
   <section className="panel owner-notes-card">
    <div className="panel-head">
     <h3><StickyNote size={20} className="inline-heading-icon" /> Founder's notes</h3>
     <span className="note-status">{noteSaved ? 'Saved' : 'Stored in browser'}</span>
    </div>
    <p className="muted">Keep daily reminders, restock targets, or customer follow-up notes here.</p>
    <textarea
     className="owner-notes-area"
     rows={5}
     value={notes}
     onChange={e => saveNotes(e.target.value)}
     placeholder={'Today’s focus:\n• Follow up on pending enquiries\n• Restock low-stock attar bottles\n• Post new offer on WhatsApp status'}
    />
    {notes && <button type="button" className="outline-button clear-notes-btn" onClick={() => { if (confirm('Clear your notes?')) saveNotes('') }}>Clear notes</button>}
   </section>

   <section className="panel owner-shortcuts-card">
    <h3>Quick workspace</h3>
    <p className="muted">Jump straight to the tools you use every day.</p>
    <div className="shortcut-grid">
     <button type="button" className="shortcut-tile" onClick={() => onNavigate('Enquiries')}>
      <Inbox size={18} />
      <span><strong>Enquiries</strong><small>{newEnquiries} new pending</small></span>
     </button>
     <button type="button" className="shortcut-tile" onClick={() => onNavigate('Products')}>
      <Package size={18} />
      <span><strong>Products</strong><small>{store.products.length} in catalogue</small></span>
     </button>
     <button type="button" className="shortcut-tile" onClick={() => onNavigate('Inventory')}>
      <Boxes size={18} />
      <span><strong>Inventory</strong><small>{totalStock} bottles total</small></span>
     </button>
     <button type="button" className="shortcut-tile" onClick={() => onNavigate('Billing')}>
      <FileText size={18} />
      <span><strong>Billing</strong><small>Print A6 invoices</small></span>
     </button>
     <button type="button" className="shortcut-tile" onClick={() => onNavigate('Homepage')}>
      <Megaphone size={18} />
      <span><strong>Homepage</strong><small>Announcement bar</small></span>
     </button>
     <Link to="/" className="shortcut-tile">
      <ExternalLink size={18} />
      <span><strong>Live Website</strong><small>Open storefront</small></span>
     </Link>
    </div>
   </section>
  </div>
 </div>
}
