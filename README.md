# CCNA Reference Hub (`مرجع CCNA 200-301`)

Arabic-only RTL static study reference for the Cisco CCNA 200-301 exam (`v1.1` and `v2.0`), built with Astro + Starlight, TypeScript (strict), React islands, and Vitest.

## Commands

| Command | Action |
| :--- | :--- |
| `npm install` | Install dependencies |
| `npm run dev` | Start local dev server |
| `npm run check` | Run Astro & TypeScript checks |
| `npm test` | Run Vitest unit tests |
| `npm run build` | Build production static site into `dist/` |
| `npm run preview` | Preview production build locally |

## Deployment

Configured for **GitHub Pages** via `.github/workflows/ci-deploy.yml`. To use a custom domain, set repository variables `SITE_URL` and `BASE_PATH` (`/`).
