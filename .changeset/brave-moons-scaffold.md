---
'create-limitedrun-theme': patch
---

Non-TTY runs no longer crash inside clack prompts (`uv_tty_init EINVAL`). The scaffolder now refuses to prompt without a TTY: the directory and `--template` (or `--yes`) are required, and `npm install` / `git init` happen only when their flags (or `--yes`) ask for them.
