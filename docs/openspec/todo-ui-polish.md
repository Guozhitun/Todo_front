# Todo UI Polish Spec

## Goal

Beautify the current Todo List first screen without changing the Vue/Vite stack or adding new dependencies.

## Scope

- Keep the app as a single Vue component for now.
- Preserve the basic todo notebook workflow: title, text input, add action, task rows, checkbox, and delete action.
- Fix the garbled sample task text so the UI can be reviewed in Chinese.
- Improve responsive layout for desktop and mobile viewports.

## Acceptance Criteria

- The first screen presents a polished notebook-style Todo workspace.
- The input group, action button, todo items, completion state, and delete action have distinct visual states.
- Text does not overflow or overlap on common desktop and mobile widths.
- The project builds successfully with `npm run build`.
