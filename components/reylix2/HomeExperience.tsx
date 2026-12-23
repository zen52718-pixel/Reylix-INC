import Link from 'next/link';
import OrbitalCore from '@/app/v2-preview/OrbitalCore';
import { Preloader } from './Preloader';
import { CineMotion } from './CineMotion';
import { CineIndex, type IndexEntry } from './CineIndex';
import { ChapterDeck } from './ChapterDeck';
import { VERTICALS, INFRASTRUCTURE } from '@/components/marketing/content';
import { Action, Eyebrow } from './Chrome';

const visualGlyphs: Record<string,string> = {'AI':'✳','Automation':'⌘','CRM':'▧','Websites':'◈','Paid Acquisition':'↗','Sales Systems':'◎'};
const methods = [
  {num:'01',name:'Understand',subtitle:'FIND THE REAL PROBLEM',copy:'Every effective system starts with the people, decisions and friction behind the numbers.'},
  {num:'02',name:'Engineer',subtitle:'CONNECT THE MOVING PARTS',copy:'Software, automation, acquisition and CRM—designed to support one customer journey.'},
  {num:'03',name:'Activate',subtitle:'MOVE FROM PLAN TO PRACTICE',copy:'Launch with clear handoffs, accountable processes and visibility into what happens next.'},
  {num:'04',name:'Evolve',subtitle:'MAKE PROGRESS COMPOUND',copy:'Measure what matters, learn from the signals and keep improving the system.'},
];


const indexEntries: IndexEntry[] = [
  {key:'principle', label:'PRINCIPLE', anchor:'#approach',     chapter:1},
  {key:'engineer',  label:'ENGINEER',  anchor:'#capabilities', chapter:2},
  {key:'operate',   label:'OPERATE',   anchor:'#industries',   chapter:3},
  {key:'method',    label:'METHOD',    anchor:'#method',       chapter:4},
  {key:'partner',   label:'PARTNER',   anchor:'#partner',      chapter:5},
  {key:'contact',   label:'CONTACT',   anchor:'#contact',      chapter:6},
];

