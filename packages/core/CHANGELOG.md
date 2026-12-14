# Changelog

All notable changes to `@rootnative/impulse` are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Versions follow modified semver: a breaking change bumps the middle digit (`0.1.0`), and fixes and additions bump the last digit (`0.0.2`).

## [Unreleased]

This section holds every change since `0.0.1`.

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

## [0.0.0-alpha.3] - 2026-11-22

The fourth alpha. Documentation only: no runtime change. The docs, the package README and `llms.txt` fix wrong facts, and the cancel path is written once.

### Documentation

- **`SECURITY.md` no longer says that nothing is published.**
- **The README says what happens when the finger moves during a long press.** It said that the finger may travel freely after recognition. That is the contract of RNGH. On the web, a move past `maxDistance` during a hold cancels the press, and native isn't checked.
- **The intent callbacks are listed in full.** The Threads page listed 6 of the 14 intent callbacks. The web page, the README and the `IntentEndInfo` doc comment named 4 of the 8 end callbacks that take `IntentEndInfo`.
- **The AI page gives the right size for a bound in radians.** It said that `Math.PI / 4`, read as degrees, gives a range 40 times too wide. It gives a range about 57 times too narrow.
- **The install page lists the subpaths of all eight intents, and the README says that eight intents ship.**
- **The full cancel-path contract is on the Threads and callbacks page.** Each intent page keeps a short version and the facts of its own intent.
- **Some links into the docs changed.** Eleven headings now use contractions, such as "What Impulse doesn't do", so their anchors changed. A link to an old anchor opens the page at the top.

[unreleased]: https://github.com/rootnative/impulse/compare/core@0.0.1...HEAD
[0.0.1]: https://github.com/rootnative/impulse/releases/tag/core@0.0.1
[0.0.0-alpha.3]: https://github.com/rootnative/impulse/releases/tag/core@0.0.0-alpha.3
