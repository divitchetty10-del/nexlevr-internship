'use client';
import { useRef, useState } from 'react';
import { Aperture, BadgeCheck, Search, ShieldCheck, FileCheck2, CircleX, LoaderCircle } from 'lucide-react';

export default function Home() {
  const [id, setId] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const input = useRef(null);

  async function verify(event) {
    event.preventDefault();
    setBusy(true); setResult(null); setError('');
    try {
      const response = await fetch('/api/verify?id=' + encodeURIComponent(id.trim()), { cache: 'no-store' });
      const data = await response.json();
      if (response.status === 404) setResult({ missing: true, id: data.id });
      else if (!response.ok) setError(data.error || 'Verification is unavailable. Please try again.');
      else setResult(data.certificate);
    } catch { setError('Could not connect. Check your connection and try again.'); }
    finally { setBusy(false); }
  }
  function reset() { setId(''); setResult(null); setError(''); input.current?.focus(); }
  function example(value) { setId(value); setResult(null); setError(''); input.current?.focus(); }

  return <>
    <header><a className="brand" href="/"><Aperture size={28}/><span>NEXLEVR<span className="red">.</span></span></a><span className="header-label"><ShieldCheck size={16}/> Certificate lookup</span></header>
    <main>
      <section className="hero">
        <span className="eyebrow"><span className="square"/> TRUST STARTS WITH A CHECK</span>
        <h1>A record.<br/> A name.<br/> <span className="red">A match.</span></h1>
        <p className="intro">Check a certificate ID and see the record behind it. Simple, clear, and one search away.</p>
        <div className="steps"><div><Search size={19}/><span>Enter the certificate ID</span></div><div><FileCheck2 size={19}/><span>We check the sample registry</span></div><div><BadgeCheck size={19}/><span>See a match or a clear rejection</span></div></div>
        <aside className="demo-note"><strong>Built for learning.</strong><p>This is an internship project by Divit Chetty. All names and certificates are fictional. To verify an official certificate, visit <a href="https://www.nexlevr.app/verify" target="_blank" rel="noopener noreferrer">Nexlevr’s official verifier</a>.</p></aside>
      </section>
      <section className="lookup-panel" aria-label="Certificate lookup">
        <div className="panel-top"><span className="eyebrow">CERTIFICATE REGISTRY</span><span className="badge">DEMO</span></div>
        <div className="seal"><FileCheck2 size={31}/></div>
        <h2>Check a certificate.</h2><p className="muted">Enter the full ID to find its sample record.</p>
        <form onSubmit={verify}>
          <label htmlFor="certificate-id">Certificate ID</label>
          <div className="input-row"><input ref={input} id="certificate-id" name="id" value={id} onChange={event => { setId(event.target.value); setResult(null); setError(''); }} placeholder="e.g. DEMO-2026-001" required maxLength={64} autoComplete="off" spellCheck={false} disabled={busy} aria-describedby="id-help"/><button className="primary" type="submit" disabled={busy}>{busy ? <><LoaderCircle className="spin" size={18}/> Checking</> : <><Search size={18}/> Verify</>}</button></div>
          <p className="hint" id="id-help">IDs are case-insensitive. Spaces at the ends are ignored.</p>
        </form>
        <div className="examples"><span>Try a sample</span><button disabled={busy} onClick={() => example('DEMO-2026-001')}>Valid ID</button><button disabled={busy} onClick={() => example('DEMO-2026-999')}>Unknown ID</button></div>
        <div aria-live="polite" aria-atomic="true" className="result-area">
          {busy && <p className="loading">Checking the registry…</p>}
          {error && <div className="error" role="alert"><CircleX size={20}/><p>{error}</p></div>}
          {!busy && result?.missing && <div className="not-found"><CircleX size={29}/><h3>Certificate not found.</h3><p>No sample record matches <code>{result.id}</code>. Check the ID and try again.</p><button className="text-button" onClick={reset}>Check another ID</button></div>}
          {!busy && result && !result.missing && <article className="certificate"><div className="match-heading"><BadgeCheck size={22}/><span>Match found in demo registry</span></div><span className="eyebrow">ISSUED TO</span><h3>{result.recipient}</h3><p className="program">{result.program}</p><dl><div><dt>Certificate ID</dt><dd><code>{result.id}</code></dd></div><div><dt>Level</dt><dd>{result.level}</dd></div><div><dt>Issue date</dt><dd>{new Date(result.issuedOn + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}</dd></div><div><dt>Registry</dt><dd>{result.issuer}</dd></div></dl><p className="sample-only">Sample record only · Not an official credential</p><button className="text-button" onClick={reset}>Check another ID</button></article>}
          {!busy && !result && !error && <div className="idle"><ShieldCheck size={22}/><p>Your lookup result will appear here.</p></div>}
        </div>
        <div className="panel-bottom"><ShieldCheck size={14}/><span>No sign-in needed. Only the matching record is returned.</span></div>
      </section>
    </main>
    <footer><span>Learning by building.</span><span>Level 2 · Quest 2 — Certificate lookup</span><a href="https://github.com/divitchetty10-del/nexlevr-internship/tree/main/level-2/quest-02-certificate-lookup" target="_blank" rel="noopener noreferrer">View source on GitHub</a></footer>
  </>;
}
