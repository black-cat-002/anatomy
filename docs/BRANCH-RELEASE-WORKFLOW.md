# Git workflow — production and development separation

## Branches

- `main` — production branch. It is the only branch that triggers `deploy.yml` and updates the public GitHub Pages website.
- `develop` — active development branch. Pushes run `validate-development.yml` (install and build only); they never deploy to the public Pages website.

## Release process

1. Implement and test changes on `develop`.
2. Confirm the development validation workflow passes.
3. Create a Pull Request from `develop` into `main`.
4. Review the diff, content provenance, licenses, mobile/desktop behavior, and build result.
5. Merge only after the release is approved. A merge to `main` triggers the production Pages deployment.
6. If deployment fails, revert the production merge or fix forward on `main`; continue development on `develop`.

## Production safety

The current public website is associated with `main`. Development commits must not be pushed directly to `main`. The GitHub Pages workflow intentionally listens only to `main`; the development workflow does not upload Pages artifacts or call the deploy action.

GitHub branch protection / required-review rules are not configured by this automation. A repository administrator should enable branch protection for `main` in Settings → Branches (require pull requests and passing status checks) to enforce this policy at the server level.
