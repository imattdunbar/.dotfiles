---
name: common-libs
description: Documentation indexes for common application libraries. Fetch the relevant llms.txt, then fetch specific pages as needed.
---

# Common libraries

Fetch the product index first, then follow links from it.
Fetch documentation pages as Markdown with a `.md` suffix or an `Accept: text/markdown` header.

## TanStack

Use the relevant library index instead of a root full dump.

- All libraries: https://tanstack.com/llms.txt
- Start: https://tanstack.com/start/latest/llms.txt
- Router: https://tanstack.com/router/latest/llms.txt
- Query: https://tanstack.com/query/latest/llms.txt
  - Note (TanStack Query v5.107+): `queryClient.ensureQueryData()` and `queryClient.fetchQuery()` are deprecated. Use `queryClient.query(options)` instead of `fetchQuery`, and `queryClient.query({ ...options, staleTime: 'static' })` instead of `ensureQueryData` (same for `infiniteQuery` replacing `ensureInfiniteQueryData` / `fetchInfiniteQuery`).

## Auth, database, and API

- Better Auth: https://better-auth.com/docs/llms.txt
- Drizzle ORM: https://orm.drizzle.team/llms.txt
- oRPC v2: https://orpc.dev/llms.txt
- oRPC v1: https://v1.orpc.dev/llms.txt

## Mobile and UI

- Expo: https://docs.expo.dev/llms.txt
- Base UI: https://base-ui.com/llms.txt

## Official agent skills

- Use the Better Auth repository as a reference only: https://github.com/better-auth/skills
- Do not install or add skills or plugins without an explicit user request.
