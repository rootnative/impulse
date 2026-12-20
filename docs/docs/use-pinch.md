---
id: use-pinch
title: usePinch
description: Recognize a two-finger pinch and own the scale it produces. A value that accumulates across gestures, and the focal point the zoom has to happen about.
---

# `usePinch`

Recognize a two-finger pinch, and own the scale it produces.

```tsx
import { GestureDetector, usePinch } from '@rootnative/impulse'

const pinch = usePinch({ min: 1, max: 4 })

const style = useAnimatedStyle(() => ({
  transform: [{ scale: pinch.scale.value }],
}))

return (
  <GestureDetector gesture={pinch.gesture}>
    <Animated.Image style={style} source={source} />
  </GestureDetector>
)
```

## The scale accumulates. RNGH's doesn't

A bare `Gesture.Pinch()` reports a factor that restarts at `1` on every
gesture, so a viewer built on it snaps back to its original size the moment the
fingers lift and land again.

`usePinch` multiplies that factor into the scale it already holds. That is the
stored start and the multiplication that you would otherwise write. It is
what lets `min` and `max` be the zoom range of the **viewer**, not of one
gesture.

| | Holds | Across gestures |
| --- | --- | --- |
| `usePinch` | `scale` | Continues where the last one stopped |
| RNGH's `scale` | nothing | Restarts at `1` |

`gestureScale` in the payload is RNGH's own factor, kept for the cases that
want the raw gesture, not the value.

## Options

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `initial` | `number` | `1` | The scale before any pinch. Read once, at mount. |
| `min` | `number` | — | The smallest scale. Unset is unbounded. |
| `max` | `number` | — | The largest scale. Unset is unbounded. |
| `elastic` | `number` | `0` | How much of the pull past an end reaches `scale`. `0` stops at the end. `1` ignores the end. |
| `hitSlop` | `HitSlop` | — | Extra touchable area. |
| `enabled` | `boolean` | `true` | Keeps identity and relations while off. While it's off, the gestures it `blocks` run as if it failed. |
| `onPinchStart` | `(event) => void` | — | **JS thread.** The pinch now owns the touch. |
| `onPinchEnd` | `(event, { cancelled }) => void` | — | **JS thread.** The pinch ended. `cancelled` says how. |
| `onBegin` | `(event) => void` | — | **Worklet.** Touch down, candidate only. |
| `onUpdate` | `(event) => void` | — | **Worklet.** Every frame the fingers move. |
| `onFinalize` | `(event, success) => void` | — | **Worklet.** Over, activated or not. |

Every hook also takes `alongside`, `blocks`, `deferTo`, and `testId`. See
[Coexistence](/coexistence).

## Payload

```ts
interface PinchEvent {
  scale: number         // after min, max and elastic; accumulates
  gestureScale: number  // RNGH's own factor; resets to 1 each gesture
  focal: Point          // midpoint between the fingers, relative to the view
  velocity: number      // scale units per second
  settled: number       // the nearest scale inside min and max
  pointers: number
}
```

## `focal` is the field a zoom viewer can't skip

A zoom about the centre of the view looks correct in a screenshot, and slides
the content out from under the fingers in the hand. The zoom has to happen
about the point between the fingers. That is what `focal` reports, relative to
the view, so it goes straight into a transform:

```tsx
const style = useAnimatedStyle(() => {
  const offsetX = pinch.focal.value.x - width / 2
  const offsetY = pinch.focal.value.y - height / 2
  return {
    transform: [
      { translateX: offsetX },
      { translateY: offsetY },
      { scale: pinch.scale.value },
      { translateX: -offsetX },
      { translateY: -offsetY },
    ],
  }
})
```

Translate the focal point to the origin. Scale. Translate back.

`focal` keeps the point of the last gesture after the fingers lift. So a
release animation scales about the same place as the pinch, and doesn't snap
to the origin. Impulse reads it at `onStart` and at every update, so
`onPinchStart` reports where the fingers are now, not where the previous
gesture left them.

