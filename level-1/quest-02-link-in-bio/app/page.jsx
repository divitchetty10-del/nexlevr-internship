import { Globe, Instagram, Linkedin, Github, MessageCircle } from 'lucide-react';

const links = [
  { title: 'Explore Nexlevr', detail: 'Ideas. Products. Business advantage.', href: 'https://www.nexlevr.app/', Icon: Globe, featured: true },
  { title: 'WhatsApp channel', detail: 'Stay connected with the community', href: 'https://whatsapp.com/channel/0029VagpP7n6RGJARH1bEJ2Z', Icon: MessageCircle },
  { title: 'Instagram', detail: 'Follow @nexlevr', href: 'https://www.instagram.com/nexlevr/', Icon: Instagram },
  { title: 'LinkedIn', detail: 'Connect with Nexlevr', href: 'https://www.linkedin.com/company/103313540/', Icon: Linkedin },
  { title: 'GitHub', detail: 'Explore the code behind the ideas', href: 'https://github.com/Nexlevr', Icon: Github },
];

export default function Home() {
  return <main className="relative isolate min-h-svh overflow-hidden px-5 py-8 sm:px-8 sm:py-12">
    <div aria-hidden="true" className="ambient" />
    <div className="mx-auto max-w-[560px]">
      <header className="text-center">
        <div className="mx-auto flex size-24 items-center justify-center rounded-[28px] border border-white/10 bg-[#141414] shadow-[0_0_70px_-16px_#ef3434] sm:size-28">
          <img src="/nexlevr-symbol.png" alt="Nexlevr emblem" width="1254" height="1254" className="size-24 object-contain sm:size-28" />
        </div>
        <p className="mt-6 text-sm font-bold uppercase tracking-[.32em] text-[#ff6262]">Nexlevr</p>
        <h1 className="mt-3 text-[clamp(2.5rem,8vw,3.8rem)] font-black leading-[.98] tracking-[-.065em]">Your next move.<br/><span className="text-[#ff4545]">Starts here.</span></h1>
        <p className="mx-auto mt-5 max-w-[330px] text-base leading-relaxed text-[#aaa6a6]">One place to explore, connect<br className="hidden sm:block"/> and build with Nexlevr.</p>
      </header>
      <nav aria-label="Nexlevr links" className="mt-9">
        <ul className="space-y-3">
          {links.map(({ title, detail, href, Icon, featured }) => <li key={title}>
            <a href={href} target="_blank" rel="noopener noreferrer" className={`link-card group flex min-h-[88px] items-center gap-4 rounded-2xl border px-5 py-4 sm:px-6 ${featured ? 'featured border-[#ff4545] bg-[#ed3434] text-white' : 'border-white/10 bg-[#171717] text-[#f4f0ed]'}`}>
              <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${featured ? 'bg-black/15' : 'bg-white/5 text-[#ff6262]'}`}><Icon size={23} strokeWidth={1.7} aria-hidden="true" /></span>
              <span className="min-w-0"><span className="block text-lg font-bold tracking-[-.025em]">{title}</span><span className={`mt-1 block text-sm leading-snug ${featured ? 'text-white/90' : 'text-[#aaa6a6]'}`}>{detail}</span></span>
              <span className={`ml-auto hidden text-[12px] font-semibold uppercase tracking-wider sm:block ${featured ? 'text-white/80' : 'text-[#777]'}`}>Visit</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>)}
        </ul>
      </nav>
      <footer className="mt-8 text-center">
        <p className="text-sm font-semibold tracking-[-.02em] text-[#b7b1ad]">Building what’s next.</p>
        <p className="mt-3 text-xs leading-relaxed text-[#817b78]">An internship project by Divit Chetty.<br/>Links lead to Nexlevr’s official channels.</p>
      </footer>
    </div>
  </main>;
}
