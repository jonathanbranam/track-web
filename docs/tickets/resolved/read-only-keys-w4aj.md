---
id: tw-w4aj
title: API keys that can only read
kind: feature
created: 2026-12-19
created_by: external:advisor/walkthrough
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-3gsy]
resolved: 2026-12-19T20:07:35Z
---

## The ask

### Summary

API keys that can only read. An agent needs one to compare production's xmas content with the preview's before each launch, without holding a key that could change production.

### The human's words, 2026-12-19, via advisor walkthrough (verbatim)

"Yeah, interesting. I don't think we can create read-only keys for production. That would be my preference."

On the comparison it is for: "I think you would have a script of some kind that hits the APIs, hits or compares two APIs, hits all the endpoints, and compares them."

The rest is the advisor's proposal, from reading the code.

### What to build

- A read-only mark on a key: a new column on `api_tokens`, off by default, so every existing key works as before.
- A request with a read-only key is refused with 403 and a message saying the key is read-only, unless its method is GET or HEAD. Nothing is changed by a refused request.
- This holds wherever a key is accepted. `src/middleware/auth.ts` looks keys up in two places (`createAuthMiddleware` and `createRequireAdminOrAdminTokenMiddleware`); decide it once for both. Check `src/routes/auth.ts` for any other use.
- A read-only key can't create, change or revoke keys.
- `npm run admin -- tokens:create ... --read-only` makes one, and `tokens:list` shows which keys are read-only. If keys can also be made through the API or a page, offer it there only if that is a small addition.

### Not in scope

Limiting a key to some areas of the site, and the comparison scripts themselves.

### Done when

- Tests: a read-only key reads an xmas admin route and an ordinary route; POST, PUT, PATCH and DELETE are refused on both with nothing changed; an ordinary key is unaffected; an expired read-only key is 401; a read-only key of a user who isn't the admin still gets 403 on admin routes.
- The migration leaves existing keys working, with a test.
- `openapi.yaml`, `llm-context.md`, the README's admin CLI section and the spec that covers API tokens updated.

### Timing

It is useful only once it is on production, which needs the human's go for a release. It should not hold up tonight's (2026-12-19).
