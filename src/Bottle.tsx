import { useId } from 'react'
import { BOTTLE_COLORS, type BottleStyle } from './data'

const colorMap = Object.fromEntries(BOTTLE_COLORS.map(c => [c.id, c]))

function splitName(raw: string, maxChars: number): string[] {
 const clean = (raw || 'Yashora').trim().toUpperCase()
 if (clean.length <= maxChars) return [clean]
 const words = clean.split(/\s+/)
 if (words.length === 1) return [clean.slice(0, maxChars), clean.slice(maxChars, maxChars * 2)].filter(Boolean)
 let line1 = ''
 let line2 = ''
 for (const w of words) {
  if (!line1 || (line1 + ' ' + w).length <= maxChars) {
   line1 = line1 ? line1 + ' ' + w : w
  } else {
   line2 = line2 ? line2 + ' ' + w : w
  }
 }
 return line2 ? [line1, line2] : [line1]
}

type BottleProps = {
 tone?: string
 name?: string
 bottleStyle?: BottleStyle
 concentration?: string
 className?: string
}

export function Bottle({ tone = 'amber', name = 'Royal Oud', bottleStyle = 'spray', concentration, className = '' }: BottleProps) {
 const id = useId().replace(/:/g, '')
 const palette = colorMap[tone] || colorMap.amber
 if (bottleStyle === 'attar') {
  return <AttarBottle id={id} light={palette.light} mid={palette.mid} dark={palette.dark} name={name} concentration={concentration || 'Attar Oil'} className={className} />
 }
 return <SprayBottle id={id} light={palette.light} mid={palette.mid} dark={palette.dark} name={name} concentration={concentration || 'Eau de Parfum'} className={className} />
}

