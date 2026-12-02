import { pipeline, env } from '@huggingface/transformers';
import faq from '../data/faq.json';
import { MODEL, UNKNOWN, validateQuestion, rankMatches } from '../lib/matching.mjs';

env.allowLocalModels = false;
env.backends.onnx.wasm.numThreads = 1;
let ready;
async function initialize() {
  if (!ready) ready = (async () => {
    self.postMessage({ type: 'progress', message: 'Downloading the browser AI model. First use can take a minute…' });
    const extractor = await pipeline('feature-extraction', MODEL, {
      device: 'wasm', dtype: 'q8',
      progress_callback: info => {
        if (info.status === 'progress' && info.file?.endsWith('.onnx')) self.postMessage({ type: 'progress', message: `Downloading AI model: ${Math.round(info.progress || 0)}%` });
      }
    });
    self.postMessage({ type: 'progress', message: 'Reading the FAQ…' });
    const embeddings = await extractor(faq.entries.map(entry => entry.question), { pooling: 'mean', normalize: true });
    return { extractor, vectors: embeddings.tolist() };
  })().catch(error => { ready = undefined; throw error; });
  return ready;
}
self.addEventListener('message', async event => {
  const { requestId, question } = event.data;
  try {
    const clean = validateQuestion(question);
    const { extractor, vectors } = await initialize();
    self.postMessage({ type: 'progress', message: 'Finding the relevant FAQ answer…' });
    const output = await extractor(clean, { pooling: 'mean', normalize: true });
    const entry = rankMatches(output.tolist()[0], vectors, faq.entries);
    self.postMessage({ type: 'result', requestId, answer: entry?.answer || UNKNOWN, source: entry ? { id: entry.id, question: entry.question, reference: entry.source } : null });
  } catch (error) {
    console.error('Browser AI initialization failed:', error instanceof Error ? error.message : 'Unknown model error');
    self.postMessage({ type: 'error', requestId, message: 'The browser AI could not load or run. Check your connection and retry, or read the FAQ below. A recent Chrome or Edge browser is recommended.' });
  }
});