## `min`, `max` and `elastic`

With the default `elastic` of `0`, the scale stops at an end. With `elastic`
set, the fingers pull it past the end and Impulse **leaves it there**:

```tsx
const pinch = usePinch({
  min: 1,
  max: 4,
  elastic: 0.35,
  onPinchEnd: (event) => {
    pinch.scale.value = withSpring(event.settled)
  },
})
```

`settled` is the nearest scale inside the range: the destination that the
spring needs. Impulse doesn't travel it, because a value that moves over time
is an animation, and this library owns no animation vocabulary. See
[the design principles](/).

## Writing `scale` is how control comes back

```ts
pinch.scale // SharedValue<number>
```

A reset button, a zoom-out control, or a release spring writes it directly. The
next pinch continues from the value it holds, so a write also decides where
the next gesture starts.

## There are no activation criteria

There is nothing to set. RNGH's pinch exposes no threshold, so Impulse has
none to pass on.

:::danger A pinch can't be separated from a pan by a threshold

Every other continuous intent has one. This one doesn't, so the **relation is
the only thing** that decides how a pinch and a pan share a view. Say it:

```tsx
const { gesture } = useGestures([pinch, pan], { mode: 'simultaneous' })
```

`alongside` is the same statement for a gesture that this screen doesn't own:
a scroll view, or a gesture from another library. See
[Coexistence](/coexistence).

:::

## On Android, a scroll view can take the touch first

On Android, RNGH starts a pinch only after the distance between the fingers
changes by the touch slop, about 8 dp. A scroll view starts after about the
same vertical movement of one finger. When a finger moves up or down before
the pinch starts, the scroll view can take the touch. It scrolls, and RNGH
cancels the pinch.

An emulator check showed both cases. A spread with the fingers above each
other scrolled the page. The same spread with the fingers side by side zoomed.
Put a pinch where the page doesn't scroll, such as a full-screen viewer. iOS
isn't checked.

## A pan next to a pinch moves with the midpoint of the fingers

`usePan`, `useDrag` and `useSwipe` follow the midpoint of all the fingers on
iOS, Android and web. The pinch's `focal` is that same point, so in the pair
both gestures follow the fingers. Let one gesture move the content:

- **The pan moves it, and the pinch only scales it.** Use the pair as it is.
- **The pinch moves it with `focal`.** Set `pointers: 1` on the pan, or the
  content moves twice. On Android and web, the second finger then cancels the
  pan. iOS isn't checked.

```tsx
const pan = usePan({ pointers: 1, onUpdate })
const { gesture } = useGestures([pinch, pan], { mode: 'simultaneous' })
```

## The cancel path

`onPinchEnd` fires on both endings, and `cancelled` says which. `true` means
the system took the pinch away: a competing gesture won, or the app went to the
background. Read it before you act. The full contract is in [The cancel
path](/threads#the-cancel-path).

The fingers never lifted on that path, so `velocity` describes the last
movement, not a release. Read `settled` on both paths: an elastic overshoot has
to go home on both endings.

A touch that never became a pinch reaches neither path.

## Web

RNGH recognizes pinch from pointer events, so it needs **two pointers**: a
touchscreen, or a device that reports them.

A trackpad's pinch arrives as a `wheel` event with `ctrlKey`. That is not a
pointer pair, so it never reaches this hook. A mouse wheel doesn't either. A
short web-only hook can turn both into steps of `scale`: see [Zoom with a wheel
or a trackpad](/web#zoom-with-a-wheel-or-a-trackpad). Also give the view a
control that writes `scale` directly. The accessibility fallback needs that
control anyway. The browser's own page zoom is unaffected in both cases.

## Accessibility

A pinch is invisible to a screen reader and unreachable from a keyboard. This
hook doesn't fix that.

Whatever the pinch scales must be reachable another way:

- zoom-in and zoom-out buttons that write `scale`
- a control that resets it
- `accessibilityActions` with `onAccessibilityAction`

**A pinch-only zoom is a bug, not a trade-off.**
