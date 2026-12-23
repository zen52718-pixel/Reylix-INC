import Link from 'next/link';
import { ADDRESS_LINES, CONTACT_EMAIL, PUBLISHER_EMAIL, VERTICALS } from '@/components/marketing/content';
import { IndustryWaves } from './IndustryWaves';

const LINKS = [
  { href: '/products', label: 'Solutions' },
  { href: '/industries', label: 'Industries' },
  { href: '/for-clients', label: 'For Clients' },
  { href: '/for-publishers', label: 'For Publishers' },
  { href: '/about', label: 'About' },
];

export function ChromeHeader() {
  return <header className="ry2-header">
    <div className="ry2-container ry2-header-inner">
      <Link prefetch={false} href="/" className="ry2-wordmark" aria-label="Reylix home"><span className="ry2-mark" aria-hidden="true"><span>R</span></span><span>REYLIX</span><small>INC</small></Link>
      <nav aria-label="Primary navigation" className="ry2-nav-desktop">
        {LINKS.map(link => <Link prefetch={false} key={link.href} href={link.href}>{link.label}</Link>)}
      </nav>
      <Link prefetch={false} className="ry2-header-cta" href="/contact">Let’s build <span aria-hidden="true">↗</span></Link>
      <details className="ry2-mobile-menu">
        <summary aria-label="Open website navigation"><span></span><span></span><span></span></summary>
        <nav aria-label="Mobile navigation">{LINKS.map(link=><Link prefetch={false} key={link.href} href={link.href}>{link.label}<span>↗</span></Link>)}<Link prefetch={false} href="/contact">Start a project <span>↗</span></Link></nav>
      </details>
    </div>
  </header>;
}

export function ChromeFooter() {
  return <footer className="ry2-footer">
    <div className="ry2-container">
      <div className="ry2-footer-top">
        <div className="ry2-footer-lead"><p className="ry2-kicker">YOUR NEXT MOVE STARTS HERE</p><h2>Build what’s<br/><em>next.</em></h2><Link prefetch={false} className="ry2-pill ry2-pill-blue" href="/contact">Start a conversation <span>↗</span></Link></div>
        <div className="ry2-footer-links"><div><strong>Explore</strong><Link prefetch={false} href="/products">Capabilities</Link><Link prefetch={false} href="/industries">Industries</Link><Link prefetch={false} href="/for-clients">For Clients</Link><Link prefetch={false} href="/for-publishers">For Publishers</Link><Link prefetch={false} href="/about">About Reylix</Link></div><div><strong>Get in touch</strong><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a><a href={`mailto:${PUBLISHER_EMAIL}`}>{PUBLISHER_EMAIL}</a><Link prefetch={false} href="/become-a-partner">Publisher application</Link><address>{ADDRESS_LINES.map(x=><span key={x}>{x}</span>)}</address></div></div>
      </div>
      <div className="ry2-footer-bottom"><Link prefetch={false} className="ry2-wordmark" href="/"><span className="ry2-mark" aria-hidden="true"><span>R</span></span><span>REYLIX</span><small>INC</small></Link><span>© {new Date().getUTCFullYear()} Reylix INC. Built for what’s next.</span><div><Link prefetch={false} href="/privacy">Privacy</Link><Link prefetch={false} href="/terms">Terms</Link></div></div>
    </div>
  </footer>;
}

export function Eyebrow({children,index}:{children:React.ReactNode,index?:string}){return <p className="ry2-kicker">{index&&<span className="ry2-index">{index}</span>}{children}</p>}
export function Action({href,children,ghost=false}:{href:string,children:React.ReactNode,ghost?:boolean}){return <Link prefetch={false} className={'ry2-pill '+(ghost?'ry2-pill-ghost':'ry2-pill-blue')} href={href}>{children}<span aria-hidden="true">↗</span></Link>}
export function PageIntro({index,label,title,emphasis,description,cta,waves}:{index:string,label:string,title:string,emphasis?:string,description:string,cta?:{href:string;label:string},waves?:string}){return <section className="ry2-page-intro"><div className="ry2-page-light" aria-hidden="true"/>{waves&&<IndustryWaves slug={waves}/>}<div className="ry2-container ry2-intro-grid"><div><Eyebrow index={index}>{label}</Eyebrow><h1>{title}{emphasis&&<><br/><em>{emphasis}</em></>}</h1><p>{description}</p>{cta&&<Action href={cta.href}>{cta.label}</Action>}</div><div className="ry2-intro-art" aria-hidden="true"><div className="ry2-intro-orbit ry2-intro-a"/><div className="ry2-intro-orbit ry2-intro-b"/><span className="ry2-intro-center">R<span>•</span></span><div className="ry2-intro-ring-label">REYLIX / CONNECTED SYSTEMS</div></div></div><span className="ry2-oversized-index" aria-hidden="true">{index}</span></section>}
export function SectionTitle({eyebrow,headline,accent,description}:{eyebrow:string,headline:string,accent?:string,description?:string}){return <div className="ry2-section-title"><Eyebrow>{eyebrow}</Eyebrow><h2>{headline}{accent&&<> <em>{accent}</em></>}</h2>{description&&<p>{description}</p>}</div>}
export const VerticalIndex = VERTICALS;
