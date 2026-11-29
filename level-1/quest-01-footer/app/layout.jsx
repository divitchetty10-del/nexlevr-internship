import './globals.css';

export const metadata = {
  title: 'Nexlevr Footer — Quest 1',
  description: 'An educational recreation of the Nexlevr footer, built with Next.js and Tailwind CSS.',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
