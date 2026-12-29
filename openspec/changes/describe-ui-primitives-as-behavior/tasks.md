## 1. frontend: annotations

- [ ] 1.1 In `src/components/svg-icon/svg-icon.stories.ts`, `src/components/state-placeholder/state-placeholder.stories.ts` and `src/styles/button.stories.ts`, point the `@spec` annotations at the new capability and scenario names, and remove those of the removed scenarios. Verify `git grep -nE 'ui-primitives "(Icon rendering by name|Default size follows the text|Size variants|Size from a stylesheet|Icon set coverage|Color inheritance|Rendering with icon only|No icon|Custom content via slot|Catalog matches)' -- src shared test e2e` prints nothing.
- [ ] 1.2 Merge, then verify in the change worktree that `python3 scripts/check-scenario-coverage.py describe-ui-primitives-as-behavior` exits 0.
