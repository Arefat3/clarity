function Lobe({ side, fill, direction }) {
  const branches = [
    'M35 122Q31 104 46 83M36 103L27 92M40 94L51 91',
    'M43 136Q54 123 66 121M57 125L59 109M60 124L74 130',
    'M45 145Q34 151 26 169M31 159L25 151M34 155L39 176',
    'M52 157Q66 158 76 176M64 163L79 157M56 166L53 183'
  ]
  return <g transform={`translate(130 0) scale(${side} 1)`}>
    <g className="lung" style={{'--width':0.82+fill*0.18,'--height':0.83+fill*0.17}}>
      <path d="M11 101C13 62 30 46 54 73C75 96 92 148 88 178C85 201 77 208 54 198L26 189C9 183 7 171 10 149Z"
        fill="url(#tissue)" stroke="#367866" strokeWidth="1.6"/>
      <path d="M11 165Q60 149 80 119Q98 180 76 197Q70 205 22 185Z" fill="#235944" opacity=".15"/>
      <path d="M18 106Q24 49 50 75" stroke="#e8ffee" strokeWidth="3" opacity=".46"/>
      <g stroke="#f5fae5">
        {branches.map(path => <path key={path} d={path} strokeWidth="1.6" opacity=".85"/>)}
        <path d="M0 100 Q30 114 43 136L59 175" strokeWidth="5"/>
        {direction && <path d="M0 100 Q30 114 43 136L59 175" stroke="#39816b" strokeWidth="2.5"
          strokeDasharray="4 16" className={'flow '+direction}/>}
      </g>
    </g>
  </g>
}

export default function Lungs({ fill, direction, progress }) {
  return <svg viewBox="0 0 260 260" className="lungs" aria-hidden="true">
    <defs>
      <linearGradient id="tissue" x1="0" y1="0" x2="0.8" y2="1">
        <stop stopColor="#99c9ae"/><stop offset="1" stopColor="#468b79"/>
      </linearGradient>
      <radialGradient id="haze"><stop stopColor="#badeca"/><stop offset="1" stopColor="#edf2df"/></radialGradient>
    </defs>
    <circle cx="130" cy="130" r="120" fill="url(#haze)" />
    <circle cx="130" cy="130" r="109" fill="none" stroke="#49826e" opacity=".45" strokeDasharray="1 6"/>
    <g strokeLinecap="round" fill="none">
      <circle cx="130" cy="130" r="123" stroke="#aec7ae" strokeWidth="2"/>
      <circle className="orbit" cx="130" cy="130" r="123" pathLength="100" transform="rotate(-90 130 130)"
        stroke="#246952" strokeWidth="4" strokeDasharray={`${100*progress} 100`}/>
      <path d="M130 51V103" stroke="#447d69" strokeWidth="12"/>
      <path d="M130 51V103" stroke="#f5fae5" strokeWidth="7"/>
      {direction && <path d="M130 51V103" stroke="#39816b" strokeWidth="3" strokeDasharray="4 16" className={'flow '+direction}/>}
      {[-1,1].map(side => <Lobe key={side} side={side} fill={fill} direction={direction}/>)}
    </g>
  </svg>
}

export function Airway({ inhale }) {
  return <svg width="34" height="34" viewBox="0 0 40 40" fill="none" stroke="currentColor"
    strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 4Q19 2 20 11L24 18Q25 20 20 20L20 23L18 25L20 27L19 32Q18 35 11 34L10 38M12 13h3"/>
    {inhale ? <path d="M38 11Q36 19 27 19L31 15M27 19L31 22"/> :
      <path d="M24 25Q29 25 37 30L35 25M37 30L32 31"/>}
  </svg>
}
