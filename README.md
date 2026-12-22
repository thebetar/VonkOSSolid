# VonkOS

The portfolio of Lars Vonk ([vonkprogramming.nl](https://vonkprogramming.nl)), presented as an
interactive terminal. Visitors type commands such as `about`, `blog list` or `resume get default`,
and every page has a shareable URL (`/blogs/<slug>`, `/experience/<id>`, `/resume/short-en`, …).

Built with [SolidJS](https://solidjs.com), [xterm.js](https://xtermjs.org) and TypeScript on
Vite. A small PHP backend (`public/scripts/`) stores blog view counts and newsletter subscriptions.

## Using the terminal

- **Pages**: `help`, `about`, `contact`, `now`, `blog`, `experience`, `projects`, `education`,
  `skills`, `resume`, `scripts`, `subscribe`, `cookies`. `help <command>` explains each one.
- **Shell**: the content is also a small file tree in `/home/guest`: `ls [path]`, `cd [path]`,
  `cat <file>` (opens the page, e.g. `cat blogs/mcp-tools.md`) and `pwd`. Plus `grep <term>`
  (search the blog), `history` (`history clear`), `clear` / Ctrl+L, `whoami`, `neofetch`,
  `gui` / `startx` (opens the regular website) and `reboot`.
- **Keys**: Tab completes commands, subcommands, ids, tags and paths (press it twice to list the
  options). While typing, the most likely line is shown greyed out: →, End or a tap accepts it, ↑ / ↓
  cycle through all options (`blog` → `blog list`, `blog get`, …). At an empty prompt ↑ / ↓ walk through
  the history, which is kept in localStorage (last 100 entries).
- **Blog**: `blog tags`, `blog list --tag <tag> [page <n>]` and `blog search <term>`.
- **Look**: `theme <green|amber|white|modern>` and `crt on|off`, both saved in localStorage.
  A short boot screen plays on the first visit of a browser session (any key or tap skips it).
- **Links**: commands on screen are clickable. Pages have their own URL (`/blogs/<slug>`,
  `/blogs/tag/<tag>`, `/blogs/search/<term>`, `/experience/<id>`, `/resume/short-en`, …);
  any other command can be shared as `/?cmd=<command>`.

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
    ansi.ts                   colours, hyperlinks, columns and word wrapping
    command-link.ts           clickable commands in output
    completion.ts             Tab completion (built from the catalog and help usage)
    suggestions.ts            greyed-out suggestions while typing
    line-browser.ts           stepping through suggestions or history with ↑ / ↓
    history.ts                command history
    fs.ts                     the file tree for ls / cd / cat
    theme.ts, font.ts         themes, CRT setting and the terminal font
    boot.ts                   the boot screen
    markdown.ts               renders blog content to terminal lines
    …                         line editing, pagination, images, cookies, storage, touch scrolling
  data/
    os.ts                     prompt, welcome and help screens
    command-help.ts           help text for every command
    resume.ts                 resume content
    pages/                    about, contact, experience, projects, education, skills
    pages/blogs/              one file per blog post
scripts/                      build-time generators (sitemap, static fallback in index.html)
public/                       static assets and the PHP endpoints
  assets/fonts/               IBM Plex Mono (SIL Open Font License, see IBMPlexMono-OFL.txt)
```

## Adding a blog post

Create `src/data/pages/blogs/<slug>.ts` that default-exports a `BlogEntry`, using the next
`numericId`. Posts are picked up automatically and listed newest first (highest `numericId`).
They also show up in `ls ~/blogs`, Tab completion, `blog tags` and `blog search`.

```ts
import type { BlogEntry } from './types';

const blog: BlogEntry = {
	id: '40',
	numericId: 40,
	slug: 'my-new-post',
	title: 'My new post',
	description: 'One or two sentences for the list view.',
	date: '2026-12-17',
	tags: ['development'],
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

1. Add an entry to `COMMAND_CATALOG` in `src/lib/commands/catalog.ts` (name, aliases, kind;
   `shell` puts it in the Shell section of `help` and the welcome screen).
2. Add its help text to `src/data/command-help.ts`. Tab completion reads the usage rows, so
   write them precisely (see `agents.md`).
3. Write a handler that returns a `CommandResult` (use `ok`/`append`/`fail` from
   `src/lib/commands/helpers.ts`) and register it in `src/lib/commands/index.ts`.
4. If it should have its own URL, map it both ways in `src/lib/routes.ts`. Without one, links to
   it use `/?cmd=<command>`.

## Deployment

Pushing to `master` runs `.github/workflows/publish.yml`: install, lint, typecheck, `npm audit`,
build, and upload of `dist/` to production. Make sure all of these pass locally first.
