# Contributing to LinguaAI Pro

Thanks for your interest in contributing! 🎉

## Getting Started
1. Fork the repository and clone your fork.
2. Install dependencies in both `backend` and `frontend`.
3. Create a `.env` file in each folder based on the provided `.env.example`.
4. Run `npm run dev` in both folders.

## Branching
- `main` — production-ready code
- `develop` — integration branch
- `feature/<name>` — new features
- `fix/<name>` — bug fixes

## Commit Messages
We follow [Conventional Commits](https://www.conventionalcommits.org/):
```
feat: add speech-to-text translation
fix: correct token refresh race condition
docs: update API documentation
```

## Pull Requests
1. Ensure `npm run lint` and `npm test` pass in both folders.
2. Fill out the PR template completely.
3. Link related issues.
4. Request review from a maintainer.

## Code Style
- TypeScript strict mode everywhere.
- Run `npm run format` before committing (also enforced by Husky).
