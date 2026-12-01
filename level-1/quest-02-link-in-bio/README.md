# Quest 2 — Nexlevr link-in-bio

A mobile-first link hub with Nexlevr's dark background, red accents and bold typography. Built with Next.js App Router and Tailwind CSS v4, with AI assistance from Codex.

## Run in IntelliJ

Open this folder and use its terminal:

```sh
npm ci
npm run dev
```

Visit http://localhost:3000. Run `npm run build` for the static production export in `out/`.

## Links

- Website: https://www.nexlevr.app/
- WhatsApp channel: https://whatsapp.com/channel/0029VagpP7n6RGJARH1bEJ2Z (supplied in the assignment conversation)
- Instagram: https://www.instagram.com/nexlevr/
- LinkedIn: https://www.linkedin.com/company/103313540/
- GitHub: https://github.com/Nexlevr (linked from https://www.nexlevr.app/rules)

Website social links were verified during Quest 1. GitHub was verified on December 1, 2026. The WhatsApp destination is the channel, not a direct-message link.

## Understand the code

`app/page.jsx` holds a `links` array. Each object contains a title, description, URL and icon. `map()` turns those objects into five consistent link cards. Edit the array to change a destination.

Tailwind classes control the layout, padding and typography. `sm:` styles apply at wider screen widths. `app/globals.css` adds the background texture, hover effect and keyboard focus outline. Reduced-motion preferences disable movement. External links open in new tabs with `noopener noreferrer` and a screen-reader announcement.

`app/layout.jsx` provides page metadata. No API keys, database or client-side state are needed.

## Deploy

Import `nexlevr-internship` in Vercel, select root directory `level-1/quest-02-link-in-bio`, choose the Next.js preset and deploy.

## Credits

Nexlevr branding and the anchor emblem belong to Nexlevr. The emblem is reused from the public asset at https://www.nexlevr.app/nexlevr_symbol_red_transparent.png. Icons are from lucide-react; the WhatsApp channel uses a generic message icon. This is a student project, not an official Nexlevr website.