function SprayBottle({ id, light, mid, dark, name, concentration, className }: { id: string; light: string; mid: string; dark: string; name: string; concentration: string; className: string }) {
 const ref = (n: string) => 'url(#' + id + n + ')'
 const lines = splitName(name, 16)
 const singleSize = name.length > 20 ? 8.5 : name.length > 15 ? 10.5 : 13
 const multiSize = lines.some(l => l.length > 15) ? 9 : 10.5
 return <svg className={className} viewBox="0 0 360 440" role="img" aria-label={name + ' glass spray perfume bottle illustration'}>
  <defs>
   <linearGradient id={id + 'glass'} x1="0" x2="1" y1="0" y2=".15"><stop stopColor="#fff1cb" stopOpacity=".85" /><stop offset=".035" stopColor="#4b3522" /><stop offset=".08" stopColor="#fff3d7" stopOpacity=".85" /><stop offset=".14" stopColor="#ad895a" /><stop offset=".22" stopColor="#f8e1af" stopOpacity=".3" /><stop offset=".8" stopColor="#fff3cd" stopOpacity=".18" /><stop offset=".91" stopColor="#fce4b5" /><stop offset=".96" stopColor="#6e5030" /><stop offset="1" stopColor="#ffe8b5" /></linearGradient>
   <linearGradient id={id + 'liquid'} x1="0" x2=".9" y1="0" y2="1"><stop stopColor={light} /><stop offset=".18" stopColor={mid} /><stop offset=".48" stopColor={dark} /><stop offset=".76" stopColor={mid} /><stop offset="1" stopColor={light} /></linearGradient>
   <linearGradient id={id + 'metal'}><stop stopColor="#39230e" /><stop offset=".09" stopColor="#b28745" /><stop offset=".19" stopColor="#fff2bc" /><stop offset=".28" stopColor="#a87931" /><stop offset=".46" stopColor="#f8d484" /><stop offset=".64" stopColor="#715020" /><stop offset=".8" stopColor="#ebbd66" /><stop offset=".94" stopColor="#79521e" /><stop offset="1" stopColor="#f8dc91" /></linearGradient>
   <linearGradient id={id + 'cap'}><stop stopColor="#070707" /><stop offset=".12" stopColor="#454039" /><stop offset=".24" stopColor="#181713" /><stop offset=".5" stopColor="#090909" /><stop offset=".8" stopColor="#25221c" /><stop offset="1" stopColor="#080808" /></linearGradient>
   <linearGradient id={id + 'shine'} x1="0" x2="1" y1="0" y2="1"><stop stopColor="#fff5d1" stopOpacity=".64" /><stop offset=".5" stopColor="#fff5d1" stopOpacity=".05" /><stop offset="1" stopColor="#fff5d1" stopOpacity="0" /></linearGradient>
   <filter id={id + 'blur'} x="-40%" y="-100%" width="180%" height="300%"><feGaussianBlur stdDeviation="8" /></filter>
  </defs>
  <ellipse cx="180" cy="421" rx="132" ry="12" fill="#000" opacity=".75" filter={ref('blur')} />
  <path d="M132 99 L132 119 Q130 126 113 130 L65 143 Q48 149 47 168 L42 390 Q42 407 58 413 Q179 426 302 413 Q318 410 318 393 L313 169 Q312 151 295 144 L246 130 Q228 125 228 118 L228 99Z" fill={ref('glass')} stroke="#e2c38b" strokeWidth="1.5" />
  <path d="M64 165 Q71 157 92 157 L270 157 Q294 159 296 172 L301 383 Q300 393 289 395 Q181 405 70 395 Q58 394 59 380Z" fill={ref('liquid')} stroke={light} strokeOpacity=".7" />
  <path d="M65 170 Q180 180 294 169 L295 180 Q180 190 64 178Z" fill={light} opacity=".38" />
  <path d="M51 171 L61 180 L57 385 L48 396Z M302 176 L311 169 L314 394 L303 385Z" fill="#fff0c7" opacity=".48" />
  <path d="M61 396 Q177 409 301 396 L309 408 Q177 419 52 407Z" fill={ref('glass')} />
  <path d="M74 155 Q85 147 125 138 Q144 132 145 121 L160 121 Q155 142 115 149 L87 160Z" fill={ref('shine')} />
  <path d="M71 181 L79 184 L73 365 Q71 383 67 386Z" fill="#fff5d5" opacity=".35" />
  <path d="M284 184 L291 181 L295 376 L290 385Z" fill="#fff0cb" opacity=".26" />
  <rect x="129" y="91" width="102" height="28" rx="5" fill={ref('metal')} stroke="#c69a50" />
  <path d="M122 31 Q180 22 238 31 L238 90 Q237 98 229 99 L130 99 Q122 97 122 90Z" fill={ref('cap')} stroke="#8d7751" strokeWidth="1" />
  <ellipse cx="180" cy="31" rx="58" ry="7" fill="#302b21" stroke="#9a814e" />
  {Array.from({ length: 28 }, (_, i) => <path key={i} d={'M' + (127 + i * 3.9) + ' 37 V91'} stroke={i % 3 === 0 ? '#b3a17a' : '#807457'} strokeOpacity={i % 3 === 0 ? '.35' : '.17'} strokeWidth="1" />)}
  <path d="M123 90 Q180 96 237 90 L236 96 Q180 103 124 96Z" fill={ref('metal')} />
  <rect x="95" y="215" width="170" height="120" rx="2" fill="#18130e" stroke="#d0a45f" strokeWidth="2" />
  <rect x="101" y="221" width="158" height="108" rx="1" fill="none" stroke="#b69050" strokeWidth=".7" />
  <path d="M171 237 L180 229 L189 237 L180 245Z M171 237 H189 M175 237 L180 245 L185 237" fill="none" stroke="#d7b36d" strokeWidth="1" />
  <text x="180" y="263" fill="#f7d993" textAnchor="middle" fontFamily="Georgia,serif" fontSize="15" letterSpacing="3">YASHORA</text>
  <path d="M132 273 H228" stroke="#a9844a" strokeWidth=".7" />
  {lines.length === 1
   ? <text x="180" y="295" fill="#f4dcaa" textAnchor="middle" fontFamily="Georgia,serif" fontSize={singleSize} letterSpacing="1.1">{lines[0]}</text>
   : <>
    <text x="180" y="290" fill="#f4dcaa" textAnchor="middle" fontFamily="Georgia,serif" fontSize={multiSize} letterSpacing="1">{lines[0]}</text>
    <text x="180" y="303" fill="#f4dcaa" textAnchor="middle" fontFamily="Georgia,serif" fontSize={multiSize} letterSpacing="1">{lines[1]}</text>
   </>}
  <text x="180" y="319" fill="#c4a36a" textAnchor="middle" fontFamily="Georgia,serif" fontSize="6.5" letterSpacing="2">{concentration.toUpperCase().slice(0, 20)}</text>
 </svg>
}

