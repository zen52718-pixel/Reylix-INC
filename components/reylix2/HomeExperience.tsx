import Link from 'next/link';
import OrbitalCore from '@/app/v2-preview/OrbitalCore';
import { VERTICALS, INFRASTRUCTURE } from '@/components/marketing/content';
import { Action, Eyebrow } from './Chrome';

const visualGlyphs: Record<string,string> = {'AI':'✳','Automation':'⌘','CRM':'▧','Websites':'◈','Paid Acquisition':'↗','Sales Systems':'◎'};
const methods = [
  {num:'01',name:'Understand',subtitle:'FIND THE REAL PROBLEM',copy:'Every effective system starts with the people, decisions and friction behind the numbers.'},
  {num:'02',name:'Engineer',subtitle:'CONNECT THE MOVING PARTS',copy:'Software, automation, acquisition and CRM—designed to support one customer journey.'},
  {num:'03',name:'Activate',subtitle:'MOVE FROM PLAN TO PRACTICE',copy:'Launch with clear handoffs, accountable processes and visibility into what happens next.'},
  {num:'04',name:'Evolve',subtitle:'MAKE PROGRESS COMPOUND',copy:'Measure what matters, learn from the signals and keep improving the system.'},
];

export function HomeExperience(){
  return <>
    <section className="ry2-home-hero ry2-master-hero" aria-labelledby="ry2-master-title">
      <div className="ry2-master-environment" aria-hidden="true"/>
      <div className="ry2-master-grain" aria-hidden="true"/>
      <div className="ry2-master-watermark" aria-hidden="true">R<span>·</span></div>
      <div className="ry2-container ry2-master-stage">
        <div className="ry2-master-copy">
          <div className="ry2-master-eyebrow"><span className="ry2-master-live"/> AN INDEPENDENT TECHNOLOGY & GROWTH STUDIO</div>
          <h1 id="ry2-master-title"><span className="ry2-h-line">More than</span><span className="ry2-h-line">marketing.</span><span className="ry2-h-line ry2-h-accent">Momentum<span className="ry2-master-dot">.</span></span></h1>
          <p className="ry2-master-lede">We build the intelligence, software and acquisition systems behind businesses that refuse to stand still.</p>
          <div className="ry2-master-actions"><Action href="/products">Explore what we build</Action><Link className="ry2-master-secondary" href="/contact">Start a conversation <span aria-hidden="true">↗</span></Link></div>
          <div className="ry2-master-credentials" aria-label="Key areas of expertise"><span>01 / INTELLIGENCE</span><i/><span>02 / ENGINEERING</span><i/><span>03 / GROWTH</span></div>
        </div>
        <div className="ry2-master-visual">
          <div className="ry2-master-scan ry2-master-scan-top" aria-hidden="true"><span>ENGINE / 01</span><span>LIVE INTERACTIVE SYSTEM</span></div>
          <div className="ry2-master-canvas"><OrbitalCore /></div>
          <div className="ry2-master-scan ry2-master-scan-bottom" aria-hidden="true"><span>REAL-TIME 3D EXPERIENCE</span><span>DRAG TO EXPLORE <span className="ry2-master-spin">◌</span></span></div>
          <div className="ry2-master-corner ry2-master-corner-tl" aria-hidden="true"/><div className="ry2-master-corner ry2-master-corner-br" aria-hidden="true"/>
        </div>
      </div>
      <div className="ry2-container ry2-master-bottom"><span className="ry2-master-bottom-index">REYLIX INC<span> / CONNECTED GROWTH SYSTEMS</span></span><a href="#approach" className="ry2-master-scroll">EXPLORE THE SYSTEM <span aria-hidden="true">↓</span></a><span>NEW YORK · WORLDWIDE OPERATIONS</span></div>
    </section>

    <div className="ry2-master-ticker" aria-label="Technology and growth capabilities"><div className="ry2-master-ticker-track">{['AI & INTELLIGENCE','SOFTWARE DEVELOPMENT','AUTOMATION','DIGITAL EXPERIENCES','ACQUISITION SYSTEMS','CONNECTED CRM','AI & INTELLIGENCE','SOFTWARE DEVELOPMENT','AUTOMATION','DIGITAL EXPERIENCES'].map((v,i)=><span key={i}><b>✦</b>{v}</span>)}</div></div>

    <section id="approach" className="ry2-section ry2-master-manifesto">
      <div className="ry2-container">
        <div className="ry2-master-section-head"><Eyebrow index="01 /">THE REYLIX PRINCIPLE</Eyebrow><span>BETTER SYSTEMS. GREATER POSSIBILITY.</span></div>
        <div className="ry2-master-manifesto-grid">
          <div><h2>Most businesses<br/>have tools.<br/><em>Few have a system.</em></h2><span className="ry2-master-manifesto-rule"/></div>
          <div className="ry2-master-manifesto-aside"><p>We believe growth happens when the right technologies, people and processes move together. Not another disconnected platform. Not another campaign working in isolation.</p><p>One deliberate operating system—from first touch to the next opportunity.</p><Action ghost href="/for-clients">Discover our approach</Action></div>
        </div>
        <div className="ry2-master-system-display" aria-label="Connected growth system: attract, engage, qualify, automate, convert">
          <div className="ry2-master-system-map">
            <span className="ry2-master-system-label">THE REYLIX ECOSYSTEM / 01—05</span>
            <div className="ry2-master-system-sphere" aria-hidden="true"><div className="ry2-master-system-orbit ry2-master-orbit-a"/><div className="ry2-master-system-orbit ry2-master-orbit-b"/><div className="ry2-master-system-orbit ry2-master-orbit-c"/><span className="ry2-master-system-symbol">R</span></div>
            <div className="ry2-master-map-point ry2-mp-one">01 <b>ATTRACT</b></div><div className="ry2-master-map-point ry2-mp-two">02 <b>ENGAGE</b></div><div className="ry2-master-map-point ry2-mp-three">03 <b>QUALIFY</b></div><div className="ry2-master-map-point ry2-mp-four">04 <b>AUTOMATE</b></div><div className="ry2-master-map-point ry2-mp-five">05 <b>CONVERT</b></div>
          </div>
          <div className="ry2-master-system-note"><span>THE COMPLETE PICTURE</span><strong>One ecosystem.<br/><em>Infinite potential.</em></strong><p>Strategy, software, AI and customer acquisition designed to connect across your business.</p></div>
        </div>
      </div>
    </section>

    <section className="ry2-section ry2-master-solutions" id="capabilities">
      <div className="ry2-container">
        <div className="ry2-master-section-head"><Eyebrow index="02 /">WHAT WE ENGINEER</Eyebrow><Link href="/products">EXPLORE ALL CAPABILITIES <span>↗</span></Link></div>
        <div className="ry2-master-solutions-heading"><h2>Six capabilities.<br/><em>One direction.</em></h2><p>Everything we build is designed to move in sync. A complete foundation for ambitious businesses.</p></div>
        <div className="ry2-master-solutions-grid">{INFRASTRUCTURE.map((cap,i)=><Link className={'ry2-master-solution-card ry2-master-solution-'+i} href={`/products#${cap.name.toLowerCase().replace(/\s+/g,'-')}`} key={cap.name}>
          <div className="ry2-master-solution-top"><span>0{i+1} / 06</span><span className="ry2-master-card-arrow">↗</span></div>
          <div className="ry2-master-solution-art" aria-hidden="true"><span>{visualGlyphs[cap.name]??'✦'}</span><i/></div>
          <div className="ry2-master-solution-content"><h3>{cap.name}</h3><p>{cap.body}</p></div>
          <div className="ry2-master-solution-bottom">DISCOVER CAPABILITY <span>↗</span></div>
        </Link>)}</div>
      </div>
    </section>

    <section className="ry2-section ry2-master-industries" id="industries">
      <div className="ry2-container">
        <div className="ry2-master-section-head"><Eyebrow index="03 /">WHERE WE OPERATE</Eyebrow><Link href="/industries">VIEW ALL INDUSTRIES <span>↗</span></Link></div>
        <div className="ry2-master-industries-heading"><h2>Built for the<br/><em>real world.</em></h2><p>Different markets. Different challenges. The same ambition to make every connection count.</p></div>
        <div className="ry2-master-industry-list">{VERTICALS.map((v,i)=><Link key={v.slug} href={`/industries/${v.slug}`} className={'ry2-master-industry-row ry2-master-industry-'+v.slug}>
          <span className="ry2-master-industry-number">0{i+1}</span><h3>{v.name}</h3><p>{v.short}</p><span className="ry2-master-industry-icon" aria-hidden="true">{['⌂','◭','§','◈','✚'][i]}</span><span className="ry2-master-industry-arrow" aria-hidden="true">↗</span>
        </Link>)}</div>
      </div>
    </section>

    <section className="ry2-section ry2-master-process" id="process">
      <div className="ry2-container">
        <div className="ry2-master-section-head"><Eyebrow index="04 /">THE METHOD</Eyebrow><span>BUILT TO KEEP MOVING</span></div>
        <div className="ry2-master-process-heading"><h2>From a big idea<br/>to a <em>living system.</em></h2><p>Our approach connects strategy, engineering and hands-on execution into continuous improvement.</p></div>
        <div className="ry2-master-process-steps">{methods.map(m=><article key={m.num}><div className="ry2-master-process-num"><span>{m.num}</span><i/></div><span className="ry2-master-process-label">{m.subtitle}</span><h3>{m.name}</h3><p>{m.copy}</p></article>)}</div>
      </div>
    </section>

    <section className="ry2-section ry2-master-partner">
      <div className="ry2-container">
        <div className="ry2-master-section-head"><Eyebrow index="05 /">WORK WITH US</Eyebrow><span>ONE NETWORK. TWO PATHWAYS.</span></div>
        <div className="ry2-master-partner-grid">
          <article className="ry2-master-path ry2-master-path-business"><span className="ry2-master-path-index">01 / FOR BUSINESSES</span><span className="ry2-master-path-symbol" aria-hidden="true">◈</span><div><h2>Make your next<br/><em>move matter.</em></h2><p>Technology and acquisition systems designed around your next stage of growth.</p><Action href="/for-clients">Explore solutions</Action></div></article>
          <article className="ry2-master-path ry2-master-path-publisher"><span className="ry2-master-path-index">02 / FOR PUBLISHERS</span><span className="ry2-master-path-symbol" aria-hidden="true">↗</span><div><h2>Turn reach into<br/><em>opportunity.</em></h2><p>Explore meaningful partnerships for qualified audiences and performance-focused traffic.</p><Action ghost href="/for-publishers">Partner with Reylix</Action></div></article>
        </div>
      </div>
    </section>

    <section className="ry2-section ry2-master-closing"><div className="ry2-master-closing-halo" aria-hidden="true"/><div className="ry2-container"><Eyebrow>YOUR NEXT CHAPTER STARTS HERE</Eyebrow><h2>What could we<br/><em>build together?</em></h2><p>Tell us where you&apos;re headed. We&apos;ll help connect the systems that get you there.</p><Action href="/contact">Let&apos;s make it happen</Action><span className="ry2-master-closing-index" aria-hidden="true">R/</span></div></section>
  </>;
}
