<!--
  Absolute URL, not a relative path: this README is the npm package page, and
  npm does not resolve repository-relative image paths.
-->
<img src="https://raw.githubusercontent.com/rootnative/impulse/main/assets/brand/impulse-mark.png" alt="" width="88" height="88" />

# @rootnative/impulse

[![npm](https://img.shields.io/npm/v/@rootnative/impulse.svg)](https://www.npmjs.com/package/@rootnative/impulse)
[![Gesture Handler 3](https://img.shields.io/badge/gesture--handler-3.x-6B4FBB)](https://docs.swmansion.com/react-native-gesture-handler/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/rootnative/impulse/blob/main/packages/core/LICENSE)

Declarative gestures for React Native, built on [Gesture Handler](https://docs.swmansion.com/react-native-gesture-handler/) (RNGH). You write a gesture as an intent, not as a builder chain.

> **Status:** `0.0.5`. Today the package ships the composition and coexistence core (`useGestures`, `useRawGesture`, and the `alongside` / `blocks` / `deferTo` options), eight intent hooks (**`useTap`, `useDoubleTap`, `useLongPress`, `useDrag`, `usePan`, `useSwipe`, `usePinch`, and `useRotate`**), and the `@rootnative/impulse/gesture-handler` interop subpath. `useHover` and `useEdgeSwipe` are **not implemented**. A device sweep on 2026-09-19 measured the activation criteria that a scripted touch can reach. Nobody has tested how a gesture feels. See the [CHANGELOG](https://github.com/rootnative/impulse/blob/main/packages/core/CHANGELOG.md).

## Install

```sh
npx expo install @rootnative/impulse react-native-gesture-handler react-native-reanimated react-native-worklets
```

In an Expo app, `npx expo install` picks the peer versions that match your SDK, and `babel-preset-expo` adds the worklets Babel plugin. You don't change Babel. In a bare React Native app, install the four packages with your package manager. Add `react-native-worklets/plugin` as the last Babel plugin. Then run `npx pod-install` for iOS. See [Installation](https://rootnative.org/impulse/installation/).

**Peer dependencies:** `react ~19.2.3 || >=19.3.0 <20.0.0`, `react-native ~0.86.0 || ~0.88.0 || ~0.89.0`, `react-native-gesture-handler ~2.32.0 || >=3.3.0 <4.0.0`, `react-native-reanimated ~4.5.0 || ~4.7.0 || ~4.8.0`, `react-native-worklets ~0.10.0 || ~0.13.0 || ~0.14.0`. These are the versions of Expo SDK 57, 58 and 59.

**Platforms:** iOS and Android are supported. An iOS simulator and an Android emulator drove every intent, and no physical device ran them. Web is partial: `useTap`, `useDoubleTap`, `useLongPress`, and `useDrag` work under a mouse in a desktop browser, and the other four intents aren't checked. Web needs `react-dom` and `react-native-web`. Electron, macOS, and Windows are not tested. See [Platforms](https://rootnative.org/impulse/installation/#platforms).

Wrap your app in `<GestureHandlerRootView>`. Without it a gesture never fires. In development on iOS and Android, RNGH 3 throws an error that names the root view. On web and in a release build, nothing happens and nothing logs.

## Impulse or `@rootnative/inertia-gestures`?

Both build on RNGH, and both ship a `useDrag`, a `usePan`, and a `useSwipe`. They answer different questions, and the peer list is the fastest way to tell them apart.

| | `@rootnative/impulse` | `@rootnative/inertia-gestures` |
| --- | --- | --- |
| Animation library required | No | Yes. `@rootnative/inertia` is a required peer |
| `useDrag` gives you | `gesture`, `ref`, and shared values | an `animatedStyle` `transform` fragment, plus `dragX` / `dragY` |
| Bounds and spring-back | Not included. Impulse starts no animation | Included |

Use **`-gestures`** when you want a `Motion.*` component to follow a finger and spring back, and you already use Inertia. Use **Impulse** when you want the gesture itself: to drive your own values, to compose recognizers, or in an app that has no animation library.

Neither is a replacement for the other, and `-gestures` is not deprecated.

## What ships today

### The intent hooks

Eight ship today. Each one returns `{ gesture, ref, isActive }` plus the values of its own intent. Each one takes the same `alongside` / `blocks` / `deferTo` options.

**The callback name states its thread.** A callback named for what happened (`onTap`, `onDoubleTap`, `onLongPress`, `onDragEnd`, `onSwipe`) runs on the JS thread. It can set React state directly, because Impulse owns the `scheduleOnRN` boundary. A callback named for a phase (`onBegin`, `onUpdate`, `onFinalize`) is a worklet and runs on the UI thread. There is no flag to set and no `scheduleOnRN` to write.

#### `useTap`

```tsx
import { GestureDetector, useTap } from '@rootnative/impulse'
import Animated, { useAnimatedStyle } from 'react-native-reanimated'

const tap = useTap({
  onTap: (event) => select(event.x, event.y),
})

// `isActive` is a shared value, so a pressed state costs no re-render.
const style = useAnimatedStyle(() => ({
  opacity: tap.isActive.value ? 0.55 : 1,
}))

return (
  <GestureDetector gesture={tap.gesture}>
    <Animated.View style={style} />
  </GestureDetector>
)
```

The payload is shaped by intent, not passed through: `{ x, y, absolute: { x, y }, pointers }`. RNGH's flat `absoluteX` / `absoluteY` never reach you.

**Activation criteria.** Both are Impulse's decision:

| Option | Default | Note |
| --- | --- | --- |
| `maxDuration` | `500` ms | RNGH's own default. Impulse restates it, so an RNGH release can't move it. |
| `maxDistance` | `10` points | **Not** RNGH's behaviour. RNGH leaves the slop to the platform, so one operating system accepts a tap and the other rejects the same tap. |
| `pointers` | `1` | Raise it for a two-finger tap. |

The device sweep of 2026-09-19 didn't test either default.

**Accessibility.** A tap gesture is invisible to a screen reader and unreachable from a keyboard, and this hook doesn't fix that. Whatever the tap does must be reachable another way: the same action on a `<Pressable>`, or `accessibilityActions` on the view. A tap-only control is a bug, not a trade-off.

**Web.** A single-finger tap behaves as it does on native. `pointers` above 1 is unreliable, because a mouse reports one pointer and touch emulation varies by browser.

#### `useDoubleTap`

Two taps in quick succession. It shares the payload and the `maxDistance` of `useTap`. A double tap that accepts less travel than a single tap on the same view is a difference nobody asked for.

```tsx
import { GestureDetector, useDoubleTap, useGestures, useTap } from '@rootnative/impulse'

// maxDelay is 500 ms by default. 250 halves the wait of the single tap.
const double = useDoubleTap({ maxDelay: 250, onDoubleTap: zoomIn })
const tap = useTap({ onTap: select })

// The double tap first, and the mode is `exclusive`.
const { gesture } = useGestures([double, tap], { mode: 'exclusive' })
```

**The pair with a single tap is the hard part, and `race` is the wrong mode.** A single tap recognizes on the first release, so under `race` it wins every time and the double tap never fires. `exclusive` makes the single tap wait for a possible second tap. That wait is `maxDelay` long, on every ordinary tap. A lower `maxDelay` buys the latency back.

| Option | Default | Note |
| --- | --- | --- |
| `maxDelay` | `500` ms | RNGH's own default, and the latency a composed single tap pays. 250–300 is closer to what the platforms use. |
| `maxDuration` | `500` ms | Per tap, not for the pair. |
| `maxDistance` | `10` points | Impulse's number, the same as `useTap`'s. |

A view that needs only a double tap needs no composition. Use the hook alone. Impulse doesn't model three taps and up. Build one with `useRawGesture` and `Gesture.Tap().numberOfTaps(3)`.

**Accessibility.** Worse than a tap: VoiceOver and TalkBack both consume a double tap as their own activation gesture, so a screen-reader user can't reach this at all. Offer the action explicitly somewhere else.

#### `useLongPress`

A press held past a duration. **`onLongPress` fires while the finger is still down.** That is the difference between a long press and a slow tap. It is the moment when a context menu opens and a haptic fires.

```tsx
import { GestureDetector, useLongPress } from '@rootnative/impulse'

const hold = useLongPress({
  minDuration: 400,
  onLongPress: openMenu,                       // finger still down
  onLongPressEnd: (event, { cancelled }) => {  // and how it ended
    if (cancelled) return closeMenu()          // the system took it away
    stopRecording(event.duration)              // the finger lifted
  },
})
```

`isActive` is the **held** state, not a pressed state. It turns true at recognition, not at touch-down, so an ordinary tap on the view never changes it. The payload carries `duration`: about `minDuration` at `onLongPress`, and the whole hold at `onLongPressEnd`. A hold-to-record control stops on that value.

**Every end callback takes a second argument.** `onTap`, `onDoubleTap`, `onLongPressEnd`, `onDragEnd`, `onPanEnd`, `onSwipeEnd`, `onPinchEnd`, and `onRotateEnd` each fire on both endings, and `cancelled` says which. It is `true` when the system took the gesture away. Check it before you navigate, submit, or count. Without it, only `onFinalize` reports a cancel, and `onFinalize` is a worklet. So a component that holds its phase in React state would cross the thread boundary by hand.

| Option | Default | Note |
| --- | --- | --- |
| `minDuration` | `500` ms | RNGH's own default, restated. Below about 200 ms you can't tell it from a held tap. |
| `maxDistance` | `10` points | RNGH's own default. RNGH documents it as a bound on the **wait**, not the hold. On the web, a move past it during a hold cancels the press. Native isn't checked. See [`maxDistance` differs by platform](https://rootnative.org/impulse/use-long-press/#maxdistance-differs-by-platform). |

**Hold, then drag.** RNGH has no "activate after this one activates" relation, so it is two gestures and a gate. Run them `alongside` each other. Let the worklets of the drag read `hold.isActive`. Raise the `threshold` of the drag too, or the drag activates before the press does.

**Accessibility.** The best fallback of any gesture here, so use it: `<Pressable>` takes `onLongPress` directly and is reachable by every assistive technology.

#### `useDrag`

Shared values that follow the finger on the UI thread and accumulate across gestures. **No style and no animation.** That is what separates it from the hook of the same name in `@rootnative/inertia-gestures`.

```tsx
import { GestureDetector, useDrag } from '@rootnative/impulse'

const drag = useDrag({ axis: 'x', bounds: { left: -120, right: 0 }, elastic: 0.3 })
const style = useAnimatedStyle(() => ({
  transform: [{ translateX: drag.x.value }],
}))
```

| Option | Default | Note |
| --- | --- | --- |
| `threshold` | `10` points | Impulse's number. Directional on a single axis (`activeOffsetX` / `activeOffsetY`), radial on `'both'` (`minDistance`). A bare `Gesture.Pan()` activates almost at once, and that is what makes a drag steal a scroll. |
| `axis` | `'both'` | The shared value of the locked axis never changes. |
| `elastic` | `0` | `0` clamps hard at a bound. `0.3` gives the rubber-band pull of an over-scroll. |
| `failOffset` | unset | Cross-axis movement that makes the drag give up. |

`onDragEnd` carries `velocity` and `settled`, the nearest in-bounds point. So you can spring an elastic overshoot home without a second clamp. Impulse doesn't move it back itself. That is an animation. On the cancelled path the finger never lifted, so `velocity` describes the last movement, not a throw. Return to `settled` instead of a spring on it.

**Coexistence.** A threshold decides who moves first, not who wins a contested touch. On one axis inside a scroll view, the touch isn't contested and no relation is needed. With `axis: 'both'`, set `blocks: scrollRef` so the drag wins on its own view. Don't use `deferTo` with a scroll view: a scroll view doesn't fail while the finger is down, so the drag never starts.

#### `usePan`

The same recognizer as `useDrag`, and the opposite contract. **`usePan` reports movement; `useDrag` owns a position.** `usePan` holds no value. It zeroes at the start of every gesture. It has no `bounds` and no `elastic`. It reports a per-frame `change` that you add up.

```tsx
import { GestureDetector, usePan } from '@rootnative/impulse'

const pan = usePan({
  onUpdate: (event) => {
    'worklet'
    camera.x.value += event.change.x
    camera.y.value += event.change.y
  },
})
```

| Option | Default | Note |
| --- | --- | --- |
| `threshold` | `10` points | Same form as `useDrag`: directional on a single axis, radial on `'both'`. |
| `axis` | `'both'` | The locked axis reports zero. |
| `failOffset` | unset | Cross-axis movement that makes the pan give up. |
| `pointers` | unset | A set value fixes the count exactly. |

RNGH's own `changeX` reports the whole translation on the first update, threshold included, so a value that adds it up jumps ten points before anything moves. `usePan` computes the delta itself, so `change` and `translation` are both measured from the activation point.

Use `useDrag` to move a view. Use `usePan` to pan a camera, scrub a value, or feed a number that Impulse must not clamp.

#### `useSwipe`

A pan judged at release. While the finger moves, `x` and `y` report it, so a view can follow. On release, the travel and the speed along the dominant axis decide whether the swipe counted.

```tsx
import { GestureDetector, useSwipe } from '@rootnative/impulse'

const swipe = useSwipe({
  directions: ['left', 'right'],
  onSwipe: (event) => remove(item.id, event.direction),
  onSwipeEnd: (event) => {
    swipe.x.value = withSpring(event.direction === null ? 0 : EXIT)
  },
})
```

| Option | Default | Note |
| --- | --- | --- |
| `directions` | all four | Which directions may commit, **and the activation criterion**. |
| `threshold` | `10` points | When the swipe takes the touch and starts reporting. Not the commit test. |
| `commitDistance` | `80` points | How far a release must have travelled to count. |
| `commitSpeed` | `800` pt/s | How fast a release must be moving to count. The flick. Either test is enough on its own. |

**`directions` is the coexistence setting, not only a filter.** An all-horizontal list gives the gesture a directional threshold on x, so a swipeable row lives inside a vertical list with no relation declared. An all-vertical list does the same on y. A mixed list has no axis to lock, so the threshold is radial and the swipe competes for every touch. Declare `blocks` there.

`onSwipe` fires only for a release that counted, and the `direction` in its payload is never `null`. `onSwipeEnd` fires for every release of an activated swipe. That is how a view that followed the finger learns to go back. A cancelled gesture never commits.

#### `usePinch`

A two-finger pinch that **owns the scale it produces**. RNGH's own factor restarts at `1` on every gesture. `usePinch` multiplies it into the scale it already holds, so `min` and `max` are the zoom range of the viewer, not of one gesture.

```tsx
import { GestureDetector, usePinch } from '@rootnative/impulse'

const pinch = usePinch({ min: 1, max: 4 })
const style = useAnimatedStyle(() => ({
  transform: [{ scale: pinch.scale.value }],
}))
```

| Option | Default | Note |
| --- | --- | --- |
| `initial` | `1` | The scale before any pinch. Read once, at mount. |
| `min` / `max` | unset | The zoom range of the viewer. Unset is unbounded. |
| `elastic` | `0` | How much of the pull past an end reaches `scale`. `0` stops at the end. `1` ignores the end. |

`focal` is the midpoint between the fingers, relative to the view. A zoom viewer can't skip it: a zoom about the centre of the view slides the content out from under the fingers. Translate the focal point to the origin. Scale. Then translate back. `gestureScale` in the payload is RNGH's own factor, for the cases that want the raw gesture.

**`usePinch` has no activation criteria. That is RNGH's limit, not a choice.** `Gesture.Pinch()` takes the touch as soon as a second finger moves, and it exposes no threshold. So only a relation separates a pinch and a pan: `useGestures([pinch, pan], { mode: 'simultaneous' })`.

#### `useRotate`

A two-finger rotation that owns the angle it produces, the way `usePinch` owns a scale.

```tsx
import { GestureDetector, useRotate } from '@rootnative/impulse'

const rotate = useRotate({ min: -45, max: 45 })
const style = useAnimatedStyle(() => ({
  transform: [{ rotate: `${rotate.angle.value}deg` }],
}))
```

| Option | Default | Note |
| --- | --- | --- |
| `initial` | `0` | The angle before any rotation, in degrees. Read once, at mount. |
| `min` / `max` | unset | The travel of the control, in degrees. Unset is unbounded. |
| `elastic` | `0` | How much of the turn past an end reaches `angle`. `0` stops at the end. `1` ignores the end. |

**`useRotate` reports degrees, and RNGH reports radians.** This is the one place in the library where Impulse changes a unit instead of passing it through. Write `min: -45`, not `-Math.PI / 4`. The conversion applies to `angle`, `gestureAngle`, `velocity`, and the `min` / `max` comparison.

The angle **doesn't wrap** at a full turn. A second revolution reports `720`. A dial that counts turns needs that. A photo editor takes the remainder itself.

`anchor` is the point the turn happens about, and it is the counterpart of pinch's `focal`. `useRotate` has no activation criteria either, so you compose rotate and pinch as `simultaneous`.

### `useGestures` — composition

Composition is **data, not nesting**. One flat list plus the relation that holds over it. The result is itself a member, so precedence reads left to right, not inside out.

```tsx
import { GestureDetector, useGestures } from '@rootnative/impulse'

// the single tap waits for the double tap to fail; the winner runs
// alongside the drag
const { gesture } = useGestures(
  [useGestures([double, tap], { mode: 'exclusive' }), drag],
  { mode: 'simultaneous' },
)

return (
  <GestureDetector gesture={gesture}>
    <View />
  </GestureDetector>
)
```

`mode` is `'race'` (first to activate wins), `'simultaneous'` (each recognizes independently), or `'exclusive'` (a later member activates only after every earlier one fails).

### `alongside` / `blocks` / `deferTo` — coexistence

RNGH exposes three external-gesture relations. Their names describe the mechanism and give no hint about which one a case wants. These three options name the outcome, and each maps to exactly one relation.

```tsx
useRawGesture(build, deps, { alongside: pinchRef }) // both recognize at once
useRawGesture(build, deps, { blocks: listRef })     // this gesture wins
useRawGesture(build, deps, { deferTo: tapRef })     // the other one wins
```

You can set all three at once. They are independent relations, not a choice of one. The same gesture in two of them warns in development.

**The ref has to belong to a gesture.** RNGH resolves a relation through `ref.current?.handlerTag`. It drops a ref that has no tag, and it doesn't warn. So `blocks` on React Native's own `ScrollView`, or on RNGH 3's `ScrollView`, installs nothing, and the drag and the scroll keep competing for the touch. Import `LegacyScrollView` or `LegacyFlatList` from `@rootnative/impulse/gesture-handler` instead. With RNGH 2 (Expo SDK 57), import the `ScrollView` or `FlatList` of that subpath: they carry the tag. The `ref` of another Impulse hook always carries a tag. Impulse warns once in development when it catches this, which is when the ref is filled before the gesture mounts. A target that mounts in a later commit stays silent.

### `useRawGesture` — the escape hatch

For a recognizer that the intent hooks don't model. You own the dependency list, the thread, and the payload. Impulse still owns gesture identity, relation resolution, and a `ref` that other hooks can name.

```tsx
import { useRawGesture } from '@rootnative/impulse'
import { Directions, Gesture } from '@rootnative/impulse/gesture-handler'

const fling = useRawGesture(
  () => Gesture.Fling().direction(Directions.RIGHT).onEnd(onFling),
  [onFling],
  { alongside: scrollRef },
)
```

### The rest

- **`GestureDetector`**, re-exported from the root entry. You pass the result of every hook to it, so you don't need a second gesture import to get it.
- **`@rootnative/impulse/gesture-handler`**: RNGH's own primitives, re-exported by reference under their original names. It keeps `@rootnative/impulse` the only gesture import in an app.
- **Subpaths**: `@rootnative/impulse/tap`, `/double-tap`, `/long-press`, `/drag`, `/pan`, `/swipe`, `/pinch`, `/rotate`, `/compose`, and `/raw`, so an app that uses one hook doesn't ship the set.
- **Types**: `AttachableGesture`, `CoexistenceOptions`, `ComposeMode`, `GestureReference`, `GestureReferences`, `HitSlop`, `IntentResult`, `Point`, and per-intent `TapEvent`, `LongPressEvent`, `DragAxis` / `DragBounds` / `DragEvent`, `PanAxis` / `PanEvent`, `SwipeDirection` / `SwipeEvent` / `CommittedSwipeEvent`, `PinchEvent`, `RotateEvent`, plus the `Use*Options` and `Use*Result` pair for each hook. `useTap` and `useDoubleTap` share one `TapEvent`.
- **`@rootnative/impulse/jest-preset`**: one-line Jest wiring, layered on `@react-native/jest-preset`.

## Gesture identity is stable by construction

`<GestureDetector>` re-attaches a gesture whose shape changed, and a re-attach in the middle of a drag drops the drag. An inline callback or an inline `deferTo: [ref]` is enough to cause it. Impulse builds every gesture once and configures it in the same place. It routes JS-thread callbacks through a latest-value ref, so they are never gesture dependencies. It compares options written as literals (a `deferTo: [ref]` array, a `hitSlop: { horizontal: 12 }` object) by content, not by identity.

Worklet callbacks are the exception, on purpose. Worklets capture a function as written and serialize it to the UI thread, so a worklet stays a direct dependency, and a change to it rebuilds the gesture. That asymmetry is why the callback name states its thread.

## What does not ship yet

Two intent hooks: `useHover` and `useEdgeSwipe`. Their design is locked, and neither is written.

Three further limits today:

- **Most activation-criteria defaults are still design intentions.** A device sweep on 2026-09-19 drove every intent on Android or iOS and measured what a scripted touch can measure: the library honours `useDrag`'s `bounds` and `elastic`, `usePinch`'s and `useRotate`'s `min` and `max`, `useLongPress`'s `minDuration`, and `useSwipe`'s `commitDistance` exactly. That the library obeys a number is not evidence that the number is right. Only a hand reports that. A deliberate double tap still registers at `maxDelay: 250` on both platforms, so the 500ms default is the one most likely to move. Three numbers stay unmeasured, because no instrument here can produce them: `useTap`'s and `useDoubleTap`'s `maxDistance`, the shared 10-point `threshold`, and `useSwipe`'s `commitSpeed`.

- **`useGestures` doesn't take coexistence options.** RNGH's three relations are methods on a single gesture, and a composed gesture doesn't have them. Set them on the member hooks instead.
- **No warning of its own when `<GestureHandlerRootView>` is missing.** In development on iOS and Android, RNGH 3 throws. On web and in a release build the absence is silent: the gesture never fires. RNGH doesn't export the context that would let Impulse detect it.

## Testing

```js
// jest.config.js
module.exports = {
  preset: require.resolve('@rootnative/impulse/jest-preset'),
}
```

The preset also needs `@react-native/jest-preset` as a devDependency at the version matching your `react-native`. React Native 0.86 moved its Jest preset into that package and declares it as an optional peer, so no package manager installs it for you.

Render a component that holds a `<GestureDetector>` inside `<GestureHandlerRootView>`. RNGH 3 throws without it, and Jest runs with `__DEV__` set. Pass the root view as the wrapper: `render(<Card />, { wrapper: GestureHandlerRootView })`.

## Documentation

**[rootnative.org/impulse](https://rootnative.org/impulse/)**: installation, a page per intent hook, composition, coexistence, threads and callbacks, and the [web behaviour](https://rootnative.org/impulse/web/) of each intent. The example app runs in a browser at [/impulse/example/](https://rootnative.org/impulse/example/).

The [repository README](https://github.com/rootnative/impulse) carries the design principles, the boundary with `@rootnative/inertia`, and the roadmap.

An agent reads `node_modules/@rootnative/impulse/llms.txt` for the exact API of the installed version, or [`llms-full.txt`](https://rootnative.org/impulse/llms-full.txt) for the full reference.

## Licence

MIT © Root Native. See [LICENSE](https://github.com/rootnative/impulse/blob/main/packages/core/LICENSE).
