# Personal Knowledge System

## Local development

This backend uses `better-sqlite3`, which requires Node 20 LTS on macOS. If you use `nvm`, run `nvm use` from the repo root (the `.nvmrc` is set to 20).

```zsh
npm install
node server/seed.js
node server/index.js
npm run dev
```
