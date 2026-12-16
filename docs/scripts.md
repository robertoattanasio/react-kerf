# Scripts

## Development

### `npm run dev`

```sh
tsc --watch --preserveWatchOutput
```

Compiles the sources into `dist` and recompiles on every save. Use it while a site consumes the package locally.

### `npm run build`

```sh
rm -rf dist && tsc
```

Empties `dist` and compiles the sources into it: JavaScript, `.d.ts` declarations and source maps.

### `npm run ts:check`

```sh
tsc --noEmit
```

Type-checks the sources without writing any file.

## Release

### `npm run build:release`

```sh
npm run ts:check && npm run build && npm pack && changeset publish && git push --follow-tags
```

Stops at the first step that fails.

| Step                     | Does                                                                   |
| ------------------------ | ---------------------------------------------------------------------- |
| `npm run ts:check`       | type-checks                                                            |
| `npm run build`          | compiles                                                               |
| `npm pack`               | writes the `.tgz` that would be published, to check its contents       |
| `changeset publish`      | publishes the version in `package.json` to GitHub Packages and tags it |
| `git push --follow-tags` | pushes the commits and the tag                                         |

Needs a token with the `write:packages` scope in `~/.npmrc`.
