import type { ProjectSlug } from '../lib/content-types';

function Inbox({ chat }: { chat: boolean }) {
  return (
    <g>
      <rect x="60" y="39" width="395" height="262" rx="16" fill="#18172d" stroke="white" strokeOpacity=".55"/>
      {['#ff8e9a','#ffca7e','#6ad8be'].map((color,i) => <circle key={color} cx={79+i*13} cy="57" r="3.6" fill={color} />)}
      <path d="M60 74H455M186 74V290" stroke="#36354e" />
      {['#fab992','#bfb1ff','#6cd1b7','#ffa2c0','#79befe'].map((color,i) => (
        <g key={color} transform={`translate(78 ${99+i*36})`}>
          <circle r="10" cx="7" fill={color}/>
          <path d="M29 -4h49M29 4h35" stroke="#928fad" strokeWidth="4" strokeLinecap="round"/>
        </g>
      ))}
      {chat ? <>
        <path d="M215 116h100M350 150h55M215 184h83M333 218h80" stroke="#49475e" strokeWidth="22" strokeLinecap="round"/>
        <path d="M350 150h55M333 218h80" stroke="#8870ee" strokeWidth="22" strokeLinecap="round"/>
        <path d="M215 116h88M350 150h40M215 184h74M333 218h65" stroke="#efebfc" strokeWidth="4" strokeLinecap="round"/>
        <g transform="translate(320 20) rotate(8)">
          <path fill="#f6ebff" d="M16 0H111Q127 0 127 16V52Q127 68 111 68H40L16 87V68Q0 68 0 52V16Q0 0 16 0"/>
          {[37,63,89].map(x=><circle key={x} cx={x} cy="35" r="7" fill="#824bd5"/>)}
        </g>
      </> : <>
        <path d="M210 99h66m24 0h38m23 0h52" stroke="#ded8ff" strokeWidth="7" strokeLinecap="round" />
        {[0,1,2,3].map(i=><path key={i} d={`M209 ${135+i*28}h224`} stroke="#373552" />)}
        <path d="M209 207L234 174 267 190 294 158 320 168 360 126 393 141 435 109" stroke="#ad96ff" strokeWidth="5" fill="none" strokeLinejoin="round"/>
        <g transform="translate(285 167) rotate(6)">
          <rect width="187" height="73" rx="12" fill="#efeaff"/>
          <circle cx="37" cy="36" r="22" fill="#a087ef"/>
          <circle cx="37" cy="30" r="7" fill="white"/><path d="M24 49Q37 24 50 49" fill="white"/>
          <path d="M78 29h81M78 44h49" stroke="#73639c" strokeWidth="7" strokeLinecap="round"/>
        </g>
      </>}
    </g>
  );
}

export function ProjectArt({ slug }: { slug: ProjectSlug }) {
  return (
    <div aria-hidden="true" className={`project-art art-${slug}`} style={{ viewTransitionName: `cover-${slug}` }}>
      {slug === 'cognitive-atelier' ? (
        <img src="/images/projects/cognitive-roadmap.jpg" alt="" width="1440" height="900" />
      ) : (
        <svg viewBox="0 0 510 275" fill="none">
          {slug === 'multi-camera-tracking' ? <>
            {Array.from({ length: 15 }, (_,i) => <path key={i} d={`M${-180+i*60} 0l190 280M0 ${i*24}l510 -100`} stroke="#fff" opacity=".17"/>)}
            <path d="M0 250Q215 203 244 141T510 38" stroke="#e3fefa" strokeWidth="3" strokeDasharray="5 5"/>
            {[93,248,404].map((x,i)=><g key={x} transform={`translate(${x}, ${209-71*i})`}>
              <rect x="-32" y="-43" width="64" height="86" stroke="white" strokeWidth="2" rx="4"/>
              <circle r="12" fill="#b5fff4"/>
            </g>)}
          </> : <Inbox chat={slug === 'cf-chat'} />}
        </svg>
      )}
    </div>
  );
}