function AttarBottle({ id, light, mid, dark, name, concentration, className }: { id: string; light: string; mid: string; dark: string; name: string; concentration: string; className: string }) {
 const ref = (n: string) => 'url(#' + id + n + ')'
 const lines = splitName(name, 13)
 const singleSize = name.length > 14 ? 8 : name.length > 10 ? 9.5 : 11
 const multiSize = lines.some(l => l.length > 13) ? 7.5 : 8.5
 return <svg className={className} viewBox="0 0 360 440" role="img" aria-label={name + ' small fluted glass attar bottle illustration'}>
  <defs>
   {/* Mirror polished gold gradient matching ornate cap & collar */}
   <linearGradient id={id + 'goldBody'} x1="0" x2="1" y1="0" y2="0">
    <stop stopColor="#6c4308" />
    <stop offset=".10" stopColor="#c58c1b" />
    <stop offset=".20" stopColor="#ffe896" />
    <stop offset=".29" stopColor="#d99a1e" />
    <stop offset=".44" stopColor="#8c5709" />
    <stop offset=".58" stopColor="#f5c64f" />
    <stop offset=".68" stopColor="#fff3c1" />
    <stop offset=".79" stopColor="#d59417" />
    <stop offset=".91" stopColor="#7a4c08" />
    <stop offset="1" stopColor="#e5b037" />
   </linearGradient>
   {/* Richer gold collar vertical gradient */}
   <linearGradient id={id + 'collar'} x1="0" x2="1" y1="0" y2=".06">
    <stop stopColor="#5d3806" />
    <stop offset=".11" stopColor="#d3961d" />
    <stop offset=".21" stopColor="#fff0b0" />
    <stop offset=".31" stopColor="#b87d11" />
    <stop offset=".46" stopColor="#734507" />
    <stop offset=".59" stopColor="#ffd769" />
    <stop offset=".68" stopColor="#fff7cf" />
    <stop offset=".79" stopColor="#c98b16" />
    <stop offset=".90" stopColor="#6a4006" />
    <stop offset="1" stopColor="#dfaa30" />
   </linearGradient>
   <linearGradient id={id + 'capTop'} x1="0" x2="1" y1="0" y2="1">
    <stop stopColor="#ffe999" />
    <stop offset=".38" stopColor="#d6971c" />
    <stop offset=".7" stopColor="#8a5609" />
    <stop offset="1" stopColor="#f2c44d" />
   </linearGradient>
   {/* Ornate diamond-quilted lattice pattern for the gold cap */}
   <pattern id={id + 'diamond'} width="22" height="22" patternUnits="userSpaceOnUse">
    <path d="M11 0 L22 11 L11 22 L0 11 Z" fill="none" stroke="#5c3605" strokeWidth="2.3" opacity=".78" />
    <path d="M11 1.6 L20.4 11 L11 20.4 L1.6 11 Z" fill="none" stroke="#ffe99c" strokeWidth=".9" opacity=".88" />
    <path d="M11 4.2 L17.8 11 L11 17.8 L4.2 11 Z" fill="#fff0b8" fillOpacity=".14" stroke="#9e670d" strokeWidth=".65" opacity=".75" />
    <circle cx="11" cy="11" r="2.2" fill="#ffd966" stroke="#6c4206" strokeWidth=".6" />
    <circle cx="10.4" cy="10.3" r=".75" fill="#fffbe0" opacity=".9" />
   </pattern>
   <linearGradient id={id + 'capShade'} x1="0" x2="1" y1="0" y2="0">
    <stop stopColor="#000" stopOpacity=".38" />
    <stop offset=".19" stopColor="#fff7d1" stopOpacity=".24" />
    <stop offset=".42" stopColor="#000" stopOpacity=".22" />
    <stop offset=".66" stopColor="#fff8d6" stopOpacity=".28" />
    <stop offset=".87" stopColor="#000" stopOpacity=".3" />
    <stop offset="1" stopColor="#000" stopOpacity=".12" />
   </linearGradient>
   {/* Clear fluted glass gradient */}
   <linearGradient id={id + 'glass'} x1="0" x2="1" y1="0" y2=".04">
    <stop stopColor="#fff7e2" stopOpacity=".86" />
    <stop offset=".06" stopColor="#776b5a" stopOpacity=".65" />
    <stop offset=".14" stopColor="#fff9eb" stopOpacity=".72" />
    <stop offset=".24" stopColor="#b9ad99" stopOpacity=".34" />
    <stop offset=".50" stopColor="#ffffff" stopOpacity=".16" />
    <stop offset=".75" stopColor="#c4b9a6" stopOpacity=".32" />
    <stop offset=".86" stopColor="#fff8e6" stopOpacity=".74" />
    <stop offset=".94" stopColor="#6c6152" stopOpacity=".68" />
    <stop offset="1" stopColor="#fff5dc" stopOpacity=".88" />
   </linearGradient>
   {/* Thick crystal bottom refraction */}
   <linearGradient id={id + 'glassBase'} x1="0" x2="1" y1="0" y2=".1">
    <stop stopColor="#fff4d6" stopOpacity=".82" />
    <stop offset=".16" stopColor="#d7cec0" stopOpacity=".58" />
    <stop offset=".40" stopColor="#4f463c" stopOpacity=".55" />
    <stop offset=".62" stopColor="#f8f2e6" stopOpacity=".78" />
    <stop offset=".84" stopColor="#9c907f" stopOpacity=".58" />
    <stop offset="1" stopColor="#fff3d2" stopOpacity=".86" />
   </linearGradient>
   {/* Scented perfume oil inside */}
   <linearGradient id={id + 'oil'} x1="0" x2=".95" y1="0" y2="1">
    <stop stopColor={light} stopOpacity=".92" />
    <stop offset=".22" stopColor={mid} stopOpacity=".9" />
    <stop offset=".52" stopColor={dark} stopOpacity=".93" />
    <stop offset=".78" stopColor={mid} stopOpacity=".9" />
    <stop offset="1" stopColor={light} stopOpacity=".92" />
   </linearGradient>
   <clipPath id={id + 'capClip'}>
    <path d="M114 40 Q180 27 246 40 L246 113 Q180 123 114 113 Z" />
   </clipPath>
   <clipPath id={id + 'bodyClip'}>
    <path d="M122 150 L238 150 Q246 156 247 167 L247 398 Q247 413 227 416 Q180 422 133 416 Q113 413 113 398 L113 167 Q114 156 122 150 Z" />
   </clipPath>
   <filter id={id + 'blur'} x="-40%" y="-100%" width="180%" height="300%"><feGaussianBlur stdDeviation="8" /></filter>
  </defs>

  {/* Ground shadow */}
  <ellipse cx="180" cy="422" rx="76" ry="10" fill="#000" opacity=".78" filter={ref('blur')} />

  {/* Tall fluted glass outer silhouette */}
  <path d="M122 146 L238 146 Q246 153 247 166 L247 398 Q247 413 227 416 Q180 422 133 416 Q113 413 113 398 L113 166 Q114 153 122 146 Z" fill={ref('glass')} stroke="#efe1c6" strokeOpacity=".82" strokeWidth="1.3" />

  {/* Perfume oil fill & heavy crystal base clipped to body */}
  <g clipPath={ref('bodyClip')}>
   {/* Colored oil fill inside the vial */}
   <path d="M123 170 Q180 175 237 170 L237 371 Q180 378 123 371 Z" fill={ref('oil')} />
   {/* Glossy meniscus surface at top of oil */}
   <ellipse cx="180" cy="171" rx="57" ry="4.6" fill={light} opacity=".55" />
   <path d="M123 174 Q180 180 237 174" fill="none" stroke="#fff8e0" strokeOpacity=".55" strokeWidth="1.4" />

   {/* Heavy thick clear glass base at bottom */}
   <path d="M113 370 Q180 379 247 370 L247 422 L113 422 Z" fill={ref('glassBase')} />
   <ellipse cx="180" cy="374" rx="57" ry="5" fill="#fff9e8" opacity=".42" />
   <path d="M124 388 Q180 398 236 388" fill="none" stroke="#fff5da" strokeOpacity=".58" strokeWidth="2.2" />
   <path d="M128 403 Q180 413 232 403" fill="none" stroke="#2d241b" strokeOpacity=".45" strokeWidth="2" />
   <path d="M132 409 Q180 417 228 409" fill="none" stroke="#fff5dc" strokeOpacity=".55" strokeWidth="1.2" />

   {/* Vertical fluted glass facets (left, center, right) matching photo */}
   <rect x="115" y="152" width="11" height="266" fill="#fff8e6" opacity=".40" />
   <rect x="128" y="152" width="5" height="264" fill="#2e241b" opacity=".24" />
   <rect x="134" y="152" width="9" height="264" fill="#ffffff" opacity=".32" />
   <rect x="145" y="152" width="4" height="262" fill="#2e241b" opacity=".16" />
   <rect x="150" y="152" width="10" height="260" fill="#ffffff" opacity=".14" />

   <rect x="200" y="152" width="10" height="260" fill="#ffffff" opacity=".12" />
   <rect x="211" y="152" width="4" height="262" fill="#2e241b" opacity=".15" />
   <rect x="217" y="152" width="9" height="264" fill="#ffffff" opacity=".30" />
   <rect x="228" y="152" width="5" height="264" fill="#2e241b" opacity=".24" />
   <rect x="234" y="152" width="11" height="266" fill="#fff8e6" opacity=".38" />

   {/* Crisp shoulder bevel reflections */}
   <path d="M116 164 Q122 153 142 150 L218 150 Q238 153 244 164" fill="none" stroke="#fff7df" strokeOpacity=".6" strokeWidth="2" />
   <path d="M123 166 Q180 172 237 166" fill="none" stroke={light} strokeOpacity=".42" strokeWidth="1" />
  </g>

  {/* Thin subtle side glass bevel edges */}
  <path d="M125 154 L125 402 M138 154 L138 407 M222 154 L222 407 M235 154 L235 402" stroke="#fff5dc" strokeOpacity=".36" strokeWidth="1" />

  {/* Smooth polished gold neck collar */}
  <path d="M119 113 L241 113 L241 146 Q180 155 119 146 Z" fill={ref('collar')} stroke="#a56e11" strokeWidth="1" />
  <path d="M119 143 Q180 152 241 143" fill="none" stroke="#ffeaa1" strokeOpacity=".8" strokeWidth="1.2" />
  <path d="M119 116 Q180 124 241 116" fill="none" stroke="#5a3605" strokeOpacity=".75" strokeWidth="1.4" />
  {/* Collar crisp specular band */}
  <rect x="139" y="116" width="11" height="29" fill="#fff7d0" opacity=".42" />
  <rect x="206" y="116" width="8" height="29" fill="#fff7d0" opacity=".34" />

  {/* Ornate diamond-quilted gold cap */}
  <path d="M114 40 Q180 27 246 40 L246 113 Q180 123 114 113 Z" fill={ref('goldBody')} stroke="#9c6710" strokeWidth="1.2" />
  <g clipPath={ref('capClip')}>
   <rect x="114" y="28" width="132" height="96" fill={ref('diamond')} />
   <rect x="114" y="28" width="132" height="96" fill={ref('capShade')} />
  </g>
  {/* Cap top dome */}
  <ellipse cx="180" cy="40" rx="66" ry="10" fill={ref('capTop')} stroke="#8f5b0b" strokeWidth="1" />
  <ellipse cx="180" cy="39" rx="54" ry="6.2" fill="none" stroke="#fff4c4" strokeOpacity=".65" strokeWidth="1.1" />
  {/* Cap bottom rim bezel */}
  <path d="M114 109 Q180 119 246 109 L246 114 Q180 124 114 114 Z" fill={ref('goldBody')} stroke="#6c4206" strokeWidth=".8" />

  {/* Sleek vertical Yashora label wrapped on front of bottle */}
  <rect x="126" y="218" width="108" height="114" rx="2" fill="#14100c" fillOpacity=".96" stroke="#d9ae5e" strokeWidth="1.6" />
  <rect x="131" y="223" width="98" height="104" rx="1" fill="none" stroke="#b68d46" strokeWidth=".7" />
  <path d="M173 238 L180 231 L187 238 L180 245 Z M173 238 H187 M176 238 L180 245 L184 238" fill="none" stroke="#e2bd70" strokeWidth=".9" />
  <text x="180" y="261" fill="#f7da95" textAnchor="middle" fontFamily="Georgia,serif" fontSize="11.5" letterSpacing="2.4">YASHORA</text>
  <path d="M144 269 H216" stroke="#ab8545" strokeWidth=".7" />
  {lines.length === 1
   ? <text x="180" y="290" fill="#f5deb0" textAnchor="middle" fontFamily="Georgia,serif" fontSize={singleSize} letterSpacing=".9">{lines[0]}</text>
   : <>
    <text x="180" y="285" fill="#f5deb0" textAnchor="middle" fontFamily="Georgia,serif" fontSize={multiSize} letterSpacing=".8">{lines[0]}</text>
    <text x="180" y="297" fill="#f5deb0" textAnchor="middle" fontFamily="Georgia,serif" fontSize={multiSize} letterSpacing=".8">{lines[1]}</text>
   </>}
  <text x="180" y="314" fill="#c9a567" textAnchor="middle" fontFamily="Georgia,serif" fontSize="5.8" letterSpacing="1.6">{concentration.toUpperCase().slice(0, 18)}</text>
 </svg>
}

