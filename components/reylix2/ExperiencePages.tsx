import Link from 'next/link';
import { VERTICALS, INFRASTRUCTURE, ADDRESS_LINES, CONTACT_EMAIL, PUBLISHER_EMAIL } from '@/components/marketing/content';
import { ContactForm } from '@/components/marketing/ContactForm';
import { PartnerForm } from '@/components/marketing/PartnerForm';
import { Action, Eyebrow, PageIntro, SectionTitle } from './Chrome';

const benefitTexts = [
  ['Define the opportunity','Start with the buyer, the problem and what a qualified conversation looks like.'],
  ['Connect the infrastructure','The web experience, acquisition channels, CRM and automation are planned together.'],
  ['Operate and improve','Review the signals that matter and keep improving the journey.'],
];
const capabilities:Record<string,{detail:string;features:string[];index:string}> = {
  'AI':{index:'01',detail:'Practical intelligence integrated into the work itself — from qualification and information processing to more responsive operations.',features:['AI-enabled workflows','Information enrichment','Decision support','Conversational interfaces']},
  'Automation':{index:'02',detail:'Reduce repetitive work and connect the moments between inquiry, action and follow-up without losing the human handoff.',features:['Workflow orchestration','Integrations','Follow-up sequences','Operational alerts']},
  'CRM':{index:'03',detail:'Make every customer interaction easier to follow by keeping the pipeline, activities and next actions connected.',features:['Pipeline architecture','Contact lifecycle','Sales visibility','Team reporting']},
  'Websites':{index:'04',detail:'Digital experiences that explain your offer clearly, convert interest into conversation and fit the systems behind them.',features:['Experience design','Development','Conversion architecture','Mobile performance']},
  'Paid Acquisition':{index:'05',detail:'Build customer acquisition journeys where channel execution, landing experiences and qualification work together.',features:['Channel planning','Campaign infrastructure','Landing experiences','Measurement']},
  'Sales Systems':{index:'06',detail:'Connect qualified demand to the people and process responsible for turning an opportunity into a customer.',features:['Lead qualification','Handoff workflows','Sales follow-up','Reporting']},
};

function InfoBanner({label,title,copy,href,button}:{label:string;title:string;copy:string;href:string;button:string}){return <section className="ry2-section ry2-mid-cta"><div className="ry2-container ry2-mid-inner"><div><Eyebrow>{label}</Eyebrow><h2>{title}</h2><p>{copy}</p></div><Action href={href}>{button}</Action></div></section>}
export function CapabilitiesPage(){return <>
  <PageIntro index="01" label="CONNECTED CAPABILITIES" title="One partner." emphasis="Many possibilities." description="Software, digital acquisition, AI and operational systems designed to work together — not an endless stack of disconnected tools." cta={{href:'/contact',label:'Talk about your project'}}/>
  <section className="ry2-section ry2-service-overview"><div className="ry2-container"><SectionTitle eyebrow="OUR EXPERTISE" headline="Six capabilities." accent="One ecosystem." description="Each capability solves a different part of the growth equation. The real value happens when they connect."/><div className="ry2-service-list">{INFRASTRUCTURE.map(item=>{const d=capabilities[item.name];return <article className="ry2-service-row" id={item.name.toLowerCase().replace(/\s+/g,'-')} key={item.name}><div className="ry2-service-index">{d?.index} / <span>06</span></div><div className="ry2-service-main"><h3>{item.name}</h3><p>{d?.detail??item.body}</p><Link href={`/contact?goal=${encodeURIComponent(item.name)}`}>Discuss this capability <span>↗</span></Link></div><div className="ry2-service-visual" aria-hidden="true"><span>{({'AI':'✦','Automation':'⌘','CRM':'▣','Websites':'◈','Paid Acquisition':'↗','Sales Systems':'◎'} as Record<string,string>)[item.name]??'✧'}</span><i/></div><div className="ry2-service-tags">{d?.features.map(f=><span key={f}>{f}</span>)}</div></article>})}</div></div></section>
  <InfoBanner label="BEYOND INDIVIDUAL TOOLS" title="The system matters more than the parts." copy="Explore how Reylix combines services into a practical plan around your business." href="/for-clients" button="Explore our approach"/>
</>}

export function IndustriesPage(){return <>
  <PageIntro index="02" label="INDUSTRIES" title="Every market has" emphasis="its own momentum." description="A proven way of thinking, adapted to the realities of each industry. We design acquisition systems around the way people actually decide." cta={{href:'/contact',label:'Find your fit'}}/>
  <section className="ry2-section ry2-industry-index"><div className="ry2-container"><SectionTitle eyebrow="INDUSTRIES WE WORK WITH" headline="Know the market." accent="Build the system."/><div className="ry2-industry-rows">{VERTICALS.map((v,i)=><Link key={v.slug} href={`/industries/${v.slug}`} className="ry2-industry-row"><span>{String(i+1).padStart(2,'0')}</span><h3>{v.name}</h3><p>{v.detail}</p><b>↗</b></Link>)}</div></div></section>
  <InfoBanner label="CUSTOM-BUILT, NOT COPY-PASTED" title="Different goals demand different systems." copy="Tell us your market, your growth challenge and what a qualified opportunity means to you." href="/contact" button="Discuss your industry"/>
</>}

