import type { Enquiry } from './data'

export type AlertPermission = NotificationPermission | 'unsupported'

const SOUND_KEY = 'yashora-alert-sound-v1'
const SOURCE_KEY = 'yashora-enquiry-source-v1'

export function getAlertSoundEnabled(): boolean {
 try { return localStorage.getItem(SOUND_KEY) !== '0' } catch { return true }
}

export function setAlertSoundEnabled(enabled: boolean) {
 try { localStorage.setItem(SOUND_KEY, enabled ? '1' : '0') } catch {}
}

export function getNotificationPermission(): AlertPermission {
 if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported'
 return Notification.permission
}

export async function requestNotificationPermission(): Promise<AlertPermission> {
 if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported'
 if (Notification.permission === 'granted') return 'granted'
 try {
  return await Notification.requestPermission()
 } catch {
  return Notification.permission
 }
}

let audioCtx: AudioContext | null = null
function getAudioContext(): AudioContext | null {
 if (typeof window === 'undefined') return null
 const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
 if (!Ctx) return null
 if (!audioCtx) audioCtx = new Ctx()
 if (audioCtx.state === 'suspended') void audioCtx.resume().catch(() => {})
 return audioCtx
}

export function playAlertChime() {
 const ctx = getAudioContext()
 if (!ctx) return
 try {
  const now = ctx.currentTime
  const notes = [
   { freq: 783.99, start: 0, dur: 0.36, vol: 0.14 },    // G5
   { freq: 1174.66, start: 0.13, dur: 0.55, vol: 0.16 } // D6
  ]
  for (const n of notes) {
   const osc = ctx.createOscillator()
   const gain = ctx.createGain()
   osc.type = 'sine'
   osc.frequency.setValueAtTime(n.freq, now + n.start)
   gain.gain.setValueAtTime(0.0001, now + n.start)
   gain.gain.exponentialRampToValueAtTime(n.vol, now + n.start + 0.025)
   gain.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.dur)
   osc.connect(gain)
   gain.connect(ctx.destination)
   osc.start(now + n.start)
   osc.stop(now + n.start + n.dur + 0.04)
  }
 } catch {
  // Ignore audio errors if browser blocks autoplay before user gesture
 }
}

export function showEnquiryNotification(enq: Enquiry, onOpen?: () => void) {
 if (getNotificationPermission() !== 'granted') return
 try {
  const snippet = enq.message ? ` — "${enq.message.slice(0, 70)}"` : ''
  const n = new Notification(`New Enquiry: ${enq.productName}`, {
   body: `${enq.customerName} (${enq.phone})${snippet}`,
   icon: '/yashora-logo.png',
   badge: '/yashora-logo.png',
   tag: enq.id
  })
  n.onclick = () => {
   try { window.focus() } catch {}
   n.close()
   onOpen?.()
  }
 } catch {
  // Ignore notification constructor failures on restricted contexts
 }
}

export function captureTrafficSource() {
 if (typeof window === 'undefined') return
 try {
  if (sessionStorage.getItem(SOURCE_KEY)) return
  const params = new URLSearchParams(window.location.search)
  const utm = (params.get('utm_source') || '').trim()
  let label = ''
  if (utm) {
   label = utm.charAt(0).toUpperCase() + utm.slice(1).toLowerCase()
  } else if (document.referrer) {
   const refUrl = new URL(document.referrer)
   if (refUrl.origin !== window.location.origin) {
    const host = refUrl.hostname.toLowerCase()
    if (host.includes('instagram')) label = 'Instagram'
    else if (host.includes('facebook') || host.includes('fb.')) label = 'Facebook'
    else if (host.includes('whatsapp') || host.includes('wa.me')) label = 'WhatsApp'
    else if (host.includes('google.')) label = 'Google Search'
    else if (host.includes('youtube') || host.includes('youtu.be')) label = 'YouTube'
    else label = host.replace(/^www\./, '')
   }
  }
  sessionStorage.setItem(SOURCE_KEY, label || 'Direct website')
 } catch {}
}

export function getTrafficSource(): string {
 try { return sessionStorage.getItem(SOURCE_KEY) || 'Direct website' } catch { return 'Direct website' }
}