export function HeroScene({ name = 'Royal Oud', tone = 'amber', bottleStyle = 'spray', concentration }: { name?: string; tone?: string; bottleStyle?: BottleStyle; concentration?: string }) {
 const id = useId().replace(/:/g, '')
 const ref = (n: string) => 'url(#' + id + n + ')'
 return <svg className="hero-scene" viewBox="0 0 680 510" role="img" aria-label={name + ' perfume on a gold-lit pedestal'}>
  <defs>
   <radialGradient id={id + 'halo'}><stop stopColor="#a86b24" stopOpacity=".64" /><stop offset=".42" stopColor="#75471d" stopOpacity=".35" /><stop offset="1" stopColor="#1b110b" stopOpacity="0" /></radialGradient>
   <linearGradient id={id + 'plinth'}><stop stopColor="#110e0a" /><stop offset=".22" stopColor="#47321b" /><stop offset=".5" stopColor="#6a4c27" /><stop offset=".8" stopColor="#2b1d0f" /><stop offset="1" stopColor="#0b0907" /></linearGradient>
   <linearGradient id={id + 'topstone'} x1="0" x2="1" y1="0" y2="1"><stop stopColor="#8f6938" /><stop offset=".5" stopColor="#332619" /><stop offset="1" stopColor="#110d09" /></linearGradient>
  </defs>
  <ellipse cx="353" cy="238" rx="325" ry="255" fill={ref('halo')} />
  <g fill="none" stroke="#b18a4d">
   <path d="M108 395 V228 A226 226 0 0 1 560 228 V395" opacity=".35" />
   <path d="M124 395 V230 A210 210 0 0 1 544 230 V395" opacity=".22" />
   <path d="M140 395 V231 A194 194 0 0 1 528 231 V395" opacity=".18" />
   <path d="M80 407 H586" opacity=".2" />
  </g>
  <g opacity=".6" fill="#e5b45e">
   {Array.from({ length: 34 }, (_, i) => <circle key={i} cx={105 + (i * 73) % 490} cy={38 + (i * 47) % 340} r={i % 5 === 0 ? 1.7 : .8} />)}
  </g>
  <path d="M122 395 Q335 366 559 395 L559 437 Q339 478 122 438Z" fill={ref('plinth')} stroke="#75552b" strokeWidth="1" />
  <ellipse cx="340" cy="395" rx="218" ry="28" fill={ref('topstone')} stroke="#aa8147" strokeWidth="1.4" />
  <path d="M124 430 Q340 471 557 430" stroke="#b38a49" opacity=".55" fill="none" />
  <svg x="175" y="5" width="330" height="402" viewBox="0 0 360 440">
   <Bottle name={name} tone={tone} bottleStyle={bottleStyle} concentration={concentration} />
  </svg>
 </svg>
}
