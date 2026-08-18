# Traffy agent skills

Project-local skills for Codex and compatible coding agents. Codex discovers this
directory automatically when the project is opened.

| Area | Skills | Source |
| --- | --- | --- |
| Frontend design | `frontend-design` | [Anthropic skills](https://github.com/anthropics/skills) |
| UI quality | `impeccable` | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) |
| Animation & design engineering | `animate`, `animation-vocabulary`, `emil-design-eng`, `find-animation-opportunities`, `improve-animations`, `review-animations` | [emilkowalski/skill](https://github.com/emilkowalski/skill) |
| Current technical docs | `context7-cli`, `context7-mcp` | [upstash/context7](https://github.com/upstash/context7) |
| Application security | `ci-security-scanning-with-strix`, `fix-security-vulnerabilities-with-strix`, `managed-pentesting-with-strix`, `penetration-testing-with-strix` | [usestrix/strix](https://github.com/usestrix/strix) |
| CRM dashboard prompt | `ui-prompts` | [arhamkhnz/ui-prompts](https://github.com/arhamkhnz/ui-prompts) |

`ui-prompts` is a local skill adapter: the upstream project is a prompt library,
not an Agent Skills package, so this project supplies the `SKILL.md` required for
automatic discovery. The source prompt is retained unchanged alongside it.

## Context7 MCP

The `context7-cli` skill works directly through `npx ctx7`. The `context7-mcp`
skill becomes fully operational after authenticating Context7 for the local Codex
installation:

```sh
npx ctx7 setup --codex
```

This setup changes the user's Codex configuration and may open an OAuth flow, so
it is deliberately not run automatically.
