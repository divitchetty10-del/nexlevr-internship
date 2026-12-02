'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Aperture, Sparkles, BookOpen, ShieldCheck, MessageCircle, LoaderCircle, RotateCcw, Send } from 'lucide-react';
import faq from '../data/faq.json';
import { validateQuestion } from '../lib/matching.mjs';

const suggestions = ['Can I use AI to build my projects?', 'What do I submit after a quest?', 'What goes in my prompt log?', 'Is a paid job guaranteed?'];
export default function Home() {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const worker = useRef(null);
  const active = useRef(0);
  const timer = useRef(null);
  const input = useRef(null);
  useEffect(() => () => { worker.current?.terminate(); clearTimeout(timer.current); }, []);

  function getWorker() {
    if (!worker.current) {
      worker.current = new Worker(new URL('./helper.worker.js', import.meta.url));
      worker.current.onmessage = ({ data }) => {
        if (data.type === 'progress') { setProgress(data.message); return; }
        if (data.requestId !== active.current) return;
        clearTimeout(timer.current); setBusy(false); setProgress('');
        if (data.type === 'result') setMessages(current => [...current, { role: 'assistant', text: data.answer, source: data.source }]);
        else { setError(data.message); worker.current?.terminate(); worker.current = null; }
      };
      worker.current.onerror = () => {
        clearTimeout(timer.current); setBusy(false); setProgress(''); setError('The AI worker stopped. Please retry or open the FAQ.');
        worker.current?.terminate(); worker.current = null;
      };
    }
    return worker.current;
  }
  function ask(event) {
    event.preventDefault(); if (busy) return;
    let clean; try { clean = validateQuestion(question); } catch (err) { setError(err.message); return; }
    setError(''); setBusy(true); setProgress('Starting browser AI…');
    setMessages(current => [...current.slice(-18), { role: 'user', text: clean }]);
    const requestId = ++active.current;
    try { getWorker().postMessage({ requestId, question: clean }); }
    catch { setBusy(false); setError('This browser could not start the AI model. Open the FAQ or try a recent Chrome or Edge browser.'); return; }
    timer.current = setTimeout(() => { worker.current?.terminate(); worker.current = null; setBusy(false); setProgress(''); setError('Loading took too long. Retry on a stable connection or read the FAQ.'); }, 180000);
  }
  function choose(value) { setQuestion(value); setError(''); input.current?.focus(); }
  function clear() { setMessages([]); setQuestion(''); setError(''); input.current?.focus(); }

  return <><header><Link href="/" className="brand"><Aperture size={28}/><span>NEXLEVR<span className="red">.</span></span></Link><nav><Link href="/faq">Read the FAQ</Link><a href="/faq.txt" download>Download FAQ</a></nav></header>
    <main className="helper-layout"><section className="intro"><span className="eyebrow">YOUR INTERNSHIP, A LITTLE CLEARER</span><h1>Less guessing.<br/><span className="red">More building.</span></h1><p className="lede">Questions about your next move? Find an answer in the internship FAQ.</p><div className="intro-points"><p><BookOpen size={20}/> Answers tied to a written source</p><p><ShieldCheck size={20}/> Questions stay in your browser</p><p><Sparkles size={20}/> Real AI matching, no paid API</p></div><aside><strong>A helper, not an official policy source.</strong><p>Built by Divit Chetty from the quest instructions shared in this internship. It returns the FAQ’s wording and says when it cannot find a reliable match.</p></aside><Link className="faq-link" href="/faq">Explore all {faq.entries.length} FAQ entries</Link></section>
      <section className="chat-card" aria-label="AI internship helper"><div className="chat-top"><div className="assistant-icon"><Sparkles size={22}/></div><div><h2>Internship helper</h2><span>Browser AI · FAQ answers</span></div><button aria-label="Clear conversation" className="icon-button" disabled={busy || !messages.length} onClick={clear}><RotateCcw size={18}/></button></div>
        <div className="conversation" role="log" aria-label="Questions and answers" aria-live="polite">{!messages.length ? <div className="welcome"><MessageCircle size={35}/><h3>What’s on your mind?</h3><p>Ask about a quest, submission steps, or using AI. Start with a suggestion below.</p><div className="suggestions">{suggestions.map(value => <button key={value} onClick={() => choose(value)}>{value}</button>)}</div></div> : messages.map((message, index) => <article className={'message ' + message.role} key={index}><span className="message-label">{message.role === 'user' ? 'YOU' : 'FAQ HELPER'}</span><p>{message.text}</p>{message.source && <Link className="source-link" href={'/faq#' + message.source.id}><BookOpen size={14}/>{message.source.question}</Link>}</article>)}{busy && <div className="loading" role="status"><LoaderCircle size={17} className="spin"/><span>{progress}</span></div>}</div>
        <form onSubmit={ask}><label htmlFor="question">Ask about the internship</label><textarea ref={input} id="question" value={question} onChange={event => setQuestion(event.target.value)} maxLength={500} required minLength={3} rows={2} placeholder="e.g. What do I need for the certificate lookup quest?" disabled={busy}/><div className="composer-bottom"><span>{question.length}/500 · One question at a time</span><button className="primary" disabled={busy || question.trim().length < 3} type="submit"><Send size={16}/>{busy ? 'Working…' : 'Ask helper'}</button></div>{error && <p className="error" role="alert">{error}</p>}</form>
        <p className="model-note">First question downloads a small AI model from Hugging Face and its runtime. Loading may take a minute. Your questions are processed on this device. Each question is matched independently.</p>
      </section>
    </main><footer><span>Level 2 · Quest 3</span><span>AI-assisted project by Divit Chetty</span><Link href="/faq">Read or download the source FAQ</Link></footer></>;
}
