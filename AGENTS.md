# Repository Guidelines

## Project Structure

Skynet Admin manages Skynet cluster nodes. The Lua backend starts in `app/main.lua`. API handlers live in `app/routes/`, models in `app/model/`, cluster helpers in `app/lib/`, and authentication middleware in `app/middleware/`. Runtime settings live in `conf/wlua.conf`.

The Vue 2 and Element UI frontend is a Git submodule at `web/`. Views and API clients live in `web/src/views/` and `web/src/api/`. Frontend assets live in `web/src/assets/`, `web/src/icons/`, and `web/public/`. README screenshots live in `img/`.

## Build and Development

- Run `git submodule update --init --recursive` after cloning to populate `web/`.
- With wlua installed and MongoDB running, use `make start` to serve the app at `http://localhost:2788`. Use `make status` and `make stop` to manage it.
- From `web/`, run `npm install` and `npm run dev` for frontend development. Run `npm run build:prod` to generate `web/dist/`, which wlua serves.
- Run `make pack` from the root to build the local `skynet-admin` Docker image.

## Coding Style

Use four spaces and snake_case for Lua functions and variables, following names such as `get_nodes_status`. Run `make check` to lint `app/` with Luacheck. Frontend ESLint expects two-space indentation, single quotes, and PascalCase Vue component names. Run `npm run lint` inside `web/`.

## Testing

Put frontend Jest tests in `web/tests/unit/` as `*.spec.js` files alongside the corresponding `components/` or `utils/` specs. From `web/`, run `npm run test:unit` for Jest or `npm run test:ci` for lint and tests together. Jest defines no minimum coverage. For backend changes, run `make check` and exercise the affected API against a local instance.

## Commits and Pull Requests

Use short, action-oriented commit subjects such as `add cluster heartbeat`. In pull requests, summarize the change, list the checks you ran, link related issues, and include screenshots for visible UI changes. For frontend changes, commit them in `web/` and include the updated submodule reference in the parent repository.
