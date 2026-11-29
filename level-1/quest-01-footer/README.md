# Nexlevr footer recreation

Quest 1 internship project: one responsive section rebuilt with **Next.js App Router, React and Tailwind CSS v4**.

## Run locally

Install Node.js 20.9 or later, then run:

```sh
npm install
npm run dev
```

Open http://localhost:3000. For a production build run `npm run build`. Next.js exports the static website to `out/`.

## What was rebuilt

The light-mode footer at https://www.nexlevr.app/, referenced on November 29, 2026: warm dotted background, rounded panel, red anchor emblem, availability indicator, social links, company/legal navigation and back-to-top link.

The JSX and styling were written for this exercise. The Nexlevr logo is an original brand asset downloaded from https://www.nexlevr.app/nexlevr_symbol_red_transparent.png. Copy, destinations and branding belong to Nexlevr. This is an educational recreation, not the official website. Icons use lucide-react; WhatsApp is represented by a generic message icon. A system sans-serif font substitutes for the original Satoshi font.

## How it works

- `app/page.jsx` provides a small demo header and renders the reusable footer.
- `components/Footer.jsx` maps social and legal link data into accessible links. It is a server component and needs no client-side state.
- Tailwind utilities provide the layout, spacing, focus/hover behavior and breakpoints. Below 1024px the logo sits above the text; on desktop the panel has two columns. Below 640px the content is centered.
- `app/globals.css` supplies the layered background, shadows and reduced-motion support.
- Social links have accessible labels; external social destinations open with `noopener noreferrer`. Legal links go to the original pages. Back to top uses a native fragment link.
- No forms, analytics, secrets or backend services are required.

## Publish to GitHub and Vercel

1. This quest lives in `level-1/quest-01-footer` in the `nexlevr-internship` repository.
2. In Vercel, import the repository and set the Root Directory to `level-1/quest-01-footer`.
3. Accept the detected Next.js settings and deploy.
4. Submit the GitHub repository URL and the deployed website URL.

The `.openai/hosting.json` file belongs to the optional Sites deployment and is not required by Vercel.

## Verification

The production build passed with Node.js 26.13.1. The rendered page was checked at 375px and 1440px widths without horizontal overflow. The logo loaded and the back-to-top link navigated to the page anchor.

## Open in IntelliJ

Open this quest folder, open the terminal, then run `npm ci` followed by `npm run dev`. Visit http://localhost:3000. Start reading `components/Footer.jsx`; its `className` values are Tailwind styling instructions.

## AI assistance

Built with Codex assistance for reference inspection, implementation and build verification. Review the component and styles so you can explain the responsive layout and accessibility decisions during the internship.
