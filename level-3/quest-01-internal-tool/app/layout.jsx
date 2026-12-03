import "./globals.css";
export const metadata = {
  title: "Nexlevr | Intern Hub",
  description: "Submit your work. Get feedback. See your progress.",
  robots: { index: false, follow: false },
};
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
