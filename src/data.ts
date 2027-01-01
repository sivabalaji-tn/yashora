import { createClient } from '@supabase/supabase-js'

export type BottleStyle = 'spray' | 'attar'
export type BottleColor = { id: string; label: string; light: string; mid: string; dark: string }
export const BOTTLE_COLORS: BottleColor[] = [
 { id: 'amber', label: 'Royal Amber', light: '#ffe6a0', mid: '#b66a17', dark: '#4b2209' },
 { id: 'gold', label: 'Honey Gold', light: '#fff0b5', mid: '#c6913e', dark: '#573615' },
 { id: 'rose', label: 'Velvet Rose', light: '#ffd0c7', mid: '#b65e62', dark: '#50282d' },
 { id: 'citrus', label: 'Citrus Mist', light: '#fff4a7', mid: '#b9a23d', dark: '#534918' },
 { id: 'ruby', label: 'Crimson Ruby', light: '#ffc2c8', mid: '#a82c3f', dark: '#47111a' },
 { id: 'emerald', label: 'Emerald Oud', light: '#b7f2d0', mid: '#237855', dark: '#0d3625' },
 { id: 'sapphire', label: 'Midnight Blue', light: '#b8dcff', mid: '#255c99', dark: '#0f2745' },
 { id: 'violet', label: 'Royal Violet', light: '#e5ccff', mid: '#6e4099', dark: '#301947' },
 { id: 'pearl', label: 'Crystal Clear', light: '#ffffff', mid: '#d8dde3', dark: '#8d96a1' },
 { id: 'sandal', label: 'Soft Sandal', light: '#fff4e3', mid: '#cfa982', dark: '#6d4f37' },
 { id: 'teal', label: 'Ocean Aqua', light: '#bdf5f0', mid: '#1e8587', dark: '#0b3c3f' },
 { id: 'noir', label: 'Smoked Noir', light: '#d6ccc0', mid: '#4b4137', dark: '#171310' }
]
export type Product = {
 id: string; name: string; family: string; concentration: string; size: number; price: number;
 stock: number; description: string; top: string; middle: string; base: string;
 image: string; tone: string; bottleStyle?: BottleStyle; featured: boolean; bestseller: boolean; status: 'Available' | 'Coming soon' | 'Sold out'
}
export type AnnouncementStyle = 'static' | 'scroll' | 'shimmer' | 'glow'
export type AnnouncementSpeed = 'slow' | 'normal' | 'fast'
export type Offer = { enabled: boolean; title: string; text: string; image: string; preset: string; action: string; productId: string }
export type Settings = { announcement: string; showAnnouncement: boolean; announcementMotion?: boolean; announcementStyle?: AnnouncementStyle; announcementSpeed?: AnnouncementSpeed; offer: Offer; business: string; address: string; gst: string }
export type Activity = { id: string; productId: string; kind: 'view' | 'click'; at: string }
export type EnquiryStatus = 'New' | 'Contacted' | 'Closed'
export type Enquiry = { id: string; productId: string; productName: string; customerName: string; phone: string; message: string; status: EnquiryStatus; at: string; source?: string }
export type BillLine = { productId: string; name: string; qty: number; price: number }
export type Bill = { id: string; date: string; customer: string; phone: string; payment: 'COD' | 'Online'; delivery: number; filename: string; lines: BillLine[] }
export type Store = { products: Product[]; settings: Settings; activity: Activity[]; bills: Bill[]; enquiries: Enquiry[] }
export const phone = '918015238009'
const seed = (id: string, name: string, family: string, tone: string, price: number, top: string, middle: string, base: string, featured: boolean): Product => ({
 id, name, family, tone, price, size: 50, stock: 20, concentration: 'Eau de Parfum', top, middle, base, featured, bestseller: featured,
 status: 'Available', image: '', description: 'An expressive ' + family.toLowerCase() + ' fragrance with a beautifully layered finish.'
})
export const initial: Store = {
 products: [
  seed('YP-001','Royal Oud','Oud','amber',1499,'Bergamot, Saffron','Rose, Oud','Sandalwood, Amber',true),
  seed('YP-002','Velvet Rose','Floral','rose',1299,'Pink Pepper, Pear','Rose, Jasmine','White Musk, Vanilla',true),
  seed('YP-003','Golden Santal','Woody','gold',1599,'Cardamom, Citrus','Sandalwood, Iris','Cedar, Tonka',true),
  seed('YP-004','Citrus Veil','Citrus','citrus',1199,'Lemon, Mandarin','Neroli, Tea','Musk, Cedar',false)
 ],
 settings: { announcement: 'Welcome to Yashora Perfumes · Luxury in Every Spray', showAnnouncement: true, announcementMotion: false, announcementStyle: 'static', announcementSpeed: 'normal',
 offer: { enabled: false, title: 'A special offer awaits', text: 'Explore our latest fragrance offers.', image: '', preset: 'Gold Classic', action: 'Explore collection', productId: '' },
 business: 'Yashora Perfumes', address: '', gst: '' },
 activity: [], bills: [], enquiries: []
}
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export const supabase = url && key ? createClient(url, key) : null
export const LOCAL_ADMIN_SESSION_KEY = 'yashora-local-admin-v1'
const LOCAL_ADMIN_EMAIL = 'business@yashora.com'
const LOCAL_ADMIN_SALT = 'yashora-admin-v1:'
const LOCAL_ADMIN_PASS_HASH = 'ee804a3849f2bd75913ef32ce1ba72a14066fd386c0672d0d5087058e49d8c4a'
export async function verifyLocalAdmin(email: string, password: string): Promise<boolean> {
 if (email.trim().toLowerCase() !== LOCAL_ADMIN_EMAIL) return false
 if (!globalThis.crypto?.subtle) throw new Error('Browser security API unavailable. Open this app on http://localhost or HTTPS to sign in.')
 const bytes = new TextEncoder().encode(LOCAL_ADMIN_SALT + password)
 const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes)
 const hex = Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('')
 return hex === LOCAL_ADMIN_PASS_HASH
}
export function productStatus(p: Product): Product['status'] {
 return p.stock > 0 ? p.status : p.status === 'Coming soon' ? 'Coming soon' : 'Sold out'
}
export function getAnnouncementStyle(s: Settings): AnnouncementStyle {
 if (s.announcementStyle) return s.announcementStyle
 return s.announcementMotion ? 'scroll' : 'static'
}
function mergeSettings(raw?: Partial<Settings> | null): Settings {
 const merged: Settings = { ...initial.settings, ...(raw || {}), offer: { ...initial.settings.offer, ...(raw?.offer || {}) } }
 merged.announcementStyle = raw?.announcementStyle || (raw?.announcementMotion ? 'scroll' : 'static')
 merged.announcementSpeed = raw?.announcementSpeed || 'normal'
 return merged
}
const storageKey = 'yashora-catalogue-v1'
export function localRead(): Store {
 try {
  const raw = localStorage.getItem(storageKey)
  if (!raw) return structuredClone(initial)
  const parsed = JSON.parse(raw) as Partial<Store>
  return {
   products: Array.isArray(parsed.products) ? parsed.products : structuredClone(initial.products),
   settings: mergeSettings(parsed.settings),
   activity: Array.isArray(parsed.activity) ? parsed.activity : [],
   bills: Array.isArray(parsed.bills) ? parsed.bills : [],
   enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : []
  }
 } catch { return structuredClone(initial) }
}
export function localWrite(s: Store): string | null {
 try {
  localStorage.setItem(storageKey, JSON.stringify(s))
  return null
 } catch {
  return 'Browser storage is full. Use smaller images or connect Supabase for cloud storage.'
 }
}
export async function loadStore(): Promise<Store> {
 if (!supabase) return localRead()
 const { data: sessionData } = await supabase.auth.getSession()
 const hasSession = !!sessionData.session
 const [p, s] = await Promise.all([
  supabase.from('products').select('data').order('id', { ascending: true }),
  supabase.from('site_settings').select('data').eq('id', 'main').maybeSingle()
 ])
 const publicError = p.error || s.error
 if (publicError) throw new Error(publicError.message)
 let activity: Activity[] = []
 let bills: Bill[] = []
 let enquiries: Enquiry[] = []
 if (hasSession) {
  const [a, b, enq] = await Promise.all([
   supabase.from('product_activity').select('data').order('created_at', { ascending: false }).limit(5000),
   supabase.from('bills').select('data').order('created_at', { ascending: false }).limit(500),
   supabase.from('enquiries').select('data').order('created_at', { ascending: false }).limit(1000)
  ])
  if (!a.error) activity = (a.data || []).map(r => r.data as Activity)
  if (!b.error) bills = (b.data || []).map(r => r.data as Bill)
  if (!enq.error) enquiries = (enq.data || []).map(r => r.data as Enquiry)
 }
 return {
  products: (p.data || []).map(r => r.data as Product),
  settings: mergeSettings(s.data?.data as Partial<Settings> | undefined),
  activity,
  bills,
  enquiries
 }
}
export async function saveProduct(p: Product) {
 if (!supabase) return
 const { error } = await supabase.from('products').upsert({id:p.id,data:p})
 if (error) throw new Error(error.message)
}
export async function removeProduct(id: string) {
 if (!supabase) return
 const {error} = await supabase.from('products').delete().eq('id',id)
 if(error) throw new Error(error.message)
}
export async function saveSettings(s: Settings) {
 if (!supabase) return
 const {error} = await supabase.from('site_settings').upsert({id:'main',data:s})
 if(error) throw new Error(error.message)
}
export async function saveActivity(a: Activity) {
 if (!supabase) return
 const {error} = await supabase.from('product_activity').insert({id:a.id,data:a})
 if(error) throw new Error(error.message)
}
export async function saveBill(b: Bill) {
 if (!supabase) return
 const {error} = await supabase.from('bills').upsert({id:b.id,data:b})
 if(error) throw new Error(error.message)
}
export async function removeBill(id: string) {
 if (!supabase) return
 const {error} = await supabase.from('bills').delete().eq('id',id)
 if(error) throw new Error(error.message)
}
export async function saveEnquiry(e: Enquiry) {
 if (!supabase) return
 const {error} = await supabase.from('enquiries').insert({id:e.id,data:e})
 if(error) throw new Error(error.message)
}
export async function updateEnquiry(e: Enquiry) {
 if (!supabase) return
 const {error} = await supabase.from('enquiries').update({data:e}).eq('id',e.id)
 if(error) throw new Error(error.message)
}
export async function removeEnquiry(id: string) {
 if (!supabase) return
 const {error} = await supabase.from('enquiries').delete().eq('id',id)
 if(error) throw new Error(error.message)
}
export function normalizePhone(raw: string): string {
 const digits = raw.replace(/\D/g, '')
 if (digits.length === 10) return '91' + digits
 return digits
}
export function telLink(raw: string): string {
 const digits = raw.replace(/[^\d+]/g, '')
 return 'tel:' + digits
}
export function customerWhatsApp(e: Enquiry): string {
 const target = normalizePhone(e.phone)
 const message = `Hello ${e.customerName}, thank you for enquiring about ${e.productName} (${e.productId}) at Yashora Perfumes! How can we help you today?`
 return 'https://wa.me/' + target + '?text=' + encodeURIComponent(message)
}
const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const MIME_EXT: Record<string, string> = { 'image/jpeg':'jpg', 'image/png':'png', 'image/webp':'webp', 'image/gif':'gif', 'image/avif':'avif' }
export async function uploadImage(file: File): Promise<string> {
 if (!file.type.startsWith('image/')) throw new Error('Choose an image file.')
 if (file.size > MAX_IMAGE_BYTES) throw new Error('Choose an image smaller than 5 MB.')
 if (!supabase) return await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result));r.onerror=()=>reject(new Error('Could not read the selected image.'));r.readAsDataURL(file)})
 const rawExt = file.name.includes('.') ? file.name.split('.').pop()?.toLowerCase() : ''
 const ext = (rawExt && /^[a-z0-9]{1,5}$/.test(rawExt) ? rawExt : '') || MIME_EXT[file.type] || 'jpg'
 const path = crypto.randomUUID() + '.' + ext
 const {error} = await supabase.storage.from('catalogue-images').upload(path,file)
 if(error) throw new Error(error.message)
 return supabase.storage.from('catalogue-images').getPublicUrl(path).data.publicUrl
}
export const money = (n: number) => '₹' + Number(n || 0).toLocaleString('en-IN',{maximumFractionDigits:2})
export function whatsapp(p?: Product) {
 const message = p ? 'Hello Yashora Perfumes! I would like to enquire about this perfume.\nProduct ID: ' + p.id + '\nProduct Name: ' + p.name + '\nSize: ' + p.size + ' ml\nPrice: ' + money(p.price) + '\nPlease share the ordering details.' : 'Hello Yashora Perfumes! I would like to enquire about your fragrances.'
 return 'https://wa.me/' + phone + '?text=' + encodeURIComponent(message)
}


