import { useId } from 'react'

const colors: Record<string, [string,string,string]> = {
 amber:['#ffe6a0','#b66a17','#4b2209'], rose:['#ffd0c7','#b65e62','#50282d'],
 gold:['#fff0b5','#c6913e','#573615'], citrus:['#fff4a7','#b9a23d','#534918']
}
export function Bottle({tone='amber',name='Royal Oud',className=''}:{tone?:string;name?:string;className?:string}) {
 const id = useId().replace(/:/g,'')
 const ref = (n:string)=>'url(#'+id+n+')'
 const [light,mid,dark] = colors[tone] || colors.amber
 return <svg className={className} viewBox="0 0 360 440" role="img" aria-label={name+' glass perfume bottle illustration'}>
 <defs>
  <linearGradient id={id+'glass'} x1="0" x2="1" y1="0" y2=".15"><stop stopColor="#fff1cb" stopOpacity=".85"/><stop offset=".035" stopColor="#4b3522"/><stop offset=".08" stopColor="#fff3d7" stopOpacity=".85"/><stop offset=".14" stopColor="#ad895a"/><stop offset=".22" stopColor="#f8e1af" stopOpacity=".3"/><stop offset=".8" stopColor="#fff3cd" stopOpacity=".18"/><stop offset=".91" stopColor="#fce4b5"/><stop offset=".96" stopColor="#6e5030"/><stop offset="1" stopColor="#ffe8b5"/></linearGradient>
  <linearGradient id={id+'liquid'} x1="0" x2=".9" y1="0" y2="1"><stop stopColor={light}/><stop offset=".18" stopColor={mid}/><stop offset=".48" stopColor={dark}/><stop offset=".76" stopColor={mid}/><stop offset="1" stopColor={light}/></linearGradient>
  <linearGradient id={id+'metal'}><stop stopColor="#39230e"/><stop offset=".09" stopColor="#b28745"/><stop offset=".19" stopColor="#fff2bc"/><stop offset=".28" stopColor="#a87931"/><stop offset=".46" stopColor="#f8d484"/><stop offset=".64" stopColor="#715020"/><stop offset=".8" stopColor="#ebbd66"/><stop offset=".94" stopColor="#79521e"/><stop offset="1" stopColor="#f8dc91"/></linearGradient>
  <linearGradient id={id+'cap'}><stop stopColor="#070707"/><stop offset=".12" stopColor="#454039"/><stop offset=".24" stopColor="#181713"/><stop offset=".5" stopColor="#090909"/><stop offset=".8" stopColor="#25221c"/><stop offset="1" stopColor="#080808"/></linearGradient>
  <linearGradient id={id+'shine'} x1="0" x2="1" y1="0" y2="1"><stop stopColor="#fff5d1" stopOpacity=".64"/><stop offset=".5" stopColor="#fff5d1" stopOpacity=".05"/><stop offset="1" stopColor="#fff5d1" stopOpacity="0"/></linearGradient>
  <filter id={id+'blur'} x="-40%" y="-100%" width="180%" height="300%"><feGaussianBlur stdDeviation="8"/></filter>
 </defs>
 <ellipse cx="180" cy="421" rx="132" ry="12" fill="#000" opacity=".75" filter={ref('blur')}/>
 <path d="M132 99 L132 119 Q130 126 113 130 L65 143 Q48 149 47 168 L42 390 Q42 407 58 413 Q179 426 302 413 Q318 410 318 393 L313 169 Q312 151 295 144 L246 130 Q228 125 228 118 L228 99Z" fill={ref('glass')} stroke="#e2c38b" strokeWidth="1.5"/>
 <path d="M64 165 Q71 157 92 157 L270 157 Q294 159 296 172 L301 383 Q300 393 289 395 Q181 405 70 395 Q58 394 59 380Z" fill={ref('liquid')} stroke={light} strokeOpacity=".7"/>
 <path d="M65 170 Q180 180 294 169 L295 180 Q180 190 64 178Z" fill={light} opacity=".38"/>
 <path d="M51 171 L61 180 L57 385 L48 396Z M302 176 L311 169 L314 394 L303 385Z" fill="#fff0c7" opacity=".48"/>
 <path d="M61 396 Q177 409 301 396 L309 408 Q177 419 52 407Z" fill={ref('glass')}/>
 <path d="M74 155 Q85 147 125 138 Q144 132 145 121 L160 121 Q155 142 115 149 L87 160Z" fill={ref('shine')}/>
 <path d="M71 181 L79 184 L73 365 Q71 383 67 386Z" fill="#fff5d5" opacity=".35"/>
 <path d="M284 184 L291 181 L295 376 L290 385Z" fill="#fff0cb" opacity=".26"/>
 <rect x="129" y="91" width="102" height="28" rx="5" fill={ref('metal')} stroke="#c69a50"/>
 <path d="M122 31 Q180 22 238 31 L238 90 Q237 98 229 99 L130 99 Q122 97 122 90Z" fill={ref('cap')} stroke="#8d7751" strokeWidth="1"/>
 <ellipse cx="180" cy="31" rx="58" ry="7" fill="#302b21" stroke="#9a814e"/>
 {Array.from({length:28},(_,i)=><path key={i} d={'M'+(127+i*3.9)+' 37 V91'} stroke={i%3===0?'#b3a17a':'#807457'} strokeOpacity={i%3===0?'.35':'.17'} strokeWidth="1"/>)}
 <path d="M123 90 Q180 96 237 90 L236 96 Q180 103 124 96Z" fill={ref('metal')}/>
 <rect x="95" y="215" width="170" height="120" rx="2" fill="#18130e" stroke="#d0a45f" strokeWidth="2"/>
 <rect x="101" y="221" width="158" height="108" rx="1" fill="none" stroke="#b69050" strokeWidth=".7"/>
 <path d="M171 237 L180 229 L189 237 L180 245Z M171 237 H189 M175 237 L180 245 L185 237" fill="none" stroke="#d7b36d" strokeWidth="1"/>
 <text x="180" y="265" fill="#f7d993" textAnchor="middle" fontFamily="Georgia,serif" fontSize="15" letterSpacing="3">YASHORA</text>
 <path d="M132 276 H228" stroke="#a9844a" strokeWidth=".7"/>
 <text x="180" y="296" fill="#f4dcaa" textAnchor="middle" fontFamily="Georgia,serif" fontSize={name.length>20?8:name.length>15?10:13} letterSpacing="1.2">{name.toUpperCase()}</text>
 <text x="180" y="316" fill="#c4a36a" textAnchor="middle" fontFamily="Georgia,serif" fontSize="7" letterSpacing="2">EAU DE PARFUM</text>
 </svg>
}
export function HeroScene({name="Royal Oud",tone="amber"}:{name?:string;tone?:string}) {
 const id = useId().replace(/:/g,'')
 const ref = (n:string)=>'url(#'+id+n+')'
 return <svg className="hero-scene" viewBox="0 0 680 510" role="img" aria-label={name + " perfume on a gold-lit pedestal"}>
 <defs>
  <radialGradient id={id+'halo'}><stop stopColor="#a86b24" stopOpacity=".64"/><stop offset=".42" stopColor="#75471d" stopOpacity=".35"/><stop offset="1" stopColor="#1b110b" stopOpacity="0"/></radialGradient>
  <linearGradient id={id+'plinth'}><stop stopColor="#110e0a"/><stop offset=".22" stopColor="#47321b"/><stop offset=".5" stopColor="#6a4c27"/><stop offset=".8" stopColor="#2b1d0f"/><stop offset="1" stopColor="#0b0907"/></linearGradient>
  <linearGradient id={id+'topstone'} x1="0" x2="1" y1="0" y2="1"><stop stopColor="#8f6938"/><stop offset=".5" stopColor="#332619"/><stop offset="1" stopColor="#110d09"/></linearGradient>
 </defs>
 <ellipse cx="353" cy="238" rx="325" ry="255" fill={ref('halo')}/>
 <g fill="none" stroke="#b18a4d">
  <path d="M108 395 V228 A226 226 0 0 1 560 228 V395" opacity=".35"/>
  <path d="M124 395 V230 A210 210 0 0 1 544 230 V395" opacity=".22"/>
  <path d="M140 395 V231 A194 194 0 0 1 528 231 V395" opacity=".18"/>
  <path d="M80 407 H586" opacity=".2"/>
 </g>
 <g opacity=".6" fill="#e5b45e">
 {Array.from({length:34},(_,i)=><circle key={i} cx={105+(i*73)%490} cy={38+(i*47)%340} r={i%5===0?1.7:.8}/>)}
 </g>
 <path d="M122 395 Q335 366 559 395 L559 437 Q339 478 122 438Z" fill={ref('plinth')} stroke="#75552b" strokeWidth="1"/>
 <ellipse cx="340" cy="395" rx="218" ry="28" fill={ref('topstone')} stroke="#aa8147" strokeWidth="1.4"/>
 <path d="M124 430 Q340 471 557 430" stroke="#b38a49" opacity=".55" fill="none"/>
 <svg x="175" y="5" width="330" height="402" viewBox="0 0 360 440"><Bottle name={name} tone={tone}/></svg>
 </svg>
}


