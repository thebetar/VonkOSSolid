# AGENTS.md — VonkOS

Lars Vonk's portfolio rendered as an interactive terminal. See `README.md` for scripts and setup.

## Stack

- **App**: SolidJS 1.9 (one component), xterm.js 6 with the fit and image addons, `@solidjs/meta`
- **Language**: TypeScript (strict, `noUnusedLocals`, `noUnusedParameters`)
- **Build**: Vite 6, terser, gzip/brotli compression; `@/` → `./src`
- **Lint/format**: Biome (`biome.json`)
- **Backend**: PHP 8.2 endpoints in `public/scripts/` (blog views, subscriptions) behind Apache

## Layout

- `src/lib/terminal.ts` — `TerminalSession`: xterm setup, line input, prompt, images, resize
  replay, cookie prompt on boot, URL sync. It owns the xterm instance.
- `src/lib/commands/` — `catalog.ts` (names, aliases, kind), `index.ts` (`runCommand` dispatch),
  one file per command, shared `helpers.ts`, `subcommands.ts`, `collection.ts`.
- `src/lib/routes.ts` — `pathToCommand` / `commandToPath`. Every shareable page maps both ways.
- `src/lib/` — helpers: `ansi.ts` (styles, wrapping), `markdown.ts`, `paginate.ts`,
  `line-input.ts`, `terminal-image.ts`, `consent.ts`, `blog-stats.ts`, `viewport.ts`.
- `src/data/` — content plus its renderers: `os.ts`, `command-help.ts`, `resume.ts`, `pages/`.
- `src/data/pages/blogs/` — one file per post (default export `BlogEntry`), loaded with
  `import.meta.glob`.
- `scripts/` — build-time generators for `public/sitemap.xml` and the no-JS fallback in `index.html`.

## Command architecture

1. `COMMAND_CATALOG` declares the command (name, aliases, `page` | `collection` | `custom`).
2. A handler in `src/lib/commands/index.ts` takes the arguments and returns a `CommandResult`:
   `ok(lines)` replaces the screen, `fail(message, hint)` shows an error, `append(lines)` adds
   output below (REPL only). Async handlers are fine.
3. Help text lives in `src/data/command-help.ts`; `<command> help` and `help <command>` render it.
   Subcommand-style commands use `runSubcommands`; browsable lists use `collectionCommand`.
4. Shareable commands get a mapping in `routes.ts` in both directions.

## Output conventions

- Commands return arrays of strings; never write to the terminal from a command.
- Style text with the helpers in `src/lib/ansi.ts` (`heading`, `label`, `muted`, `accent`,
  `strong`, `error`, `success`, `link`, `color.*`). Do not hand-write escape codes elsewhere.
- Wrap prose with `wrapStyled(text, style)` or `wrapIndented(text, style, indent)`. Wrapping
  follows the live terminal width (`getWrapWidth()`); use `isNarrowTerminal()` for phone layouts.
- Output is part of the product: changing wording, spacing or colours is a visible change.
  Keep it stable unless the change is intended.

## Data conventions

- Content is plain data (`export const experience = [...]`, `export default blog`) next to the
  function that renders it. Keep text content as-is unless asked to edit it.
- The build scripts parse data files with regexes: keep `export const experience|projects|education|skills`
  arrays, and `slug`, `title`, `description`, `date` (and `collapseWhitespace(...)` descriptions)
  as string literals.
- Blog images go in the post's `images` array, in the order of its `[Image: …]` placeholders.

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
- Change command output or URL mappings as a side effect of a refactor.
- Edit `dist/`, `.env` or the deploy steps of the workflow.
