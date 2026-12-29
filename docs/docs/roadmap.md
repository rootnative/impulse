---
id: roadmap
title: Roadmap
description: What ships today, what is designed but not written, and what is out of scope on purpose.
---

# Roadmap

Impulse is at `0.0.6`. This page says what exists, so nothing on this
site reads as a promise.

## What ships today

| | Hook | |
| --- | --- | --- |
| ✅ | [`useTap`](/use-tap) | A single tap |
| ✅ | [`useDoubleTap`](/use-double-tap) | Two taps in quick succession |
| ✅ | [`useLongPress`](/use-long-press) | A press held past a duration |
| ✅ | [`useDrag`](/use-drag) | A drag, streaming where it is |
| ✅ | [`usePan`](/use-pan) | A pan, streaming how the finger moved |
| ✅ | [`useSwipe`](/use-swipe) | A pan judged at release, with a direction |
| ✅ | [`usePinch`](/use-pinch) | A two-finger pinch that owns its scale |
| ✅ | [`useRotate`](/use-rotate) | A two-finger rotation, in degrees |
| ✅ | [`useGestures`](/composition) | Composition under one relation |
| ✅ | [`useRawGesture`](/raw-gestures) | The mechanism-level escape hatch |
| ✅ | [`alongside` / `blocks` / `deferTo`](/coexistence) | Coexistence, on every hook |

## Designed, not written

**Don't import these.** They are decisions, not features that exist.

`useHover` · `useEdgeSwipe`

## The Inertia bridge

`@rootnative/impulse/inertia` isn't written yet. It will adapt a release payload
into the release transitions of
[`@rootnative/inertia`](https://rootnative.org/inertia/).

It will be an **optional** subpath. Impulse will never require an animation
library. That is the reason it is a separate package.

## Known gaps

The gaps you can hit:

- **RNGH drops a relation against React Native's `ScrollView`, or RNGH 3's
  `ScrollView`.** The ref carries no `handlerTag`, so RNGH
  installs nothing. Impulse warns once in development when it can see the
  problem, which is when the ref is filled before the gesture mounts. A target
  that mounts later stays silent. Use RNGH's `LegacyScrollView`, or with RNGH
  2 its `ScrollView`. See
  [Coexistence](/coexistence).
- **A missing `<GestureHandlerRootView>` fails silently on web and in a release
  build.** In development on iOS and Android, RNGH 3 throws an error
  that names the root view. Impulse adds no warning of its own, because RNGH
  doesn't export the context that would let it detect a missing root view.
- **Impulse reports a cancel, but the velocity that comes with it is not a
  throw.** Every end callback fires on both paths and carries `cancelled`. The
  finger never lifted on the cancelled path, so a spring on `velocity` flings
  a view that the finger never released. See [Web behaviour](/web).
- **A relation target needs a cast.** RNGH types it as a ref to a component
  *type*, and `ref={}` doesn't produce that type.
- **`useLongPress`'s `maxDistance` cancels an active press on web**, against
  RNGH's own documented contract. Hold-then-drag doesn't work there at the
  default.
- **The defaults aren't tuned on a phone.** They are design choices. The drag
  threshold, `useSwipe`'s `commitDistance` and `useDoubleTap`'s `maxDelay` work
  on a simulator and an emulator. `useSwipe`'s `commitSpeed` of 800 points per
  second isn't checked, because neither of them can make a flick that fast.
- **`usePinch` and `useRotate` have no threshold.** Neither RNGH recognizer
  exposes one. So their coexistence rests on a relation alone.
- **`usePinch`'s `elastic` has no recommended value.** `useDrag` defaults it to
  `0` and the example screen invented `0.35`. Impulse also computes the
  resistance on the scale, not on its logarithm. So a pull below `min` resists
  differently from a pull above `max` by the same factor. Only a hand can tell
  whether that feels wrong.
- **Web is surveyed by hand, not by tests.** No jsdom test exists for any
  intent.

## Out of scope indefinitely

These are not "later". They are decisions.

- **Components.** No `<Swipeable>`, no drawer, no carousel. A component makes
  layout and styling decisions that a gesture library must not make.
- **An animation vocabulary.** No springs, no transitions, no easing. Hooks
  return values; the consumer animates them.
- **A design system.** No haptics policy, no platform-conditional feel.
- **Solving keyboard accessibility for gestures.** Impulse names the fallback on
  every intent page. It doesn't invent a keyboard gesture model.

## Before `1.0.0`

We must validate the API against **one component library and one independent
application**. Neither has to be ours, and the example app doesn't count.

An API co-designed with its only consumer can't show the assumptions the two
share. A major version lock makes shared assumptions permanent.

`1.0.0` is the API stability lock, not a quality signal.
