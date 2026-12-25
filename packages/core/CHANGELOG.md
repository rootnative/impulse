# Changelog

All notable changes to `@rootnative/impulse` are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versions follow modified semver: a breaking change bumps the middle digit (`0.1.0`), and fixes and additions bump the last digit (`0.0.2`).

## [Unreleased]

This section holds every change since `0.0.6`.

## [0.0.6] - 2026-12-25

Impulse warns in development when a worklet calls a helper that is defined below it. No API changed.

### Added

- **A development warning for a worklet helper that is `undefined`.** JavaScript doesn't hoist a worklet, so a worklet above its helper captures `undefined`. On iOS and Android, the call then throws on the first touch, and the app can close with no error in the Metro log. Impulse now checks `onBegin`, `onUpdate`, `onFinalize`, and the worklets they capture. It warns once, before the first touch, and names the hook, the callback, and the helper. A call that tests the value first, such as `onChange?.()`, gives no warning.
- **The docs explain the declaration order of worklets.** The threads page shows the wrong order, the error on each platform, and the fix. The testing page says why a Jest pass doesn't prove that the order is correct.

## [0.0.5] - 2026-12-21

A docs release, with no change to the code. The docs say what a gesture that is off does to the gestures it `blocks`, and they add a recipe for a drag in a zoomed view.

### Added

- **A "Drag in a zoomed view" recipe on the `useDrag` page.** `useDrag` has no scale: its translation and position are in screen points. The recipe keeps the position of the item in canvas units, divides the translation by the zoom, and clamps in canvas units. No code changed.

### Fixed

- **The docs say what a gesture that is off does to the gestures it `blocks`.** They run as if it failed, so a drag with `enabled: false` doesn't hold back a scroll view or a pan that it blocks. The `enabled` doc comment of each intent hook, its row on each hook's page, and the coexistence page say so. The "Drag only the selected item" recipe drops its conditional `blocks`: plain `blocks` works. No code changed.

## [0.0.4] - 2026-12-18

Impulse accepts the runtime of Expo SDK 57 again, next to Expo SDK 58 and 59. No API changed.

### Added

- **Impulse accepts the runtime of Expo SDK 57.** The peer ranges take React 19.2.3, React Native 0.86, RNGH 2.32, Reanimated 4.5 and `react-native-worklets` 0.10. Each range has one more part (`react-native ~0.86.0 || ~0.88.0 || ~0.89.0`). Keep Reanimated and worklets on the versions of one SDK: Reanimated 4.5 needs worklets 0.10.
- **The relation warning names the RNGH 2 fix.** With RNGH 2, the `ScrollView` and `FlatList` of `@rootnative/impulse/gesture-handler` carry a handler tag, and the `Legacy` names don't exist. The warning now says so, next to the RNGH 3 fix.

## [0.0.3] - 2026-12-17

Impulse accepts the runtime of Expo SDK 59, next to Expo SDK 58. No API changed.

### Added

- **Impulse accepts the runtime of Expo SDK 59.** The peer ranges take React Native 0.89, Reanimated 4.8 and `react-native-worklets` 0.14, next to React Native 0.88, Reanimated 4.7 and worklets 0.13 of Expo SDK 58. Each range has one part for each SDK (`react-native ~0.88.0 || ~0.89.0`), so keep Reanimated and worklets on the versions of one SDK: Reanimated 4.8 needs worklets 0.14. RNGH 3.5, the version of Expo SDK 59, was already in the range.

## [0.0.2] - 2026-12-16

A docs release, with no change to the code. On the npm page, the license link of the README works, and the README and the package description start with one line that says what Impulse is.

### Fixed

- **The license link of the README works on the npm page.** It was relative, and npm can't follow a relative link. It's a full URL now.

## [0.0.1] - 2026-12-15

