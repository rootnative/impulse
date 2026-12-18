<p align="center">
  <a href="https://rootnative.org/impulse/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/brand/impulse-mark-dark.svg" />
      <img src="assets/brand/impulse-mark.png" alt="Impulse logo" width="112" height="112" />
    </picture>
  </a>
</p>

<h1 align="center">Impulse</h1>

<p align="center">
  Declarative gestures for React Native, built on Gesture Handler.<br />
  A gesture is an intent, such as <code>useSwipe</code> or <code>usePinch</code>, not a builder chain. On iOS, Android, and the web.
</p>

<p align="center">
  <a href="https://github.com/rootnative/impulse/actions/workflows/ci-build.yml"><img src="https://github.com/rootnative/impulse/actions/workflows/ci-build.yml/badge.svg?branch=main" alt="Build and test status" /></a>
  <a href="https://github.com/rootnative/impulse/actions/workflows/deploy-web.yml"><img src="https://github.com/rootnative/impulse/actions/workflows/deploy-web.yml/badge.svg?branch=main" alt="Docs and demo deploy status" /></a>
  <a href="https://www.npmjs.com/package/@rootnative/impulse"><img src="https://img.shields.io/npm/v/@rootnative/impulse?label=npm&logo=npm&color=6B4FBB" alt="npm version of @rootnative/impulse" /></a>
  <img src="https://img.shields.io/badge/Expo_SDK-57_%7C_58_%7C_59-000020?logo=expo&logoColor=white" alt="Expo SDK 57, 58 and 59" />
  <img src="https://img.shields.io/badge/Gesture_Handler-2.32_%7C_3.3%2B-6B4FBB" alt="Gesture Handler 2.32, or 3.3 and later" />
  <img src="https://img.shields.io/badge/platforms-iOS_%7C_Android_%7C_Web_%28partial%29-6B4FBB" alt="Platforms: iOS, Android, and web (partial)" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT-6B4FBB" alt="MIT licence" /></a>
</p>

<p align="center">
  <a href="https://rootnative.org/impulse/example/"><b>Open the live demo</b></a>
  ·
  <a href="#-try-it">Try it</a>
  ·
  <a href="#-quick-start">Quick start</a>
  ·
  <a href="https://rootnative.org/impulse/introduction/">Documentation</a>
  ·
  <a href="https://rootnative.org/impulse/llms-full.txt">LLM docs</a>
</p>

<p align="center">
  <img src="assets/docs/screenshots/phone-double-tap.gif" alt="The useDoubleTap screen of the demo: one tap counts as a single tap, and two quick taps count as a double tap" width="30%" />
  &nbsp;
  <img src="assets/docs/screenshots/phone-drag.gif" alt="The useDrag screen of the demo: a row drags sideways to show Archive, and a box drags inside its bounds and stretches past them" width="30%" />
  &nbsp;
  <img src="assets/docs/screenshots/phone-long-press.gif" alt="The useLongPress screen of the demo: the card turns green while the press is held, then shows the hold time" width="30%" />
</p>

<p align="center"><sub>Recorded in the live web demo, with a mouse. The dot shows the pointer.</sub></p>

> **Status:** `0.0.3`. Eight intent hooks ship, with
> composition and coexistence. `useHover` and `useEdgeSwipe` are not written
> yet. Every intent was checked on an iOS simulator and an Android emulator.
> Nobody has tested the feel of a gesture yet.

## ✨ Features

| Feature | What it does |
| --- | --- |
| **Intents, not mechanisms** | One hook for each intent: tap, double tap, long press, drag, pan, swipe, pinch, and rotate. You don't set activation criteria by hand. |
| **Composition as data** | `useGestures([tap, doubleTap, pan], { mode: 'race' })` reads from left to right. A composed result can compose again. |
| **Three coexistence options** | Each hook takes `alongside`, `blocks`, and `deferTo`. Each option maps to exactly one relation of `react-native-gesture-handler` (RNGH). |
| **Stable gesture identity** | An inline callback never rebuilds the gesture, so `<GestureDetector>` doesn't attach it again in the middle of a drag. A test pins this. |
| **The callback name states its thread** | `onBegin`, `onUpdate`, and `onFinalize` are worklets. `onTap`, `onSwipe`, and `onDragEnd` run on the JS thread, and Impulse owns the boundary. |
| **Payloads for each intent** | A drag reports `{ translation, velocity, absolute, settled }`, not the flat fields of RNGH. |
| **Shared values out, no animation in** | Each hook returns shared values and a gesture. You animate them with the library that you already use. |
| **Accessibility, stated** | The docs page of each intent names its fallback for a screen reader and a keyboard. |
| **Web behaviour, stated** | The docs say what works in a browser, and what nobody has checked. |
| **Escape hatches** | `useRawGesture` gives you the mechanism. `@rootnative/impulse/gesture-handler` re-exports RNGH, so Impulse stays your only gesture import. |
| **One subpath for each hook** | `@rootnative/impulse/drag` ships only `useDrag`. The package has no side effects at import. |
| **A Jest preset** | `@rootnative/impulse/jest-preset` sets up the mocks in one line. |

