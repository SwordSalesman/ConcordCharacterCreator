# Cloud Functions

Firebase Cloud Functions (v2 callables) for Waystone. Source is in `src/index.ts`, compiled to `lib/`.

```sh
npm --prefix functions run build   # from the repo root
npm run deploy:functions:dev       # deploy to the dev project first
npm run deploy:functions:prod
```

Function contracts, Gmail secrets and the deploy process are documented in [agent-docs/firebase/cloud-functions.md](../agent-docs/firebase/cloud-functions.md).