The first stable version. Impulse gives you one React Native hook for each gesture intent, on top of `react-native-gesture-handler` (RNGH). It targets the Expo SDK 58 band. The docs are at [rootnative.org/impulse](https://rootnative.org/impulse/), and the old `rootnative.github.io/impulse` links redirect there.

### Intent hooks

- **Eight hooks:** `useTap`, `useDoubleTap`, `useLongPress`, `useDrag`, `usePan`, `useSwipe`, `usePinch`, and `useRotate`. Each one returns shared values, a `gesture` for `<GestureDetector>`, and a `ref` for relations.
- **The callback name says the thread.** `onBegin`, `onUpdate`, and `onFinalize` are worklets. Intent callbacks, such as `onTap` and `onDragEnd`, run on the JS thread, and Impulse owns the step between the two.
- **Each end callback reports a cancel.** It takes `IntentEndInfo` as its second argument, and `cancelled` says how the gesture ended.
- **`useDrag`, `usePinch`, and `useRotate` own their value.** The position, the scale, and the angle accumulate across gestures, with `bounds` or `min` and `max`, and an `elastic` end. `settled` says where the value belongs after a release. `useRotate` reports degrees.
- **`usePan` reports movement, not position.** It gives a `change` for each frame, and your screen adds it up.
- **`useSwipe` is judged at release.** A swipe commits after `commitDistance` (80 points) or at `commitSpeed` (800 points per second). `directions` is also the activation criterion.
- **On Android, `usePan`, `useDrag`, and `useSwipe` follow the midpoint of the fingers,** the same as on iOS and web.

### Composition and coexistence

- **`useGestures(list, { mode })`** composes the gestures you own with `race`, `simultaneous`, or `exclusive`. A tap and a double tap use `exclusive`, with the double tap first.
- **`alongside`, `blocks`, and `deferTo`** relate a gesture to one you don't own, such as a scroll view. Each one maps to one RNGH relation. A gesture on one axis inside a scroll view needs no relation. Don't use `deferTo` with a scroll view.
- **A relation target must carry a handler tag.** Use `LegacyScrollView` or `LegacyFlatList` from `@rootnative/impulse/gesture-handler`. Impulse warns in development when a target has no tag.
- **`useRawGesture`** takes an RNGH builder for a recognizer that the hooks don't model, with the same relations and `ref`.
- **A gesture keeps its identity.** An inline callback or an inline option doesn't rebuild it.

### Imports and tests

- **One subpath for each hook,** such as `@rootnative/impulse/drag`, plus `/compose`, `/raw`, and `/gesture-handler`. The last one re-exports RNGH's own primitives, so Impulse can be your only gesture import.
- **`@rootnative/impulse/jest-preset`** sets up the RNGH and Reanimated mocks for your Jest run.
- **The package ships ESM, its `src`, and an `llms.txt`** with the API of the installed version.

### Platforms and limits

- **iOS and Android are supported.** An iOS simulator and an Android emulator drove every intent. No physical device ran them, and the defaults have no feel result.
- **Web is partial.** `useTap`, `useDoubleTap`, `useLongPress`, and `useDrag` work under a mouse in a desktop browser. The other four intents aren't checked.
- **On Android, a scroll view can take a pinch or a rotation** whose finger first moves up or down.
- **A relation target needs a cast** (`as unknown as GestureReference`), because RNGH types it as a ref to a component type.
- **`useHover` and `useEdgeSwipe` aren't written.**

[unreleased]: https://github.com/rootnative/impulse/compare/core@0.0.6...HEAD
[0.0.6]: https://github.com/rootnative/impulse/releases/tag/core@0.0.6
[0.0.5]: https://github.com/rootnative/impulse/releases/tag/core@0.0.5
[0.0.4]: https://github.com/rootnative/impulse/releases/tag/core@0.0.4
[0.0.3]: https://github.com/rootnative/impulse/releases/tag/core@0.0.3
[0.0.2]: https://github.com/rootnative/impulse/releases/tag/core@0.0.2
[0.0.1]: https://github.com/rootnative/impulse/releases/tag/core@0.0.1
