import { Instagram, Linkedin, Mail, ArrowUp, MessageCircle } from 'lucide-react';

const socials = [
  { label: 'Instagram', href: 'https://www.instagram.com/nexlevr/', Icon: Instagram },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/company/103313540/', Icon: Linkedin },
  { label: 'WhatsApp', href: 'https://wa.me/917603914829?text=Hi%20NexLevr', Icon: MessageCircle },
  { label: 'Email', href: 'mailto:nexlevr@janeeshp.com', Icon: Mail },
];
const legal = [ ['About', 'about'], ['Cookie Policy', 'cookie-policy'], ['Privacy Policy', 'privacy-policy'], ['Terms of Service', 'terms-of-service'] ];

export default function Footer() {
  return <footer className="footer-surface px-5 pb-2 pt-12 sm:px-8 sm:pt-16">
    <div className="footer-panel mx-auto grid max-w-[1400px] items-center gap-8 rounded-[32px] px-6 py-10 sm:rounded-[40px] sm:px-14 sm:py-12 lg:grid-cols-2 lg:gap-12 lg:px-16 lg:py-16">
      <div className="order-2 text-center sm:text-left lg:order-1">
        <p className="mx-auto max-w-[460px] text-[clamp(26px,2.8vw,40px)] font-bold leading-[1.07] tracking-[-.045em] sm:mx-0">We turn AI into <span className="text-[#ff4b5a]">business advantage.</span></p>
        <p className="mt-6 flex items-center justify-center gap-3 text-[17px] text-[#625d56] sm:justify-start">
          <span aria-hidden="true" className="relative flex size-2.5"><span className="absolute inset-0 rounded-full bg-[#ff4b5a] opacity-50 motion-safe:animate-ping"/><span className="status-dot relative size-2.5 rounded-full bg-[#ff4b5a]"/></span>
          Taking on new projects
        </p>
        <ul aria-label="Social links" className="mt-6 flex justify-center gap-4 sm:justify-start">
          {socials.map(({ label, href, Icon }) => <li key={label}><a aria-label={label} href={href} {...(href.startsWith('https:') ? {target:'_blank', rel:'noopener noreferrer'} : {})} className="social-link grid size-12 place-items-center rounded-[14px] bg-white text-[#ad383d] transition duration-200 hover:-translate-y-1 hover:bg-[#e5322b] hover:text-white sm:size-[52px]"><Icon size={20} strokeWidth={1.7}/></a></li>)}
        </ul>
        <nav aria-label="Company and legal" className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 text-sm text-[#736b63]">
          {legal.map(([label, path]) => <a key={path} href={`https://www.nexlevr.app/${path}`} className="w-fit justify-self-center transition hover:text-[#c83232] sm:justify-self-start">{label}</a>)}
        </nav>
      </div>
      <div className="symbol-glow order-1 flex justify-center lg:order-2">
        <img src="/nexlevr-symbol.png" width="1254" height="1254" alt="Nexlevr anchor emblem" className="h-auto w-[190px] object-contain sm:w-[260px] lg:w-[330px]" />
      </div>
    </div>
    <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 py-6 text-xs text-[#625d56] sm:text-sm">
      <p>© 2026 Nexlevr<span className="hidden sm:inline">. Building what’s next.</span></p>
      <a href="#top" className="group flex min-h-11 items-center gap-2 hover:text-[#c83232]">Back to top <ArrowUp aria-hidden="true" size={14} className="transition-transform group-hover:-translate-y-1"/></a>
    </div>
  </footer>;
}
