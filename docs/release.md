# Release

## Steps

1. Describe the change.

   ```sh
   npx changeset
   ```

   Asks for the bump (patch, minor, major) and a summary, and writes them in `.changeset/`.

2. Apply it.

   ```sh
   npx changeset version
   ```

   Bumps `version` in `package.json` and adds the summary to `CHANGELOG.md`.

3. Commit the new version.

   ```sh
   git commit -am "Release x.y.z"
   ```

4. Publish.

   ```sh
   npm run build:release
   ```

   See [scripts.md](./scripts.md#npm-run-buildrelease).

## Requirements

- A GitHub token with the `write:packages` scope in `~/.npmrc`.
