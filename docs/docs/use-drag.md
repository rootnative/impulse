---
id: use-drag
title: useDrag
description: Recognize a drag and stream where it is. Shared values out, no style and no animation.
---

# `useDrag`

Recognize a drag, and stream where it is.

```tsx
import { GestureDetector, useDrag } from '@rootnative/impulse'

const drag = useDrag({ axis: 'x', bounds: { left: -120, right: 0 } })

const style = useAnimatedStyle(() => ({
  transform: [{ translateX: drag.x.value }],
}))

return (
  <GestureDetector gesture={drag.gesture}>
    <Animated.View style={style} />
  </GestureDetector>
)
```

`x` and `y` are shared values, so the view follows the finger on the UI thread
with no re-render. **They accumulate across gestures.** A second drag continues
from where the first stopped.

:::info No style, and no animation

This hook returns numbers and stops there. You build the `transform`, and you
build any spring back.

`@rootnative/inertia-gestures` ships a `useDrag` that does both, and it
**requires** `@rootnative/inertia` to do it. Use that one when a
`Motion.View` must follow a finger and spring home. Use this one when you want
the values, or when your app has no animation library.

The names collide. The products don't.

:::

## Options

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `axis` | `'x' \| 'y' \| 'both'` | `'both'` | The value of the locked axis never changes. Also decides the activation criterion. See `threshold`. |
| `threshold` | `number` | `10` | How far the finger travels before the drag activates. Directional on one axis, radial on `'both'`. |
| `failOffset` | `number` | — | Cross-axis movement that makes the drag **give up**. Ignored when `axis` is `'both'`. |
| `bounds` | `DragBounds` | — | `{ left, right, top, bottom }`. Unbounded by default. |
| `elastic` | `number` | `0` | How much movement survives past a bound, `0` to `1`. `0.3` gives the rubber-band pull of an over-scroll. |
| `initial` | `Point` | `{ x: 0, y: 0 }` | Read **once**, at mount. Write `drag.x.value` to move it later. |
| `pointers` | `number` | — | Unset leaves RNGH's one-to-ten range. Setting it fixes the count exactly. |
| `hitSlop` | `HitSlop` | — | Extra touchable area. |
| `enabled` | `boolean` | `true` | Keeps identity and relations while off. While it's off, the gestures it `blocks` run as if it failed. |
| `onDragStart` | `(event) => void` | — | **JS thread.** The finger passed `threshold`. The drag now owns the touch. |
| `onDragEnd` | `(event, { cancelled }) => void` | — | **JS thread.** The drag ended. `cancelled` says how. See below. |
| `onBegin` | `(event) => void` | — | **Worklet.** Touch down, candidate only. |
| `onUpdate` | `(event) => void` | — | **Worklet.** Every frame the finger moves. |
| `onFinalize` | `(event, success) => void` | — | **Worklet.** Over, activated or not. |

Every hook also takes `alongside`, `blocks`, `deferTo`, and `testId`. See
[Coexistence](/coexistence).

:::note There is no JS-thread `onUpdate`, on purpose

A per-frame `scheduleOnRN` costs a schedule sixty times a second, for a value
that is already on the thread that needs it. Read `x` and `y` from a
`useAnimatedStyle` instead.

:::

## `threshold` is what makes a drag share a view

This is the option that decides whether a horizontal drag inside a vertical list
works.

On a single axis the threshold is **directional**. With `axis: 'x'`, vertical
movement never reaches the offset, so the drag never claims the touch and the
scroll view keeps working. On `'both'` it is a radial distance, and that has
no such escape.

```tsx
// The scroll survives: only sideways movement wakes the drag.
const row = useDrag({ axis: 'x', threshold: 10, failOffset: 8 })
```

`threshold` decides when the drag **wins**. `failOffset` decides when it **gives
up**. Set it when a mostly diagonal move must go to the other gesture.

:::warning The 10-point default has no feel result

Too low and a list stops scrolling. Too high and a row feels stuck before it
moves. The device sweep of 2026-09-19 proved the mechanics on an Android
emulator and an iOS simulator: a horizontal row inside a vertical list opens,
and a vertical drag that starts on the row still scrolls the list. The drag also
doesn't jump by the threshold when it activates. Only a finger on a physical
device can tell whether 10 points feels right. `example/screens/DragScreen.tsx`
is the screen for that check.

:::

:::danger A threshold doesn't decide who wins a contested touch

It decides who moves **first**. On one axis, the touch isn't contested:
vertical movement never reaches a horizontal threshold, so the list still
scrolls. With `axis: 'both'`, the threshold is radial and competes with the
scroll for each touch. Set `blocks: scrollRef`, so the drag wins on its own
view. Don't use `deferTo` with a scroll view: the drag never starts.

And the scroll view must be RNGH's `LegacyScrollView` (with RNGH 2, its
`ScrollView`), or RNGH drops the relation. Impulse warns in development when
it catches this. See
[Coexistence](/coexistence).

:::

## Payload

