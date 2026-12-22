# AGENTS.md — VonkOS

Lars Vonk's portfolio rendered as an interactive terminal. See `README.md` for scripts and setup.

## Stack

- **App**: SolidJS 1.9 (one component), xterm.js 6 with the fit and image addons, `@solidjs/meta`
- **Language**: TypeScript (strict, `noUnusedLocals`, `noUnusedParameters`)
- **Build**: Vite 6, terser, gzip/brotli compression; `@/` → `./src`
- **Lint/format**: Biome (`biome.json`)
- **Backend**: PHP 8.2 endpoints in `public/scripts/` (blog views, subscriptions) behind Apache

## Layout

- `src/lib/terminal.ts` — `TerminalSession`: xterm setup, prompt, history and Tab keys, images,
  resize replay, boot screen and cookie prompt, theme changes, URL sync. It owns the xterm instance.
- `src/lib/commands/` — `catalog.ts` (names, aliases, kind), `index.ts` (`runCommand` dispatch),
  one file per command, shared `helpers.ts`, `subcommands.ts`, `collection.ts`.
- `src/lib/routes.ts` — `pathToCommand` / `commandToPath`. Every shareable page maps both ways.
- `src/lib/` — helpers: `ansi.ts` (styles, hyperlinks, columns, wrapping), `command-link.ts`
  (clickable commands), `completion.ts` (Tab), `suggestions.ts` (greyed-out
  suggestions), `line-browser.ts` (↑ / ↓), `history.ts`, `fs.ts` (file tree for ls/cd/cat),
  `theme.ts` (themes, CRT), `font.ts`, `boot.ts`, `line-input.ts` (wrap-aware line editing),
  `storage.ts` (Web Storage that never throws), `browser.ts`, `markdown.ts`, `paginate.ts`,
  `terminal-image.ts`, `terminal-size.ts`, `consent.ts`, `blog-stats.ts`, `viewport.ts`.
- `src/data/` — content plus its renderers: `os.ts`, `command-help.ts`, `resume.ts`, `pages/`.
- `src/data/pages/blogs/` — one file per post (default export `BlogEntry`), loaded with
  `import.meta.glob`.
- `scripts/` — build-time generators for `public/sitemap.xml` and the no-JS fallback in `index.html`.

## Command architecture

1. `COMMAND_CATALOG` declares the command (name, aliases, `page` | `collection` | `custom` |
   `shell`). Shell commands are listed separately in `help` and on the welcome screen.
2. A handler in `src/lib/commands/index.ts` takes the arguments and returns a `CommandResult`:
   `ok(lines)` replaces the screen, `fail(message, hint)` shows an error, `append(lines)` adds
   output below (REPL and shell commands such as `ls`), `failInline` is the appending error.
   Actions `clear` and `reboot` are handled by the session. Optional fields: `download`,
   `openUrl` (new tab), and `canonical` (the page command a result stands for, e.g.
   `cat about.txt` → `about`; used for the URL and the resize replay). Async handlers are fine.
   The terminal adds a muted `Tip: type help …` line under every printed page; `hideHelpTip`
   leaves it out (`fail`, the `help` overview, the REPL banner, downloads and `gui` set it).
3. Help text lives in `src/data/command-help.ts`; `<command> help` and `help <command>` render it.
   Subcommand-style commands use `runSubcommands`; browsable lists use `collectionCommand`.
4. Shareable commands get a mapping in `routes.ts` in both directions.
5. Tab completion (`completion.ts`) is derived from the help usage rows: `[…]` is optional,
   `<a|b>` with several words lists literal choices, and placeholders `<id>`, `<slug>`,
   `<command>`, `<category>`, `<name>`, `<tag>`, `<path>` and `<file>` are filled from the data.
   Other placeholders (`<email>`, `<term>`) are free text; rows containing `…` are skipped.
   Suggestions use the same options in catalog / usage row order, so put the likeliest first.

## Output conventions

- Commands return arrays of strings; never write to the terminal from a command.
- Style text with the helpers in `src/lib/ansi.ts` (`heading`, `label`, `muted`, `accent`,
  `strong`, `error`, `success`, `link`, `color.*`). Do not hand-write escape codes elsewhere.
- Wrap prose with `wrapStyled(text, style)` or `wrapIndented(text, style, indent)`. Wrapping
  follows the live terminal width (`getWrapWidth()`); use `isNarrowTerminal()` for phone layouts.
- Make commands in output clickable with `commandLink`, `linkCommands`, `wrapLinked` or
  `hintLine` (`Try:` / `Also:` / `Back:` hints) from `command-link.ts`. They emit OSC 8 links to
  the command's path (or `/?cmd=…`); placeholders like `<id>` are never linked.
- Only use the 16 ANSI colours (`color.*`): the themes in `theme.ts` remap them. The phosphor
  themes order them by brightness (`gray` dimmest … `brightWhite` brightest), so pick colours by
  importance, not hue.
- Output is part of the product: changing wording, spacing or colours is a visible change.
  Keep it stable unless the change is intended.

## Data conventions

- Content is plain data (`export const experience = [...]`, `export default blog`) next to the
  function that renders it. Keep text content as-is unless asked to edit it.
- The build scripts parse data files with regexes: keep `export const experience|projects|education|skills`
  arrays, and `slug`, `title`, `description`, `date` (and `collapseWhitespace(...)` descriptions)
  as string literals.
- Blog images go in the post's `images` array, in the order of its `[Image: …]` placeholders.
- Every post has `tags` (lowercase, as on the main site); they drive `blog tags` and `--tag`.
- `src/data/pages/blogs/` must only contain posts (plus `index.ts` / `types.ts`): the glob and
  the build scripts treat every other file there as a post. Blog helpers go next to it
  (e.g. `pages/blog-search.ts`).
- The file tree in `fs.ts` is built from the data, so new entries appear in `ls` automatically.

## Code style

- Biome formats everything: tabs, single quotes, 100 columns. Run `npm run format`.
- Small named functions, early returns, lookup tables over long `if` chains, no dead code.
- Named exports (except blog posts, which default-export their entry).
- `@/` imports across folders; `./x` only within the same folder.
- `// biome-ignore <rule>: <reason>` only for intentional exceptions (e.g. the REPL's `eval`).

## Quality gates

Run before every commit; CI runs the same on push to `master`, then deploys:

- `npm run lint` — zero errors and warnings
- `npm run typecheck`
- `npm run build` — must leave `index.html` unchanged unless content changed
  (revert the date-only churn in `public/sitemap.xml`)
- `npm audit` — no vulnerabilities

## Do not

- Add dependencies without explicit approval. npm is the only package manager.
- Add `console.log` (the scripts REPL captures it on purpose; nothing else should log).
- Touch `localStorage` / `sessionStorage` directly: use `readStorage` / `writeStorage` from
  `storage.ts`, which survive disabled or full storage.
- Change command output or URL mappings as a side effect of a refactor.
- Edit `dist/`, `.env` or the deploy steps of the workflow.
