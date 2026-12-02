import Link from 'next/link';
import faq from '../../data/faq.json';
export default function FAQ() {
  return <main className="faq-page"><Link href="/" className="back-link">Back to helper</Link><span className="eyebrow">THE HELPER’S KNOWLEDGE SOURCE</span><h1>One short FAQ.<br/><span className="red">Every answer, traceable.</span></h1><p className="muted">{faq.scope}</p><p className="hint">Updated {faq.updated} · {faq.entries.length} entries</p><div className="faq-entries">{faq.entries.map(entry => <article id={entry.id} key={entry.id}><span className="eyebrow">{entry.category}</span><h2>{entry.question}</h2><p>{entry.answer}</p><small>Source: {entry.source}</small></article>)}</div><a href="/faq.txt" download>Download the FAQ as a text document</a></main>;
}