```ts
interface DragEvent {
  position: Point      // where it is now, after bounds and elastic
  translation: Point   // raw finger movement since this gesture activated
  velocity: Point      // points per second — what a release spring needs
  absolute: Point      // touch point relative to the window
  settled: Point       // nearest point inside bounds
  pointers: number
}
```

`position` accumulates across gestures. `translation` resets to zero at the
start of each one and ignores `bounds` and `elastic`. Read `position` for where
the dragged thing sits.

## `elastic` has no way home

With `elastic` set, the finger pulls the value past an edge, and **Impulse
leaves it there on release**. A move back is an animation, and Impulse owns no
animation vocabulary.

`settled` is the destination that animation needs, already clamped. You don't
derive it again from the bounds you passed in:

```tsx
const drag = useDrag({
  bounds: { left: -110, right: 110, top: -60, bottom: 60 },
  elastic: 0.35,
  onDragEnd: (event) => {
    // `settled` is right on both endings, so this one needs no branch.
    drag.x.value = withSpring(event.settled.x, SPRING)
    drag.y.value = withSpring(event.settled.y, SPRING)
  },
})
```

A write to `drag.x.value` is how a release animation hands control back. The
next gesture starts where the animation stopped, and doesn't snap.

:::note Is four lines per drag the right tax?

This is an open question. The planned `@rootnative/impulse/inertia` bridge may
carry this. If it is awkward in a real app, report it.

:::

## `isActive` is set at recognition

```ts
drag.isActive   // SharedValue<boolean>
```

`true` after the drag passed `threshold`, not at touch-down.

This matches [`useLongPress`](/use-long-press) and differs from
[`useTap`](/use-tap). Use `onBegin` for a grabbed state at touch-down. Clear it
in `onFinalize`, which runs on both paths.

## Drag only the selected item

Turn the drag off with `enabled` while the item isn't selected. A drag that is
off doesn't hold back the gestures it `blocks`: they run as if it failed. So
you can keep `blocks` as it is:

```tsx
const drag = useDrag({
  enabled: selected,
  blocks: canvasPan.ref,
})
```

A drag on an item that isn't selected then goes to `canvasPan`. A tap can still
select the item: put the tap on a `Pressable` or a [`useTap`](/use-tap).

## Drag in a zoomed view

`useDrag` has no scale. `translation` is in screen points, and so are `x`, `y`,
`bounds`, `elastic` and `initial`. Inside a canvas that a pinch scaled, an item
moves in canvas units, so it moves too far at a zoom below 1. Keep the position
of the item yourself, and divide the translation by the zoom:

```tsx
const zoom = useSharedValue(1) // the scale of the canvas, for example from usePinch
const itemX = useSharedValue(0)
const itemY = useSharedValue(0)
const startX = useSharedValue(0)
const startY = useSharedValue(0)

const drag = useDrag({
  onBegin: () => {
    'worklet'
    startX.value = itemX.value
    startY.value = itemY.value
  },
  onUpdate: ({ translation }) => {
    'worklet'
    const x = startX.value + translation.x / zoom.value
    const y = startY.value + translation.y / zoom.value
    itemX.value = Math.min(Math.max(x, 0), CANVAS_WIDTH)
    itemY.value = Math.min(Math.max(y, 0), CANVAS_HEIGHT)
  },
})
```

Move the item with `itemX` and `itemY`, not with `drag.x` and `drag.y`. Clamp in
canvas units yourself, because `bounds` is in screen points. Divide `velocity`
by the zoom too when a release animation reads it.

A check in Chromium at a zoom of 0.75 shows the screen units: with the
division, the item follows the pointer 1:1. The units on iOS and Android
aren't measured.

## The cancel path

`onDragEnd` fires on both endings, and `cancelled` says which. `true` means the
system took the drag away: a competing gesture won, or the app went to the
background. Read it before you act. The full contract is in [The cancel
path](/threads#the-cancel-path).

A touch that never passed `threshold` reaches neither path. `onDragEnd` still
means the drag activated.

:::caution The velocity isn't a throw on the cancelled path

The finger never lifted, so `velocity` describes the last movement, not a
release. A spring on it flings a view that the finger never released. Return
to `settled` instead.

:::

```tsx
const drag = useDrag({
  onDragEnd: (event, { cancelled }) => {
    const target = cancelled ? event.settled.x : snapFrom(event.velocity.x)
    drag.x.value = withSpring(target, SPRING)
  },
})
```

## Web

Checked: it works. A mouse drag behaves the same as a touch drag, and `velocity`
has the same units.

A trackpad's momentum scroll is not a pan and never reaches this hook.
`pointers` above 1 is unreliable on web.

## Accessibility

A drag is invisible to a screen reader and unreachable from a keyboard. This
hook doesn't fix that.

Whatever the drag adjusts must be reachable another way:

- a pair of buttons for a slider
- a visible action for a swipeable row
- `accessibilityActions` with `onAccessibilityAction`: `increment` and
  `decrement` for a value, `magicTap` or a named action for a dismissal

**A drag-only control is a bug, not a trade-off.**
