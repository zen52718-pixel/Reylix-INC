import { PageIntro } from '@/components/reylix2/Chrome';
const YEAR = new Date().getFullYear();
/** Consistent presentation only; approved legal copy stays verbatim. */
export function LegalPage({title,sections}:{title:string;sections:readonly [string,string][]}) {
  return <>
    <PageIntro index="08" label="LEGAL & TRANSPARENCY" title={title} description="Clear information about how the Reylix website works, how we process enquiries, and the terms that apply."/>
    <section className="ry2-section ry2-legal-area"><div className="ry2-container ry2-legal-layout">
      <aside className="ry2-legal-aside"><span>REYLIX INC / DOCUMENTS</span><p>Last updated {YEAR}</p><nav aria-label="On this page">{sections.map(([heading],i)=><a key={heading} href={`#legal-section-${i+1}`}>{String(i+1).padStart(2,'0')} / {heading}</a>)}</nav></aside>
      <div className="ry2-legal-content">{sections.map(([heading,body],i)=><article id={`legal-section-${i+1}`} key={heading}><span>{String(i+1).padStart(2,'0')} / {title.toUpperCase()}</span><h2>{heading}</h2><p>{body}</p></article>)}</div>
    </div></section>
  </>;
}
