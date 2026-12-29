# Reproduction

`failed-start-report.spec.ts` makes a start of the fan app fail in each way `design.md` lists and counts the error reports PostHog would receive. One test does the same for an error of the running app with analytics off. PostHog is answered locally; nothing leaves the machine. It needs Docker and Chromium.

In a frontend checkout, with `<change>` as the path of this change:

```bash
cp <change>/reproduction/failed-start-report.spec.ts e2e/caddy/
bun run build && bun run test:caddy failed-start-report
```

On `main` (9737d1d8) seven tests fail and three pass. With the prototype all ten pass:

```bash
git apply <change>/reproduction/prototype.patch
bun run build && bun run test:caddy failed-start-report
```