## 🖐️ The intent hooks

| Hook | What it reports | Web |
| --- | --- | --- |
| [`useTap`](https://rootnative.org/impulse/use-tap/) | A single tap, and `isActive` for the pressed state | Works under a mouse |
| [`useDoubleTap`](https://rootnative.org/impulse/use-double-tap/) | Two taps, paired with a single tap | Works under a mouse |
| [`useLongPress`](https://rootnative.org/impulse/use-long-press/) | A press held past a duration, while the finger is down | Works under a mouse |
| [`useDrag`](https://rootnative.org/impulse/use-drag/) | An `x` and a `y` that follow the finger, with bounds and elastic | Works under a mouse |
| [`usePan`](https://rootnative.org/impulse/use-pan/) | The movement of each frame. Your screen owns the position. | Not checked |
| [`useSwipe`](https://rootnative.org/impulse/use-swipe/) | A pan judged at release: which way, and how hard | Not checked |
| [`usePinch`](https://rootnative.org/impulse/use-pinch/) | A two-finger pinch that owns its scale | Not checked |
| [`useRotate`](https://rootnative.org/impulse/use-rotate/) | A two-finger rotation that owns its angle, in degrees | Not checked |
| `useHover`, `useEdgeSwipe` | Designed, not written | — |

## 📱 Try it

<table>
  <tr>
    <th width="50%">In a browser</th>
    <th width="50%">On a phone</th>
  </tr>
  <tr>
    <td align="center">
      <a href="https://rootnative.org/impulse/example/"><b>rootnative.org/impulse/example</b></a>
      <br /><br />
      One screen for each intent.<br />
      You don't need an install or an account.
    </td>
    <td align="center">
      Clone this repository, then run<br />
      <code>pnpm install</code> and <code>pnpm run example</code>.
      <br /><br />
      Scan the QR code in the terminal with <b>Expo Go</b> for SDK 58.
    </td>
  </tr>
</table>

> [!NOTE]
> A browser has a mouse, not fingers. Only `useTap`, `useDoubleTap`,
> `useLongPress`, and `useDrag` were checked in a desktop browser. Use a phone
> to try the pinch, the rotation, and the swipe.

## 🚀 Quick start

```bash
npx expo install @rootnative/impulse react-native-gesture-handler react-native-reanimated react-native-worklets
```

`npx expo install` picks the peer versions that match your Expo SDK. Expo adds
the worklets Babel plugin for you. In a bare React Native app, add
`react-native-worklets/plugin` as the last Babel plugin. Then run
`npx pod-install` for iOS.

Render `<GestureHandlerRootView>` above every component that uses a gesture.
Wrap what your root component returns. With Expo Router, that's the root
layout, `src/app/_layout.tsx` in a new app:

```tsx
import { Stack } from 'expo-router'
import { StyleSheet } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <Stack />
    </GestureHandlerRootView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
})
```

Without Expo Router, wrap your `App` component the same way.

> [!WARNING]
> Without the root view, a gesture never fires. In development on iOS and
> Android, RNGH 3 throws an error that names the root view. On web
> and in a release build, nothing throws and nothing warns. If a gesture does
> nothing at all, check the root view first.

Then attach a gesture:

```tsx
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { GestureDetector, useTap } from '@rootnative/impulse'

export function TapCard() {
  const [taps, setTaps] = useState(0)
  const addTap = () => setTaps((count) => count + 1)
  const tap = useTap({ onTap: addTap })

  return (
    <GestureDetector gesture={tap.gesture}>
      <View
        style={styles.card}
        accessible
        accessibilityRole="button"
        accessibilityActions={[{ name: 'activate' }]}
        onAccessibilityAction={addTap}
      >
        <Text style={styles.label}>Taps: {taps}</Text>
      </View>
    </GestureDetector>
  )
}

const styles = StyleSheet.create({
  card: {
    width: 200,
    height: 120,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#5a3fa6',
  },
  label: { color: '#ffffff', fontSize: 18 },
})
```

Render `<TapCard />` on a screen. Each tap on the card adds one to the count.
VoiceOver and TalkBack can't see a tap gesture, so the view also declares the
`activate` action that they call.

> [!TIP]
> Import one hook from its subpath, such as `@rootnative/impulse/drag`. Then an
> app that uses one gesture doesn't ship the set.

## 💡 Why Impulse

RNGH is a good library. It gives you **mechanisms**: activation
criteria, gesture relations, and state machines. It leaves each **intent** to
you. So each app builds swipe to dismiss, double tap, and pinch from `Pan` and
its own maths again. Each copy gets the traps wrong in its own way.

The same horizontal drag inside a vertical scroll view, twice:

```tsx
// RNGH
const x = useSharedValue(0)
const start = useSharedValue(0)

const pan = useMemo(
  () =>
    Gesture.Pan()
      .activeOffsetX([-10, 10])
      .onStart(() => {
        start.value = x.value
      })
      .onUpdate((e) => {
        x.value = start.value + e.translationX
      })
      .onEnd((e) => {
        runOnJS(commit)(e.translationX > 100)
      }),
  [],
)
```

```tsx
// Impulse
const drag = useDrag({
  axis: 'x',
  onDragEnd: (e) => commit(e.translation.x > 100),
})
```

`drag.x` is a shared value that keeps its position across gestures, so the
`start.value` step is gone. `axis: 'x'` sets a horizontal threshold, so the
list still scrolls and the drag needs no relation. The step to the JS thread
is the job of Impulse, not yours.

## 🧭 How it works

```mermaid
flowchart LR
  subgraph app ["Your component"]
    direction LR
    hook["Intent hook<br/>useDrag, useSwipe, ..."] --> detector["GestureDetector"]
  end
  hook -->|builds once| rngh["RNGH<br/>activation and relations"]
  rngh -->|phase worklets| values[("Shared values<br/>x, y, scale, angle")]
  rngh -->|scheduleOnRN| intent["Intent callbacks<br/>onTap, onSwipe, onDragEnd"]
  values --> anim["Your animation code"]
```

- **The gesture is built once.** An inline callback goes through a ref, so a
  new render doesn't make a new gesture.
- **The callback name states its thread.** A phase callback runs on the UI
  thread. An intent callback runs on the JS thread, and Impulse crosses the
  boundary for you.
- **Impulse detects. It doesn't animate.** It ships no springs, no
  transitions, and no components. A bridge to
  [`@rootnative/inertia`](https://www.npmjs.com/package/@rootnative/inertia) is
  planned as an optional subpath, and Impulse will never require an animation
  library.

### Impulse or `@rootnative/inertia-gestures`?

Both build on RNGH, and both ship a `useDrag`, a `usePan`, and a
`useSwipe`. The names are the same, but the products are different.
[`@rootnative/inertia-gestures`](https://www.npmjs.com/package/@rootnative/inertia-gestures)
requires `@rootnative/inertia` and gives back an `animatedStyle` that already
knows the bounds and the spring back. Impulse requires no animation library and
gives back the gesture and its values. Use `-gestures` to make a `Motion.*`
component follow a finger. Use Impulse for the gesture itself.

## 📅 Runtime

Impulse runs on three Expo SDKs. A bare React Native app works on the same
versions.

| Expo SDK | React | React Native | RNGH | Reanimated | Worklets | Impulse |
| --- | --- | --- | --- | --- | --- | --- |
| 57 | 19.2.3 | 0.86 | 2.32 | 4.5 | 0.10 | `0.0.4` or later |
| 58 | 19.3.0 | 0.88 | 3.3 | 4.7 | 0.13 | `0.0.1` or later |
| 59 | 19.3.0 | 0.89 | 3.5 | 4.8 | 0.14 | `0.0.3` or later |

A breaking release starts a new line, such as `0.1.x` after `0.0.x`. When a
new line drops an Expo SDK, this section names the older line for that SDK.
It also gives the install command, such as
`npm install @rootnative/impulse@~0.0.3`. That line still gets fixes for
crashes, security problems, and problems that you report.

| Peer | Range |
| --- | --- |
| `react` | `~19.2.3 \|\| >=19.3.0 <20.0.0` |
| `react-native` | `~0.86.0 \|\| ~0.88.0 \|\| ~0.89.0` |
| `react-native-gesture-handler` | `~2.32.0 \|\| >=3.3.0 <4.0.0` |
| `react-native-reanimated` | `~4.5.0 \|\| ~4.7.0 \|\| ~4.8.0` |
| `react-native-worklets` | `~0.10.0 \|\| ~0.13.0 \|\| ~0.14.0` |

Each range has one part for each SDK. Reanimated and Worklets are locked to
each other: Reanimated 4.5 needs Worklets 0.10, 4.7 needs 0.13, and 4.8
needs 0.14. Keep the two on the versions of one SDK. A mix doesn't install.

Impulse builds its gestures with the builder API of RNGH
(`Gesture.Pan()`), which RNGH 2 and RNGH 3 both have. RNGH 3 marks that API
as deprecated, and it still runs it. A gesture from the RNGH 3 hook API
(`usePanGesture`) doesn't compose with an Impulse gesture.

## 🗺️ Roadmap

| Milestone | State |
| --- | --- |
| 1. Composition and coexistence | Done. The gate (a horizontal `useDrag` in a vertical `ScrollView`, and a tap with a double tap) passed on Android and iOS. The feel is not tested. |
| 2. The intent set | Eight of ten intents ship. `useHover` and `useEdgeSwipe` are designed, not written. |
| 3. The Inertia bridge | Not started. `@rootnative/impulse/inertia` will turn a release payload into an Inertia release animation. |

Each milestone gate needs a pass on real hardware. A test runner can't tell
you if a horizontal drag inside a vertical `ScrollView` feels right. Read the
[roadmap](https://rootnative.org/impulse/roadmap/) for the detail.

## 🤖 Docs for AI agents

The package ships an [llms.txt](https://llmstxt.org/) file with the exact API
of its version: `node_modules/@rootnative/impulse/llms.txt`. The docs site
serves [llms.txt](https://rootnative.org/impulse/llms.txt), an overview,
and [llms-full.txt](https://rootnative.org/impulse/llms-full.txt), the
full API reference. The
[AI agents page](https://rootnative.org/impulse/ai/) explains the two
files.

## 📚 Documentation

| Page | Read it to |
| --- | --- |
| [Introduction](https://rootnative.org/impulse/introduction/) | Learn what Impulse does differently from raw RNGH |
| [Installation](https://rootnative.org/impulse/installation/) | Install the peers, add the root view, and see the status of each platform |
| [Composition](https://rootnative.org/impulse/composition/) | Combine gestures with `useGestures` in race, simultaneous, or exclusive mode |
| [Coexistence](https://rootnative.org/impulse/coexistence/) | Choose between `alongside`, `blocks`, and `deferTo` next to a scroll view |
| [Threads and callbacks](https://rootnative.org/impulse/threads/) | Learn which callbacks are worklets and which run on the JS thread |
| [Raw gestures](https://rootnative.org/impulse/raw-gestures/) | Use `useRawGesture` when no intent fits |
| [RNGH interop](https://rootnative.org/impulse/gesture-handler/) | Use an RNGH primitive through `@rootnative/impulse/gesture-handler` |
| [Web behaviour](https://rootnative.org/impulse/web/) | See what each intent does in a browser, and what nobody has checked |
| [Testing](https://rootnative.org/impulse/testing/) | Test gestures in Jest with the preset |
| [Roadmap](https://rootnative.org/impulse/roadmap/) | See each milestone and its gate |

## 🧰 Tech stack

| Layer | Technology |
| --- | --- |
| Runtime | React 19.2 or 19.3, React Native 0.86, 0.88 or 0.89, Expo SDK 57, 58 or 59 |
| Gestures | `react-native-gesture-handler` 2.32 or 3.3 and later (the builder API), with Reanimated 4.5, 4.7 or 4.8 and its Worklets as peers |
| Language | TypeScript 5, strict mode |
| Build | tsup (ESM output), Turborepo |
| Package manager | pnpm 10 |
| Tests | Jest 29, `@testing-library/react-native`, and the RNGH Jest utilities |
| Docs | Docusaurus 3 |
| Delivery | GitHub Actions, GitHub Pages, and npm with trusted publishing |

## 🔧 Development

You need Node.js 24 (the version in `.nvmrc`) and pnpm 10.

```bash
git clone https://github.com/rootnative/impulse.git
cd impulse
pnpm install
```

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

<details>
<summary>Repository layout</summary>

| Path | What it is |
| --- | --- |
| [packages/core/](packages/core/) | `@rootnative/impulse`, the whole public surface |
| [docs/](docs/) | The Docusaurus site. Its build also carries the web build of the example app. |
| [example/](example/) | The Expo app, one screen for each intent. A pass on a device is a release requirement. |
| [scripts/](scripts/) | `build-llms.mjs`, `check-versions.mjs`, and `build-brand.mjs` |

Inside `packages/core/src`:

| Path | What it is |
| --- | --- |
| `intents/` | One file for each intent hook |
| `compose/` | `useGestures`, the only place that uses the `Race`, `Simultaneous`, and `Exclusive` of RNGH |
| `relations/` | The resolution of `alongside`, `blocks`, and `deferTo` to the three relations of RNGH |
| `raw/` | `useRawGesture`, the escape hatch |
| `internal/` | Not public. The shared memo helper, `useLatestCallback`, `useStableList`, and the dev warnings. |
| `gesture-handler/` | The re-exports of RNGH, pinned to reference identity by a test |

</details>

## 🔒 Security

To report a vulnerability, read [SECURITY.md](SECURITY.md).

## 🙏 Credits

- [React Native Gesture Handler](https://docs.swmansion.com/react-native-gesture-handler/)
  and [Reanimated](https://docs.swmansion.com/react-native-reanimated/) by
  Software Mansion recognise and run every gesture.

## 📄 Licence

[MIT](LICENSE) © 2026 Root Native
