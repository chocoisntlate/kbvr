## Commands

```bash
npm run dev      # start dev server (Next.js)
npm run build    # production build
npm run start    # run production build
npm run lint     # eslint (flat config: eslint.config.mjs)
npm test         # unit tests (vitest, *.test.ts), also run in CI
npm run test:integration  # *.integration.test.ts, needs local Supabase, also run in CI
```

The user runs `npm run dev` themselves to manually verify changes in the browser — don't start the dev server on their behalf. Verify changes with `npm run lint` (and `npm run build` when relevant). After making changes, run `npx prettier --write .`.

## Testing

- Run `npm test` after changing logic. Test the project's own logic, not limits that Zod already enforces.
- Run `npm run test:integration` after changing a migration in `supabase/migrations` or server code in `features/posts` or `features/auth`.
