import './globals.css';
export const metadata = {
  title: 'Nexlevr | Certificate Lookup Demo',
  description: 'A certificate verification learning project. Check a sample ID against a server-side JSON registry.',
  robots: { index: false, follow: false }
};
export default function Layout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
