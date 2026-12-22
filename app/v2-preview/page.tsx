import type { Metadata } from 'next';
import { HomeExperience } from '@/components/reylix2/HomeExperience';
import { ChromeHeader, ChromeFooter } from '@/components/reylix2/Chrome';
export const metadata:Metadata={title:'Reylix 2.0 — Private Design Preview',robots:{index:false,follow:false,nocache:true}};
export default function Preview(){return <div className='ry2'><ChromeHeader/><main id='main'><HomeExperience/></main><ChromeFooter/></div>}
