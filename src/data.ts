import { createClient } from '@supabase/supabase-js'

export type Product = {
 id: string; name: string; family: string; concentration: string; size: number; price: number;
 stock: number; description: string; top: string; middle: string; base: string;
 image: string; tone: string; featured: boolean; bestseller: boolean; status: 'Available' | 'Coming soon' | 'Sold out'
}
export type Offer = { enabled: boolean; title: string; text: string; image: string; preset: string; action: string; productId: string }
export type Settings = { announcement: string; showAnnouncement: boolean; announcementMotion?: boolean; offer: Offer; business: string; address: string; gst: string }
export type Activity = { id: string; productId: string; kind: 'view' | 'click'; at: string }
export type BillLine = { productId: string; name: string; qty: number; price: number }
export type Bill = { id: string; date: string; customer: string; phone: string; payment: 'COD' | 'Online'; delivery: number; filename: string; lines: BillLine[] }
export type Store = { products: Product[]; settings: Settings; activity: Activity[]; bills: Bill[] }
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
 settings: { announcement: 'Welcome to Yashora Perfumes · Luxury in Every Spray', showAnnouncement: true,
 offer: { enabled: false, title: 'A special offer awaits', text: 'Explore our latest fragrance offers.', image: '', preset: 'Gold Classic', action: 'Explore collection', productId: '' },
 business: 'Yashora Perfumes', address: '', gst: '' },
 activity: [], bills: []
}
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export const supabase = url && key ? createClient(url, key) : null
const storageKey = 'yashora-catalogue-v1'
export function localRead(): Store {
 try { const s = localStorage.getItem(storageKey); return s ? JSON.parse(s) : structuredClone(initial) } catch { return structuredClone(initial) }
}
export function localWrite(s: Store) { localStorage.setItem(storageKey, JSON.stringify(s)) }
export async function loadStore(): Promise<Store> {
 if (!supabase) return localRead()
 const [p,s,a,b] = await Promise.all([
  supabase.from('products').select('data'), supabase.from('site_settings').select('data').eq('id','main').maybeSingle(),
  supabase.from('product_activity').select('data').order('created_at',{ascending:false}).limit(5000),
  supabase.from('bills').select('data').order('created_at',{ascending:false}).limit(500)
 ])
 const error = p.error || s.error || a.error || b.error
 if (error) throw new Error(error.message)
 return { products: (p.data || []).map(r=>r.data as Product), settings: (s.data?.data as Settings) || initial.settings,
 activity: (a.data || []).map(r=>r.data as Activity), bills: (b.data || []).map(r=>r.data as Bill) }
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
export async function uploadImage(file: File): Promise<string> {
 if (!file.type.startsWith('image/')) throw new Error('Choose an image file.')
 if (!supabase) return await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result));r.onerror=reject;r.readAsDataURL(file)})
 const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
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


