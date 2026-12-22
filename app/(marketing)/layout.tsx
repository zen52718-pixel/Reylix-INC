import { SiteMotion } from '@/components/reylix2/SiteMotion';
import { ChromeHeader,ChromeFooter } from '@/components/reylix2/Chrome';
export default function MarketingLayout({children}:{children:React.ReactNode}){
 return <div className='ry2'><div className='ry2-site-progress' aria-hidden='true'/><SiteMotion/><a className='ry2-skip' href='#main'>Skip to content</a><ChromeHeader/><main id='main'>{children}</main><ChromeFooter/></div>;
}