const verticalFocus:Record<string,string[]> = {
  'real-estate':['Buyer and seller inquiry journeys','Pipeline visibility for longer decisions','Follow-up workflows that keep momentum'],
  'home-services':['Timely inquiry handling','Booking and dispatch handoffs','Service-area and qualification workflows'],
  'legal':['High-intent intake experiences','Qualification and response workflows','Careful handoffs with appropriate compliance review'],
  'insurance':['Customer education journeys','Coverage-related qualification','Clear handoff between inquiry and agent'],
  'healthcare':['Trust-centered digital experiences','Inquiry routing and scheduling support','Human-first communications and privacy-aware design'],
};
export function IndustryDetailPage({slug}:{slug:string}){const v=VERTICALS.find(x=>x.slug===slug);if(!v)return null;const focus=verticalFocus[slug]??[];return <>
  <PageIntro index="02" label={`INDUSTRIES / ${v.name.toUpperCase()}`} title={v.name+' systems'} emphasis="built around people." description={v.detail} cta={{href:`/contact?industry=${encodeURIComponent(v.name)}`,label:`Discuss ${v.name}`}} waves={slug}/>
  <section className="ry2-section ry2-detail-section"><div className="ry2-container ry2-detail-layout"><div><Eyebrow>THE CHALLENGE</Eyebrow><h2>Every inquiry<br/>has a <em>journey.</em></h2><p>What happens after someone responds matters just as much as the first click. We design the experience around your team, your audience and the decisions that need to happen.</p></div><div className="ry2-detail-points">{focus.map((x,i)=><article key={x}><span>0{i+1}</span><h3>{x}</h3><p>Designed as a connected part of acquisition, qualification, conversion and follow-up.</p></article>)}</div></div></section>
  <InfoBanner label={`LET'S TALK ${v.name.toUpperCase()}`} title="Your business deserves a system built for its market." copy="Share the problems you are trying to solve and we’ll explore the right approach." href={`/contact?industry=${encodeURIComponent(v.name)}`} button="Start the conversation"/>
</>}

export function AboutPage(){return <>
  <PageIntro index="03" label="ABOUT REYLIX" title="Engineers of" emphasis="better growth." description="Reylix INC builds and operates connected customer acquisition systems. Strategy, software and execution — one coordinated approach." cta={{href:'/contact',label:'Meet the team'}}/>
  <section className="ry2-section ry2-about-statement"><div className="ry2-container ry2-two-column"><div><Eyebrow>WHAT WE BELIEVE</Eyebrow><h2>Less friction.<br/><em>More forward.</em></h2></div><div><p className="ry2-large-p">Businesses don&apos;t need more fragmented dashboards, campaigns and tools. They need clarity about how customers arrive, what happens next, and who owns the next action.</p><p>That’s why our work connects customer acquisition, websites, automation, software and operational follow-up — creating systems that are easier to run, understand and improve.</p></div></div></section>
  <section className="ry2-section ry2-values"><div className="ry2-container"><SectionTitle eyebrow="THE REYLIX APPROACH" headline="Built on three" accent="principles."/><div className="ry2-values-grid">{benefitTexts.map(([title,body],i)=><article key={title}><span>0{i+1}</span><h3>{title}</h3><p>{body}</p></article>)}</div></div></section>
  <section className="ry2-section ry2-about-signature"><div className="ry2-container"><Eyebrow>THE WORK</Eyebrow><h2>For companies building<br/><em>their next chapter.</em></h2><p>From growing service businesses to teams managing complex acquisition operations, Reylix designs connected systems around their goals.</p><div className="ry2-about-steps"><span>DISCOVER</span><i>→</i><span>BUILD</span><i>→</i><span>OPERATE</span><i>→</i><span>IMPROVE</span></div></div></section>
  <InfoBanner label="START WITH A CONVERSATION" title="Have a growth challenge?" copy="Let’s explore what a connected solution could look like for your team." href="/contact" button="Contact Reylix"/>
</>}

