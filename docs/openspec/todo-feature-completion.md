# Todo Feature Completion Spec

## Goal

Make the current Todo notebook usable as a local frontend app while keeping the existing Vue/Vite stack and single-page scope.

## Scope

- Add real todo creation from the input box.
- Support toggling completion from each checkbox.
- Support deleting a todo item.
- Support filtering all, active, and completed todos.
- Support clearing completed todos.
- Show task counts and an empty state.
- Persist todos in `localStorage` so browser refresh keeps the list.

## Out of Scope

- Backend API integration.
- Authentication.
- Multi-user sync.
- New UI component libraries.

## Acceptance Criteria

- Empty or whitespace-only input cannot create a todo.
- Pressing Enter or clicking Add creates a todo with the trimmed text.
- Duplicate text can be added because a notebook may contain repeated tasks.
- Checking a todo marks it completed and updates counts immediately.
- Deleting a todo removes it immediately and persists the change.
- Filters show the correct subset without deleting hidden todos.
- Clearing completed removes only completed todos.
- Reloading the page restores saved todos.
- `npm run test:logic` and `npm run build` succeed.
