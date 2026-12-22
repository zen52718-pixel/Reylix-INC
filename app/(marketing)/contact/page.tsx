import { pageMetadata } from '@/components/marketing/seo';
import { ContactPageExperience } from '@/components/reylix2/ExperiencePages';
export default function Contact(){return <ContactPageExperience/>;}

export const metadata = pageMetadata({ path: '/contact', title: 'Contact Reylix', description: 'Talk with Reylix INC about customer acquisition, software development, websites, AI automation and growth systems.' });
