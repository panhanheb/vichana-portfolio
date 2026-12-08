# Savin Vichna — Portfolio

Personal portfolio built with **Nuxt 4**, **Vue 3** and **Tailwind CSS**. It includes a light/dark theme, scroll-aware navigation, project filters and search, a validated contact form, and an AI assistant powered by Google Gemini.

The UI follows [`skill.md`](skill.md): one neutral scale plus an indigo accent, CSS-variable color tokens shared by both themes, Inter (Latin) + Battambang (Khmer) fonts, Material Symbols for UI glyphs and `@nuxt/icon` for brand logos. To rebrand, change only `--accent-rgb` / `--accent-strong-rgb` in `app/assets/css/main.css`.

## Getting started

```bash
npm install
cp .env.example .env   # then fill in the values
npm run dev            # http://localhost:3000
```

| Command           | Description                        |
| ----------------- | ---------------------------------- |
| `npm run dev`     | Start the dev server               |
| `npm run build`   | Production build (`.output/`)      |
| `npm run preview` | Preview the production build       |
| `npm run generate`| Static build (disables the API endpoints) |

## Editing content

All content (profile, skills, projects, certificates, education, social links) lives in
**[`shared/portfolio.ts`](shared/portfolio.ts)**. The UI and the AI assistant both read from this file, so the assistant always answers from the same facts the site shows.

- **Headshot:** add an image to `public/` and set `profile.photo` (e.g. `'/profile.jpg'`). Without one, the site shows your initials.
- **CV:** add `public/cv.pdf` and set `profile.cv = '/cv.pdf'` to show the *Download CV* button.

## Environment variables

| Variable                   | Required | Purpose                                                             |
| -------------------------- | -------- | ------------------------------------------------------------------- |
| `NUXT_GEMINI_API_KEY`      | For chat | Gemini API key for the AI assistant (`GEMINI_API_KEY` also works). |
| `NUXT_CONTACT_WEBHOOK_URL` | Optional | Contact form submissions are POSTed here as JSON (Slack, Discord, Zapier, Make…). Without it, messages are only logged on the server. |

## Project structure

```
tailwind.config.ts       Theme colors (from CSS variables), fonts, page width
app/
  assets/css/main.css    Tokens (light/dark), component classes (btn, card, chip, input…), motion
  layouts/default.vue    Skip link, scroll progress, header, footer
  components/            Page sections + AppHeader, AppFooter, SectionHeading, FormField
  composables/           useTheme (.dark class), useActiveSection (scroll-spy)
  plugins/motion.ts      v-reveal (fade up on scroll) and v-tilt (card tilt + spotlight)
  utils/icons.ts         Brand icon names for social links
  error.vue              404 / error page
server/
  api/chat.post.ts       Gemini proxy: validation, history cap, rate limit
  api/contact.post.ts    Contact form: validation, honeypot, rate limit, webhook
  utils/rateLimit.ts     In-memory per-IP rate limiter
shared/portfolio.ts      All site content
```

## Accessibility & quality

- Semantic landmarks, skip link, visible focus styles, ARIA on interactive widgets
- Keyboard support (Esc closes the mobile menu and chat)
- Respects `prefers-color-scheme` and `prefers-reduced-motion`
- SEO meta, Open Graph tags and JSON-LD `Person` schema
