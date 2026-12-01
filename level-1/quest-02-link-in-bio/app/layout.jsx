import './globals.css';

export const metadata = {
  title: 'Nexlevr — Every connection starts here',
  description: 'Explore Nexlevr: website, WhatsApp channel, Instagram, LinkedIn and GitHub. An internship link-in-bio project.',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
