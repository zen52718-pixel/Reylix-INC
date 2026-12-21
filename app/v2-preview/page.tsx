import type { Metadata } from 'next';
import Link from 'next/link';
import OrbitalCore from './OrbitalCore';
import { VERTICALS, INFRASTRUCTURE, STAGES } from '@/components/marketing/content';
import './preview.css';

/**
 * Reylix 2.0 NON-PRODUCTION preview.
 * All five operating industries and all six capabilities are read from the
 * existing source of truth, so their names and descriptions cannot drift.
 * No existing routes, layouts, forms or marketing content are changed.
 */
export const metadata: Metadata = {
  title: 'Reylix 2.0 — Private Design Preview',
  description: 'Non-production luxury orbital-core homepage preview.',
  robots: { index: false, follow: false, nocache: true },
};

export default function V2Preview() {
  return (
    <div className="rv2">
      <header className="rv2-header">
        <div className="rv2-wrap rv2-nav">
          <Link className="rv2-logo" href="/v2-preview">REYLI<span>X</span></Link>
          <nav className="rv2-navLinks" aria-label="Preview navigation">
            <a href="#solutions">Industries</a>
            <a href="#capabilities">Services</a>
            <a href="#journey">How It Works</a>
            <Link href="/for-clients">For Clients</Link>
            <Link href="/for-publishers">For Publishers</Link>
            <Link href="/about">About</Link>
          </nav>
          <Link href="/contact" className="rv2-outlineLink">Contact Reylix ↗</Link>
          <details className="rv2-mobileMenu">
            <summary aria-label="Open preview navigation"><span aria-hidden="true">☰</span></summary>
            <nav aria-label="Mobile preview navigation">
              <a href="#solutions">Industries</a>
              <a href="#capabilities">Services</a>
              <a href="#journey">How It Works</a>
              <Link href="/for-clients">For Clients</Link>
              <Link href="/for-publishers">For Publishers</Link>
              <Link href="/about">About</Link>
              <Link href="/contact">Contact</Link>
            </nav>
          </details>
        </div>
      </header>
      <main>
        <section className="rv2-hero rv2-wrap" aria-labelledby="rv2-title">
          <div className="rv2-heroCopy">
            <p className="rv2-kicker"><span /> INTELLIGENT GROWTH SYSTEMS</p>
            <h1 id="rv2-title">Customers,<br /><em>not clicks.</em></h1>
            <p className="rv2-subhead">AI-powered customer acquisition, automation and technology systems that turn opportunities into customers.</p>
            <div className="rv2-actions">
              <a className="rv2-button rv2-primary" href="#solutions">Explore Our Solutions <b>↗</b></a>
              <Link className="rv2-button rv2-secondary" href="/contact">Contact the Team <b>↗</b></Link>
            </div>
            <p className="rv2-proofline">A CONNECTED SYSTEM FOR SUSTAINABLE GROWTH</p>
          </div>
          <OrbitalCore />
          <a href="#journey" className="rv2-scrollLink">SCROLL TO EXPLORE ↓</a>
        </section>
        <section className="rv2-section rv2-sectionDark" id="journey">
          <div className="rv2-wrap">
            <p className="rv2-sectionLabel">01 / THE REYLIX SYSTEM</p>
            <h2>From opportunity<br /><em>to customer.</em></h2>
            <p className="rv2-lead">Not disconnected campaigns and tools. One coordinated acquisition journey.</p>
            <div className="rv2-stageGrid">
              {STAGES.map(s => (
                <article key={s.n} className="rv2-stage">
                  <span>{s.n}</span><h3>{s.title}</h3><p>{s.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="rv2-section rv2-sectionLight" id="solutions">
          <div className="rv2-wrap">
            <p className="rv2-sectionLabel">02 / OUR INDUSTRIES</p>
            <h2>Built for the way<br /><em>business grows.</em></h2>
            <p className="rv2-lead">Legal and Real Estate are featured, but every existing Reylix industry is preserved below.</p>
            <div className="rv2-industryGrid">
              {VERTICALS.map((v,i) => (
                <article key={v.slug} className={'rv2-industry '+((v.slug==='legal'||v.slug==='real-estate')?'rv2-featured':'')}>
                  <span className="rv2-index">{String(i+1).padStart(2,'0')} / 05</span>
                  <h3>{v.name}</h3><p>{v.detail}</p>
                  <div className="rv2-cardActions">
                    <Link href={`/products#${v.slug}`}>Explore services ↗</Link>
                    <Link className="rv2-actionAccent" href={`/contact?industry=${encodeURIComponent(v.name)}`}>Discuss a project ↗</Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="rv2-section rv2-sectionDark" id="capabilities">
          <div className="rv2-wrap">
            <p className="rv2-sectionLabel">03 / OUR CAPABILITIES</p>
            <h2>One technology<br /><em>ecosystem.</em></h2>
            <p className="rv2-lead">AI is one part of what Reylix builds. All six existing services remain.</p>
            <div className="rv2-capabilityGrid">
              {INFRASTRUCTURE.map((cap,i) => (
                <article key={cap.name} className="rv2-capability">
                  <span className="rv2-index">{String(i+1).padStart(2,'0')}</span>
                  <h3>{cap.name}</h3><p>{cap.body}</p>
                  <Link className="rv2-capabilityAction" href={`/contact?goal=${encodeURIComponent(cap.name)}`}>Discuss this service ↗</Link>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="rv2-section rv2-outro">
          <div className="rv2-wrap">
            <p className="rv2-sectionLabel">04 / LET&apos;S CONNECT</p>
            <h2>Your next customer<br /><em>starts with a better system.</em></h2>
            <p className="rv2-lead">Tell us what you want to build. We’ll connect your inquiry to the right team, whether you need acquisition, automation, websites or sales systems.</p>
            <div className="rv2-actions">
              <Link href="/contact" className="rv2-button rv2-primary">Discuss Your Project ↗</Link>
              <Link href="/become-a-partner" className="rv2-button rv2-secondary">Become a Publisher ↗</Link>
            </div>
          </div>
        </section>
      </main>
      <footer className="rv2-footer">
        <div className="rv2-wrap">
          <strong className="rv2-logo">REYLI<span>X</span></strong>
          <nav aria-label="Footer">
            <Link href="/products">Products</Link><Link href="/for-clients">Clients</Link>
            <Link href="/for-publishers">Publishers</Link><Link href="/about">About</Link>
            <Link href="/contact">Contact</Link><Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </nav>
          <small>Non-production preview • Current website unchanged</small>
        </div>
      </footer>
    </div>
  );
}
