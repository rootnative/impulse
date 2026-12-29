---
id: use-pan
title: usePan
description: Recognize a pan and report how the finger moved. A per-frame change the consumer adds up, and no position at all.
---

# `usePan`

Recognize a pan, and report how the finger moved.

```tsx
import { GestureDetector, usePan } from '@rootnative/impulse'

const camera = { x: useSharedValue(0), y: useSharedValue(0) }

const pan = usePan({
  onUpdate: (event) => {
    'worklet'
    camera.x.value += event.change.x
    camera.y.value += event.change.y
  },
})

return (
  <GestureDetector gesture={pan.gesture}>
    <Animated.View style={style} />
  </GestureDetector>
)
```

## `usePan` reports movement. `useDrag` owns a position

That is the difference between the two hooks, and it is the only thing you
need to choose between them.

| | `useDrag` | `usePan` |
| --- | --- | --- |
| Holds the value | Yes. `drag.x` is where the thing sits | No. You hold it |
| Across gestures | Accumulates | Resets to zero at every gesture |
| `bounds` and `elastic` | Yes | No. Impulse clamps nothing it doesn't own |
| Per-frame delta | — | `change`, the reason this hook exists |

Use [`useDrag`](/use-drag) to move a view. Use this one to pan a camera, scrub
a value, or feed a number that Impulse must not clamp.

## Options

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `axis` | `'x' \| 'y' \| 'both'` | `'both'` | The locked axis reports zero. Also decides the activation criterion. See `threshold`. |
| `threshold` | `number` | `10` | How far the finger travels before the pan activates. Directional on one axis, radial on `'both'`. |
| `failOffset` | `number` | — | Cross-axis movement that makes the pan **give up**. Ignored when `axis` is `'both'`. |
| `pointers` | `number` | — | Unset leaves RNGH's one-to-ten range. Setting it fixes the count exactly. |
| `hitSlop` | `HitSlop` | — | Extra touchable area. |
| `enabled` | `boolean` | `true` | Keeps identity and relations while off. While it's off, the gestures it `blocks` run as if it failed. |
| `onPanStart` | `(event) => void` | — | **JS thread.** The finger passed `threshold`. The pan now owns the touch. |
| `onPanEnd` | `(event, { cancelled }) => void` | — | **JS thread.** The pan ended. `cancelled` says how. |
| `onBegin` | `(event) => void` | — | **Worklet.** Touch down, candidate only. |
| `onUpdate` | `(event) => void` | — | **Worklet.** Every frame the finger moves. Where `change` is read. |
| `onFinalize` | `(event, success) => void` | — | **Worklet.** Over, activated or not. |

Every hook also takes `alongside`, `blocks`, `deferTo`, and `testId`. See
[Coexistence](/coexistence).

## Payload

```ts
interface PanEvent {
  translation: Point   // since the pan activated; zero before it activates
  change: Point        // since the previous frame
  velocity: Point      // points per second
  absolute: Point      // touch point relative to the window
  pointers: number
}
```

## `change` is the field to read

Advance a value you own by **adding** `change`. Don't derive it again from a
translation:

```tsx
const pan = usePan({
  onUpdate: (event) => {
    'worklet'
    offset.value = clamp(offset.value + event.change.x, -160, 160)
  },
})
```

`change` is zero outside `onUpdate`. There is no previous frame at the start,
and no next frame at the end.

:::info The first frame doesn't carry the threshold

RNGH's own `changeX` reports the **whole translation** on the first update,
which includes the 10 points the finger travelled before the pan activated. A
value that adds that up jumps ten points before anything moves.

`usePan` computes the delta itself for that reason, so the first `change` is
the movement since activation. `translation` is measured from the same point.

:::

## `x` and `y` are movement, not a position

```ts
pan.x   // SharedValue<number>
pan.y   // SharedValue<number>
```

Zero at the start of **every** gesture, so a second pan doesn't continue from
where the first stopped. They keep their final number after the gesture ends,
so a release animation has something to animate from.

You can write them. That is how a release animation hands control back. The
next gesture zeroes them in all cases, so the write only decides how they get
there.

## `threshold` is what makes a pan share a view

On a single axis the threshold is **directional**. With `axis: 'x'`, vertical
movement never reaches the offset, so the pan never claims the touch and a
vertical scroll view keeps working. On `'both'` it is a radial distance, and
that has no such escape.

:::note Try the 10-point default on a phone

It is the number that `useDrag` uses, and nobody has tuned it on a phone. Too
low and a scroll view around the pan stops scrolling. Too high and the view
feels stuck before it moves. `example/screens/PanScreen.tsx` is a screen to try
it on.

:::

:::danger A threshold doesn't decide who wins a contested touch

It decides who moves **first**. Say which gesture the touch belongs to as
well: `blocks` for a pan that is the foreground control, `alongside` for a pan
that shares the touch with a pinch. A pan on one axis inside a scroll view
needs no relation. Don't use `deferTo` with a scroll view: the pan never
starts. See [Coexistence](/coexistence).

:::

## Two or more fingers

With more than one finger down, the pan follows the midpoint of the fingers
on iOS, Android and web. RNGH's Android pan follows the newest finger, so
Impulse turns on RNGH's `averageTouches` there.

A pinch's `focal` is the same midpoint. Before you pair a pan with a pinch, read
[A pan next to a pinch](/use-pinch#a-pan-next-to-a-pinch-moves-with-the-midpoint-of-the-fingers).

## The cancel path

`onPanEnd` fires on both endings, and `cancelled` says which. `true` means the
system took the pan away: a competing gesture won, or the app went to the
background. Read it before you act. The full contract is in [The cancel
path](/threads#the-cancel-path).

The finger never lifted on that path, so `velocity` describes the last
movement, not a release. A spring on it flings a view that the finger never
released.

A touch that never passed `threshold` reaches neither path.

## Web

RNGH recognizes pan from pointer events, so a mouse drag behaves the same as a
touch drag and `velocity` has the same units.

A trackpad's momentum scroll is not a pan and never reaches this hook.
`pointers` above 1 is unreliable on web.

## Accessibility

A pan is invisible to a screen reader and unreachable from a keyboard. This
hook doesn't fix that.

Whatever the pan moves must be reachable another way:

- buttons that step the value
- a reset control for a panned canvas
- `accessibilityActions` with `onAccessibilityAction`

**A pan-only control is a bug, not a trade-off.**
