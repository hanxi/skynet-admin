# Repository Guidelines

## Project Structure

Skynet Admin manages Skynet cluster nodes. The Lua backend starts in `app/main.lua`. API handlers live in `app/routes/`, models in `app/model/`, cluster helpers in `app/lib/`, and authentication middleware in `app/middleware/`. Runtime settings live in `conf/wlua.conf`.

The Vue 3, Vite, Nuxt UI 4, and Tailwind CSS 4 frontend lives in `web/`. Views and API clients live in `web/src/views/` and `web/src/api/`. Public assets live in `web/public/`. README screenshots live in `img/`.

## Build and Development

- Install the pinned wlua 0.1.0 with `sh install.sh`. It uses the Lua 5.5.1 runtime bundled with Skynet.
- With MongoDB running, use `wlua start` from the repository root to serve the app at `http://localhost:2788`. Use `wlua status`, `wlua reload`, `wlua restart`, and `wlua stop` to manage it. Run `wlua start --foreground` to view startup output in the terminal.
- With Node.js 22.18+ in the Node 22 release line or Node.js 24+, run `npm ci` and `npm run dev` from `web/`. The Vite dev server proxies API requests to wlua on port 2788.
- Run `npm run build` from `web/` to generate `web/dist/`, which wlua serves. Run `make pack` from the root to build the frontend and package the local `skynet-admin` Docker image.

## Coding Style

Use four spaces and snake_case for Lua functions and variables, following names such as `get_nodes_status`. Run `make check` to lint `app/` with Luacheck. Frontend ESLint expects two-space indentation, single quotes, and PascalCase Vue component names. Run `npm run lint` inside `web/`.

## Testing

From `web/`, run `npm run lint`, `npm run build`, and then `npm run typecheck`. The build generates Nuxt UI declarations for the type checker. Verify the affected flows using the frontend against a local wlua instance. For backend changes, run `make check` and exercise the affected API against a local instance.

## Commits and Pull Requests

Use short, action-oriented commit subjects such as `add cluster heartbeat`. In pull requests, summarize the change, list the checks you ran, link related issues, and include screenshots for visible UI changes.
