# Contributing to Impulse

Thanks for your help. Keep each change small, so that a reviewer can check it.

## Before you start

Comment on the issue that you want to work on. Wait until a maintainer assigns
it to you, and then start. Then two people don't do the same work.

A bot checks this on each pull request that fixes an issue. Put
`Fixes #<number>` in the description of the pull request.

## Setup

You need Node.js 24 (the version in `.nvmrc`) and pnpm 10.

```bash
git clone https://github.com/rootnative/impulse.git
cd impulse
pnpm install
pnpm run build
```

## Commands

| Command | What it does |
| --- | --- |
| `pnpm run build` | Builds the package with Turborepo |
| `pnpm run dev` | Builds in watch mode |
| `pnpm run typecheck` | Runs `tsc --noEmit` |
| `pnpm run test` | Runs Jest |
| `pnpm run lint` | Runs ESLint |
| `pnpm run example` | Starts the Expo dev server of the example app |
| `pnpm run docs:dev` | Starts the docs site |
| `pnpm run build:llms` | Writes `llms.txt` and `llms-full.txt` again after a docs change |
| `pnpm run check:versions` | Checks that each version reference agrees with the package |
| `pnpm run preflight` | Runs the full gate that CI runs before a release |

To run one test, name the package first:

```bash
pnpm --filter @rootnative/impulse test -- gestureIdentity
```

To start the example on one platform, run `pnpm run example:ios`,
`pnpm run example:android`, or `pnpm run example:web`.

## Where the code is

The package is in [packages/core/](packages/core/). Inside `src`:

| Path | What it is |
| --- | --- |
| `intents/` | One file for each intent hook |
| `compose/` | `useGestures`, the only place that uses the `Race`, `Simultaneous`, and `Exclusive` of `react-native-gesture-handler` (RNGH) |
| `relations/` | The resolution of `alongside`, `blocks`, and `deferTo` to the three relations of RNGH |
| `raw/` | `useRawGesture`, the escape hatch |
| `internal/` | Not public. The shared memo helper, `useLatestCallback`, `useStableList`, and the dev warnings. |
| `gesture-handler/` | The re-exports of RNGH, pinned to reference identity by a test |

## Proof that the change runs

Run your change in the example app on a device, a simulator, or an emulator
before you open a pull request. You can use AI to write the code, but run it
yourself.

Add both of these to the description:

- A screenshot or a video. For a gesture or an animation, add a video. Edit
  the description in the browser, and drop the file in.
- A line that says where you ran it, such as
  `Tested on: iPhone 16 simulator, iOS 18.6`.

A bot checks this on a pull request that changes the code of a package or the
example app. If your change has nothing to show, say so in the description. A
maintainer then turns the check off.

## Code style

- The code has no semicolons. It uses single quotes and trailing commas.
- Don't put a style object inline in JSX. Move it to a `const`, a `useMemo`,
  or `StyleSheet.create`.
- After you edit a code file, run Prettier on that file only
  (`npx prettier --write path/to/file.ts`). Prettier doesn't format Markdown
  here, so write it by hand.