export function ClientsPage(){return <>
  <PageIntro index="04" label="FOR BUSINESSES" title="From first click" emphasis="to real customer." description="Your growth infrastructure, designed as one system — website, marketing channels, qualification, automation, CRM and sales follow-up." cta={{href:'/contact',label:'Build my system'}}/>
  <section className="ry2-section ry2-detail-section"><div className="ry2-container"><SectionTitle eyebrow="YOUR CUSTOMER JOURNEY" headline="Every step" accent="connected." description="We map the moments that matter and engineer a smoother route from interest to action."/><div className="ry2-client-journey">{['Attract','Engage','Qualify','Follow up','Convert','Measure'].map((t,i)=><div key={t}><span>0{i+1}</span><strong>{t}</strong><b>↗</b></div>)}</div></div></section>
  <section className="ry2-section ry2-values"><div className="ry2-container"><SectionTitle eyebrow="A MORE CONNECTED WAY" headline="Not another" accent="agency handoff."/><div className="ry2-values-grid">{benefitTexts.map(([title,body],i)=><article key={title}><span>0{i+1}</span><h3>{title}</h3><p>{body}</p></article>)}</div></div></section>
  <InfoBanner label="WORK WITH REYLIX" title="Let&apos;s build something that works together." copy="Tell us where your current process breaks down — and where you want to go next." href="/contact" button="Start a project"/>
</>}

export function PublishersPage(){return <>
  <PageIntro index="05" label="FOR PUBLISHERS" title="Your traffic." emphasis="New opportunities." description="Join a performance-focused publisher network built around transparent attribution, meaningful offers and qualified customer demand." cta={{href:'/become-a-partner',label:'Apply to partner'}}/>
  <section className="ry2-section ry2-detail-section"><div className="ry2-container"><SectionTitle eyebrow="PARTNER JOURNEY" headline="A clear path" accent="from start to scale."/><div className="ry2-client-journey">{['Apply','Get reviewed','Access offers','Promote','Track','Earn'].map((t,i)=><div key={t}><span>0{i+1}</span><strong>{t}</strong><b>↗</b></div>)}</div></div></section>
  <section className="ry2-section ry2-values"><div className="ry2-container"><SectionTitle eyebrow="PARTNERSHIP MODEL" headline="Built around" accent="clarity."/><div className="ry2-values-grid"><article><span>01</span><h3>Clear attribution</h3><p>Track traffic and qualified opportunities back to the originating source.</p></article><article><span>02</span><h3>Relevant offers</h3><p>Explore opportunities across the industries where Reylix operates.</p></article><article><span>03</span><h3>Measured outcomes</h3><p>Performance matters more than noise. Commercial arrangements are agreed before activation.</p></article></div><p className="ry2-compliance-note">Publishers promote approved offers; they do not receive access to a client&apos;s CRM or customer database. All participation is subject to review and applicable requirements.</p></div></section>
  <InfoBanner label="PARTNER WITH US" title="Let&apos;s see whether there's a fit." copy="Tell us about your audience, traffic sources and the markets you serve." href="/become-a-partner" button="Apply to become a publisher"/>
</>}

export function ContactPageExperience(){return <>
  <PageIntro index="06" label="START A CONVERSATION" title="Let&apos;s build" emphasis="what's next." description="Have an acquisition challenge, a software idea or a process worth automating? Tell us the details. We'll take it from there."/>
  <section className="ry2-section ry2-contact-zone"><div className="ry2-container ry2-contact-grid"><div><Eyebrow>CONTACT REYLIX</Eyebrow><h2>Good things start<br/><em>with a conversation.</em></h2><p>Choose the problem you&apos;re trying to solve. We&apos;ll help connect the right capabilities.</p><div className="ry2-contact-lines"><div><strong>GENERAL INQUIRIES</strong><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL} ↗</a></div><div><strong>PUBLISHER INQUIRIES</strong><a href={`mailto:${PUBLISHER_EMAIL}`}>{PUBLISHER_EMAIL} ↗</a></div><div><strong>BASED IN</strong><address>{ADDRESS_LINES.join(', ')}</address></div></div></div><div className="ry2-form-card"><div className="ry2-form-head"><span>01 / PROJECT INQUIRY</span><span>REYLIX INC</span></div><h3>Tell us about your project.</h3><p>Use this form for client, technology and general inquiries.</p><ContactForm/></div></div></section>
</>}
export function PartnerApplicationPage(){return <>
  <PageIntro index="07" label="PARTNER APPLICATION" title="Partner with" emphasis="Reylix." description="Tell us what you publish, where your traffic comes from and how you work. We review every application individually."/>
  <section className="ry2-section ry2-contact-zone"><div className="ry2-container ry2-contact-grid"><div><Eyebrow>WHAT HAPPENS NEXT</Eyebrow><h2>We start with<br/><em>the right fit.</em></h2><p>Our team reviews each application based on audience, channels, offer alignment and operating requirements.</p><div className="ry2-detail-points ry2-application-steps"><article><span>01</span><h3>Share your audience</h3><p>Tell us your traffic sources and primary markets.</p></article><article><span>02</span><h3>Application review</h3><p>We evaluate the information and next steps.</p></article><article><span>03</span><h3>Discuss opportunities</h3><p>If aligned, we follow up about relevant programs.</p></article></div></div><div className="ry2-form-card"><div className="ry2-form-head"><span>02 / PUBLISHER APPLICATION</span><span>REYLIX INC</span></div><h3>Start your application.</h3><p>Only provide business information you are authorized to share.</p><PartnerForm/></div></div></section>
</>}
