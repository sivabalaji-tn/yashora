import { Sparkles } from 'lucide-react'
import { getAnnouncementStyle, type Settings } from './data'

export function AnnouncementBar({ settings, preview = false }: { settings: Settings; preview?: boolean }) {
 const style = getAnnouncementStyle(settings)
 const speed = settings.announcementSpeed || 'normal'
 const text = (settings.announcement || '').trim() || 'Welcome to Yashora Perfumes · Luxury in Every Spray'
 if (!settings.showAnnouncement && !preview) return null
 const cls = `announcement announcement-${style} speed-${speed}${preview ? ' preview-announcement' : ''}${!settings.showAnnouncement ? ' is-hidden' : ''}`
 if (style === 'scroll') {
  const items = Array.from({ length: 4 }, (_, i) => (
   <span className="marquee-item" key={i}>
    <Sparkles size={12} className="marquee-sparkle" />
    <span>{text}</span>
   </span>
  ))
  return (
   <div className={cls} role={preview ? undefined : 'region'} aria-label="Announcement">
    <div className="marquee-viewport">
     <div className="marquee-track">
      <div className="marquee-group">{items}</div>
      <div className="marquee-group" aria-hidden="true">{items}</div>
     </div>
    </div>
   </div>
  )
 }
 return (
  <div className={cls} role={preview ? undefined : 'region'} aria-label="Announcement">
   <Sparkles size={13} className="announce-icon" />
   <span className="announce-text">{text}</span>
   <Sparkles size={13} className="announce-icon" />
  </div>
 )
}
