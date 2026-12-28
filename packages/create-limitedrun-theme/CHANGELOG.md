# create-limitedrun-theme

## 0.2.1

### Patch Changes

- 0c80195: Non-TTY runs no longer crash inside clack prompts (`uv_tty_init EINVAL`). The scaffolder now refuses to prompt without a TTY: the directory and `--template` (or `--yes`) are required, and `npm install` / `git init` happen only when their flags (or `--yes`) ask for them.
- 981a3c2: Scaffolded theme READMEs now include a "Production quirks" section documenting known LR renderer gotchas: blind debugging, upload/activation flow, flat-zip layout, the 16-template requirement, `<meta name="description">` and cart-overlay crashers, the native font/image pipeline, undocumented objects, the native newsletter endpoint, zip integrity checks, and a bisection playbook.

## 0.2.0

### Minor Changes

- c0f68fb: Initial release: `create-limitedrun-theme` scaffolder and `@limitedrun/cli`
  (`limitedrun dev` live preview + `limitedrun build` zip), replacing the
  `limitedrun-themekit` gem with a Node/TypeScript toolchain.
- a81b0d3: Optional SCSS and TypeScript support. `stylesheets/*.scss` are compiled to
  plain CSS with dart-sass and `javascripts/*.ts` are type-stripped with the
  TypeScript compiler, on both `limitedrun dev` and `limitedrun build` — the
  export only ever contains `.css`/`.js`. Zero config: drop in a `.scss`/`.ts`
  file and it works. Sass partials (`_*.scss`) and `.d.ts` files are not emitted.
  The generated `AGENTS.md`/`README.md` document the feature and its one caveat
  (keep Liquid `{{ config }}` out of `.scss`).
