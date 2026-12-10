# Dubeer Ul Hassan - Portfolio

Web Developer | AI Automation. Plain HTML, CSS and JavaScript. No build step, no external CDN: fonts and GSAP are included in `fonts/` and `vendor/`.

## Run locally
Open `index.html` in a browser, or run `npx serve` in this folder (or `python3 -m http.server`).

## Deploy (Vercel)
1. Push this folder to GitHub (the repository root must contain `index.html`).
2. In Vercel: Add New > Project > import the repository. Framework preset: **Other**. No build command, output directory: `.`.
3. Every push to the production branch redeploys. `vercel.json` adds caching and basic security headers.

## Things to keep up to date
- **Contact form**: the Web3Forms access key is the hidden `access_key` field in `index.html`. Messages go to the email the key was created with. (Web3Forms keys are meant to be public.)
- **Site address**: canonical, Open Graph, Twitter, JSON-LD, `robots.txt` and `sitemap.xml` use `https://ai-automation-portfolio-black.vercel.app/`. Search for it and replace everywhere if you add a custom domain.
- **Projects**: "Concept preview" images are designed previews with sample data, not screenshots. Replace them with real screenshots when you have them.
- **University Website live demo**: the link is commented out in `index.html` until the Edusity deployment opens the right site.

## Structure
`index.html` content and SEO, `styles.css` design tokens (light and dark), `main.js` background, scroll animation, nav, form and theme, `images/` project previews, `fonts/` and `vendor/` self-hosted assets.
