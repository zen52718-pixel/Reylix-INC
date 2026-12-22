import { pageMetadata } from '@/components/marketing/seo';
import { notFound } from 'next/navigation';
import { VERTICALS } from '@/components/marketing/content';
import { IndustryDetailPage } from '@/components/reylix2/ExperiencePages';
export function generateStaticParams(){return VERTICALS.map(v=>({slug:v.slug}));}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const v=VERTICALS.find(x=>x.slug===slug);
 return v ? pageMetadata({path:`/industries/${slug}`,title:`${v.name} Customer Acquisition Systems`,description:v.detail}) : {title:'Not found'};
}
export default async function Industry({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;if(!VERTICALS.some(v=>v.slug===slug))notFound();return <IndustryDetailPage slug={slug}/>;
}
