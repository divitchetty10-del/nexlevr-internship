import Footer from '../components/Footer';

export default function Home() {
  return <div id="top" className="flex min-h-svh flex-col">
    <main className="mx-auto flex w-full max-w-[1400px] flex-1 items-center justify-between gap-5 px-6 py-10 sm:px-10">
      <h1 className="text-xs font-semibold uppercase tracking-[.18em]">Nexlevr <span className="text-stone-500">/ Footer recreation</span></h1>
      <a href="https://www.nexlevr.app/" className="text-sm underline decoration-stone-400 underline-offset-4 hover:text-red-600">Original site ↗</a>
    </main>
    <Footer />
  </div>;
}
