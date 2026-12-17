# VonkOS

The portfolio of Lars Vonk ([vonkprogramming.nl](https://vonkprogramming.nl)), presented as an
interactive terminal. Visitors type commands such as `about`, `blog list` or `resume get default`,
and every page has a shareable URL (`/blogs/<slug>`, `/experience/<id>`, `/resume/short-en`, …).

Built with [SolidJS](https://solidjs.com), [xterm.js](https://xtermjs.org) and TypeScript on
Vite. A small PHP backend (`public/scripts/`) stores blog view counts and newsletter subscriptions.

## Scripts

```bash
npm ci             # install dependencies (npm is the only package manager)
npm run dev        # dev server on http://localhost:3000 (proxies /scripts to :8080)
npm run build      # regenerate sitemap + no-JS fallback content, then build to dist/
npm run serve      # preview the production build
npm run lint       # Biome: lint + formatting check (run by CI)
npm run format     # Biome: apply formatting and safe fixes
npm run typecheck  # tsc --noEmit
```

`docker compose up --build` serves the built `dist/` with PHP and MySQL on port 8080, so the
dev server's `/scripts` proxy has a backend to talk to.

## Project structure

```
src/
  index.tsx, index.css        entry point and global styles
  components/terminal.tsx     mounts the terminal session
  lib/
    terminal.ts               xterm session: input, prompt, images, resize, URL sync
    commands/                 command catalog, dispatch and one handler per command
    routes.ts                 URL <-> command mapping
    ansi.ts                   colours and word wrapping
    markdown.ts               renders blog content to terminal lines
    …                         line editing, pagination, images, cookies, touch scrolling
  data/
    os.ts                     prompt, welcome and help screens
    command-help.ts           help text for every command
    resume.ts                 resume content
    pages/                    about, contact, experience, projects, education, skills
    pages/blogs/              one file per blog post
scripts/                      build-time generators (sitemap, static fallback in index.html)
public/                       static assets and the PHP endpoints
```

## Adding a blog post

Create `src/data/pages/blogs/<slug>.ts` that default-exports a `BlogEntry`, using the next
`numericId`. Posts are picked up automatically and listed newest first (highest `numericId`).

```ts
import type { BlogEntry } from './types';

const blog: BlogEntry = {
	id: '38',
	numericId: 38,
	slug: 'my-new-post',
	title: 'My new post',
	description: 'One or two sentences for the list view.',
	date: '2026-12-17',
	link: 'https://vonkprogramming.nl/blogs/my-new-post',
	images: ['/assets/images/blogs/my-new-post/diagram.webp'],
	content: `
## A heading

Plain paragraphs, - bullets, NOTE: callouts and \`\`\` code fences.

[Image: Caption for the first image in images]
`,
};

export default blog;
```

Keep `slug`, `title` and `date` as plain string literals: the build scripts read them with
regular expressions to generate the sitemap and the no-JS fallback.

## Adding a command

1. Add an entry to `COMMAND_CATALOG` in `src/lib/commands/catalog.ts` (name, aliases, kind).
2. Add its help text to `src/data/command-help.ts`.
3. Write a handler that returns a `CommandResult` (use `ok`/`fail` from
   `src/lib/commands/helpers.ts`) and register it in `src/lib/commands/index.ts`.
4. If it should have its own URL, map it both ways in `src/lib/routes.ts`.

## Deployment

Pushing to `master` runs `.github/workflows/publish.yml`: install, lint, typecheck, `npm audit`,
build, and upload of `dist/` to production. Make sure all of these pass locally first.