export function HomeExperience(){
  return <>
    <Preloader />
    <CineMotion />
    <div className="ry2-world-layer" aria-hidden="true"><OrbitalCore /></div>
    <ChapterDeck count={7} />
    <div className="ry2-deck-progress" aria-hidden="true"><i/></div>
    <CineIndex entries={indexEntries} />
    <div className="ry2-deck">
    <div className="ry2-chapter ry2-chapter-hero is-on" data-chapter="0">
    <section className="ry2-cine" aria-labelledby="ry2-master-title">
      <div className="ry2-cine-mark" aria-hidden="true">R<span>·</span></div>
      <div className="ry2-cine-veil" aria-hidden="true"/>
      <div className="ry2-cine-grain" aria-hidden="true"/>
      <div className="ry2-cine-frame" aria-hidden="true"><i/><i/><i/><i/></div>
      <div className="ry2-cine-copy">
        <div className="ry2-cine-beats">
          <div className="ry2-cine-beat is-on" data-beat="0">
            <div className="ry2-cine-eyebrow"><b/>AN INDEPENDENT TECHNOLOGY &amp; GROWTH STUDIO</div>
            <h1 id="ry2-master-title">More than marketing.<br/><em>Momentum.</em></h1>
            <p className="ry2-cine-lede">We build the intelligence, software and acquisition systems behind businesses that refuse to stand still.</p>
          </div>
          <div className="ry2-cine-beat" data-beat="1" aria-hidden="true">
            <div className="ry2-cine-eyebrow"><b/>01 / THE REYLIX PRINCIPLE</div>
            <h2>Most businesses have tools.<br/><em>Few have a system.</em></h2>
            <p className="ry2-cine-lede">Growth happens when the right technologies, people and processes move together.</p>
          </div>
          <div className="ry2-cine-beat" data-beat="2" aria-hidden="true">
            <div className="ry2-cine-eyebrow"><b/>02 / WHAT WE ENGINEER</div>
            <h2>Six capabilities.<br/><em>One direction.</em></h2>
            <p className="ry2-cine-lede">Everything we build is designed to move in sync. A complete foundation for ambitious businesses.</p>
          </div>
        </div>
        <div className="ry2-cine-actions"><Action href="/products">Explore what we build</Action><Link prefetch={false} className="ry2-master-secondary" href="/contact">Start a conversation <span aria-hidden="true">↗</span></Link></div>
      </div>
      <div className="ry2-cine-bar">
        <button type="button" className="ry2-cine-sound" data-sound aria-pressed="false">SOUND <i>OFF</i></button>
        <a href="#approach">SCROLL TO EXPLORE <i aria-hidden="true">↓</i></a>
        <span className="ry2-cine-right">ROCHESTER, NY · WORLDWIDE OPERATIONS</span>
      </div>
    </section>
    <div className="ry2-master-ticker" aria-label="Technology and growth capabilities"><div className="ry2-master-ticker-track">{['AI & INTELLIGENCE','SOFTWARE DEVELOPMENT','AUTOMATION','DIGITAL EXPERIENCES','ACQUISITION SYSTEMS','CONNECTED CRM','AI & INTELLIGENCE','SOFTWARE DEVELOPMENT','AUTOMATION','DIGITAL EXPERIENCES'].map((v,i)=><span key={i}><b>✦</b>{v}</span>)}</div></div>
    </div>


    <div className="ry2-chapter" data-chapter="1">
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
    </div>

    <div className="ry2-chapter" data-chapter="2">
    <section className="ry2-section ry2-master-solutions" id="capabilities">
      <div className="ry2-container">
        <div className="ry2-master-section-head"><Eyebrow index="02 /">WHAT WE ENGINEER</Eyebrow><Link prefetch={false} href="/products">EXPLORE ALL CAPABILITIES <span>↗</span></Link></div>
        <div className="ry2-master-solutions-heading"><h2>Six capabilities.<br/><em>One direction.</em></h2><p>Everything we build is designed to move in sync. A complete foundation for ambitious businesses.</p></div>
        <div className="ry2-master-solutions-grid">{INFRASTRUCTURE.map((cap,i)=><Link prefetch={false} className={'ry2-master-solution-card ry2-master-solution-'+i} href={`/products#${cap.name.toLowerCase().replace(/\s+/g,'-')}`} key={cap.name}>
          <div className="ry2-master-solution-top"><span>0{i+1} / 06</span><span className="ry2-master-card-arrow">↗</span></div>
          <div className="ry2-master-solution-art" aria-hidden="true"><span>{visualGlyphs[cap.name]??'✦'}</span><i/></div>
          <div className="ry2-master-solution-content"><h3>{cap.name}</h3><p>{cap.body}</p></div>
          <div className="ry2-master-solution-bottom">DISCOVER CAPABILITY <span>↗</span></div>
        </Link>)}</div>
      </div>
    </section>
    </div>

    <div className="ry2-chapter" data-chapter="3">
    <section className="ry2-section ry2-master-industries" id="industries">
      <div className="ry2-container">
        <div className="ry2-master-section-head"><Eyebrow index="03 /">WHERE WE OPERATE</Eyebrow><Link prefetch={false} href="/industries">VIEW ALL INDUSTRIES <span>↗</span></Link></div>
        <div className="ry2-master-industries-heading"><h2>Built for the<br/><em>real world.</em></h2><p>Different markets. Different challenges. The same ambition to make every connection count.</p></div>
        <div className="ry2-master-industry-list">{VERTICALS.map((v,i)=><Link prefetch={false} key={v.slug} href={`/industries/${v.slug}`} className={'ry2-master-industry-row ry2-master-industry-'+v.slug}>
          <span className="ry2-master-industry-number">0{i+1}</span><h3>{v.name}</h3><p>{v.short}</p><span className="ry2-master-industry-icon" aria-hidden="true">{['⌂','◭','§','◈','✚'][i]}</span><span className="ry2-master-industry-arrow" aria-hidden="true">↗</span>
        </Link>)}</div>
      </div>
    </section>
    </div>

    <div className="ry2-chapter" data-chapter="4">
    <section className="ry2-section ry2-master-process" id="method">
      <div className="ry2-container">
        <div className="ry2-master-section-head"><Eyebrow index="04 /">THE METHOD</Eyebrow><span>BUILT TO KEEP MOVING</span></div>
        <div className="ry2-master-process-heading"><h2>From a big idea<br/>to a <em>living system.</em></h2><p>Our approach connects strategy, engineering and hands-on execution into continuous improvement.</p></div>
        <div className="ry2-master-process-steps">{methods.map(m=><article key={m.num}><div className="ry2-master-process-num"><span>{m.num}</span><i/></div><span className="ry2-master-process-label">{m.subtitle}</span><h3>{m.name}</h3><p>{m.copy}</p></article>)}</div>
      </div>
    </section>
    </div>

    <div className="ry2-chapter" data-chapter="5">
    <section className="ry2-section ry2-master-partner" id="partner">
      <div className="ry2-container">
        <div className="ry2-master-section-head"><Eyebrow index="05 /">WORK WITH US</Eyebrow><span>ONE NETWORK. TWO PATHWAYS.</span></div>
        <div className="ry2-master-partner-grid">
          <article className="ry2-master-path ry2-master-path-business"><span className="ry2-master-path-index">01 / FOR BUSINESSES</span><span className="ry2-master-path-symbol" aria-hidden="true">◈</span><div><h2>Make your next<br/><em>move matter.</em></h2><p>Technology and acquisition systems designed around your next stage of growth.</p><Action href="/for-clients">Explore solutions</Action></div></article>
          <article className="ry2-master-path ry2-master-path-publisher"><span className="ry2-master-path-index">02 / FOR PUBLISHERS</span><span className="ry2-master-path-symbol" aria-hidden="true">↗</span><div><h2>Turn reach into<br/><em>opportunity.</em></h2><p>Explore meaningful partnerships for qualified audiences and performance-focused traffic.</p><Action ghost href="/for-publishers">Partner with Reylix</Action></div></article>
        </div>
      </div>
    </section>
    </div>

    <div className="ry2-chapter" data-chapter="6">
    <section className="ry2-section ry2-master-closing">
      <div className="ry2-master-closing-halo" aria-hidden="true"/>
      <div className="ry2-container ry2-close-grid">
        <div>
          <Eyebrow>YOUR NEXT CHAPTER STARTS HERE</Eyebrow>
          <h2>What could we<br/><em>build together?</em></h2>
          <p>Tell us where you&apos;re headed. We&apos;ll help connect the systems that get you there.</p>
          <Action href="/contact">Let&apos;s make it happen</Action>
        </div>
        {/* The page no longer scrolls, so the footer has nowhere to sit. Its content lives
            here instead - one copy, on the screen people actually reach. */}
        <div className="ry2-close-details" id="contact">
          <div>
            <span>GET IN TOUCH</span>
            <a href="mailto:info@reylixinc.com">info@reylixinc.com</a>
            <a href="mailto:publishers@reylixinc.com">publishers@reylixinc.com</a>
          </div>
          <div>
            <span>BASED IN</span>
            <address>159 Avis Street<br/>Rochester, NY 14615<br/>USA</address>
          </div>
          <div>
            <span>EXPLORE</span>
            <Link prefetch={false} href="/products">Capabilities</Link>
            <Link prefetch={false} href="/industries">Industries</Link>
            <Link prefetch={false} href="/for-clients">For Clients</Link>
            <Link prefetch={false} href="/for-publishers">For Publishers</Link>
            <Link prefetch={false} href="/about">About Reylix</Link>
          </div>
          <div className="ry2-close-legal">
            <span>&copy; 2026 Reylix INC.</span>
            <Link prefetch={false} href="/privacy">Privacy</Link>
            <Link prefetch={false} href="/terms">Terms</Link>
          </div>
        </div>
      </div>
    </section>
    </div>
    </div>
  </>;
}
