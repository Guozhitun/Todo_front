# Todo Feature Completion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add local Todo app behavior for create, toggle, delete, filter, clear completed, counts, empty state, and persistence.

**Architecture:** Put Todo state rules in a small pure JavaScript model module that can be tested by Node's built-in test runner. Keep `App.vue` responsible for rendering, event binding, and `localStorage` synchronization.

**Tech Stack:** Vue 3, Vite, Node built-in test runner, browser `localStorage`.

---

### Task 1: Todo Logic Model

**Files:**
- Create: `src/todoModel.js`
- Create: `src/todoModel.test.mjs`
- Modify: `package.json`

- [x] Add a failing Node test for add, toggle, delete, filter, clear completed, and serialization behavior.
- [x] Run `npm run test:logic` and confirm it fails because `src/todoModel.js` does not exist yet.
- [x] Implement `createTodo`, `addTodo`, `toggleTodo`, `deleteTodo`, `filterTodos`, `clearCompleted`, `getTodoStats`, `serializeTodos`, and `parseTodos`.
- [x] Run `npm run test:logic` and confirm all logic tests pass.

### Task 2: Vue App Integration

**Files:**
- Modify: `src/App.vue`

- [x] Import the model functions into the component.
- [x] Replace hard-coded items with reactive `todos`, `newTodo`, and `currentFilter`.
- [x] Wire Add button and Enter key to create todos.
- [x] Wire checkbox changes to toggle completion.
- [x] Wire delete and clear completed actions.
- [x] Render stats, filter controls, filtered list, and empty state.
- [x] Persist state with `localStorage` whenever todos change and load saved todos on startup.

### Task 3: Verification

**Files:**
- No source file changes expected.

- [x] Run `npm run test:logic`.
- [x] Run `npm run build`.
- [x] Open `http://127.0.0.1:5173` and verify add, toggle, delete, filters, clear completed, empty state, and reload persistence in the browser.
