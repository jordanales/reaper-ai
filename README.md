# Reaper AI

Reaper AI is a static site of practical AI workflows for solo builders. It publishes playbooks, copy-paste prompts, a free CLAUDE.md / AGENTS.md generator, and kits for people who ship with Claude Code, Codex CLI, and other coding agents.

The live site is at [https://reaperai.dev](https://reaperai.dev).

## What's in this repo

- `index.html`, `404.html`, and section pages under `playbooks/`, `workflows/`, `tools/`, and `kits/`
- `styles.css`, `site.js`, and `tools.js`
- Logo, Open Graph, and favicon assets in `assets/` and at the repo root
- Per-playbook social preview images in `assets/og/`
- `robots.txt` and `sitemap.xml` for search indexing
- `api/subscribe.js`, a Vercel serverless function that stores newsletter emails in Neon Postgres
- `vercel.json` with clean URLs enabled

## Local preview

Serve the static files from the repo root, for example:

```bash
python3 -m http.server 4173
```

Then open `http://localhost:4173`.

The newsletter form posts to `/api/subscribe`. That endpoint needs `DATABASE_URL` and the `@neondatabase/serverless` dependency. Keep real secrets in `.env*` files, which are gitignored.

## Newsletter storage

`api/subscribe.js` inserts into a `subscribers` table with unique `email` values and a `source` field for the page that collected the signup.

## Contact

Email [hello@reaperai.dev](mailto:hello@reaperai.dev). The site footer also links to [X @Reaperai_dev](https://x.com/Reaperai_dev), [Threads @jordan_ales](https://www.threads.net/@jordan_ales), and [Gumroad](https://jordanales5.gumroad.com).
