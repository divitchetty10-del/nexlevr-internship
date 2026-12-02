# AI helper for the internship — Level 2, Quest 3

A Nexlevr-themed FAQ assistant using a real browser-side transformer model. No paid API, card, account, database, or API key is required.

## How it works

The browser downloads the quantized `onnx-community/all-MiniLM-L6-v2-ONNX` model through Hugging Face Transformers.js. A Web Worker computes normalized sentence embeddings for the FAQ questions and the user's question, compares their similarity, and returns the matching FAQ answer verbatim with a source link. Weak or ambiguous matches get an explicit unknown response. This is AI-powered semantic retrieval, not a generative chatbot. It does not invent new wording or follow conversation history.

The app is built with Next.js, React and Tailwind. Model inference runs using WebAssembly on the visitor's device. Questions are not sent to a model API or saved by this application. The model and runtime are downloaded from external hosts, which receive ordinary asset requests. Initial loading depends on connection and device speed; compatible browser caches can make later use faster.

## FAQ deliverable

- `data/faq.json`: the single source used by the helper and `/faq` page.
- `/faq`: readable FAQ with an anchor for each cited answer.
- `public/faq.txt`: downloadable text document for submission.

The FAQ was written from the quest cards and submission panel supplied by the participant, not claimed as an official Nexlevr policy. Its source notes distinguish quest requirements from this repository's implementation choices. Pay, deadlines, eligibility, duration, job guarantees and certificate issuance are not established by the supplied material.

## Run

Open this folder in IntelliJ, run `npm install`, then `npm run dev` and visit http://localhost:3000. No environment variables are needed. Run `npm test` and `npm run build` to check the code. Use a recent browser with WebAssembly; Chrome or Edge is recommended. Internet access is needed for the first model download.

Vercel root: `level-2/quest-03-ai-helper`.

## Demo questions

- What should I send when I finish a quest?
- What goes in my prompt log?
- Can AI help me build the projects?
- Is a paid job guaranteed?
- What is the capital of France? (not in the FAQ)

Each question is matched independently. Similarity matching is imperfect: it can abstain on a relevant paraphrase or retrieve the wrong entry. Users can inspect the cited FAQ and should confirm official requirements with Nexlevr. The app provides loading, retry, failure and unknown-answer states; it does not pretend to have an AI answer if model loading fails.

Built by Divit Chetty with AI assistance from Codex.
