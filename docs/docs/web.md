---
id: web
title: Web behaviour
description: What each Impulse intent does on react-native-web, and what has not been checked yet.
---

# Web behaviour

Web is a platform, not a footnote. RNGH's web implementation differs from its
native one. This page exists so that you don't discover that in each project.

:::note What "checked" means here

We ran each checked row in a desktop browser against the example app. We
didn't check the rows marked **not checked**, and they aren't claims.

:::

## Status by intent

| Intent | Activation criteria honoured | Behaviour in a browser |
| --- | --- | --- |
| `useTap` | Yes, checked in RNGH's source | **Works** |
| `useDoubleTap` | Yes, checked in RNGH's source | **Works** |
| `useLongPress` | Yes, checked in RNGH's source | **Works**, with two limits below |
| `useDrag` | Yes, checked in RNGH's source | **Works** |
| `usePan` | Yes, checked in RNGH's source | **Not checked** |
| `useSwipe` | Yes, checked in RNGH's source | **Not checked** |
| `usePinch` | No criteria to honour | **Not checked**, and a trackpad can't drive it. See below |
| `useRotate` | No criteria to honour | **Not checked**, and a trackpad can't drive it. See below |

The first four intents recognize correctly under a mouse on web. We didn't run
the last four in a browser, so their rows are not claims.

## A mouse can't drive a two-finger intent

RNGH recognizes pinch and rotation from pointer events, so both need **two
pointers**: a touchscreen, or a device that reports them. One mouse is one
pointer, so neither hook fires under it at all.

A trackpad doesn't close the gap. Its pinch arrives as a `wheel` event with
`ctrlKey`, and its rotation arrives as a platform gesture event. Neither is a
pointer pair, so neither reaches these hooks. So a desktop browser with only a
trackpad can't zoom or turn through them. For a zoom, use the recipe in [Zoom
with a wheel or a trackpad](#zoom-with-a-wheel-or-a-trackpad).

Give both a control that writes `scale` or `angle` directly. The accessibility
fallbacks of [`usePinch`](/use-pinch#accessibility) and
[`useRotate`](/use-rotate#accessibility) need that control anyway. The
browser's own page zoom is unaffected in both cases.

We read this in RNGH's web implementation and didn't measure it. That is why
the two rows above still say not checked.

## Zoom with a wheel or a trackpad

A short web-only hook adds what `usePinch` can't see: a mouse wheel and a
trackpad pinch. It reads each `wheel` event on the view and gives you a zoom
factor and the pointer. You apply the factor to the same `scale` as the pinch.

Put the hook in two files. The bundler takes the `.web.ts` file on the web, and
the plain file on iOS and Android.

```ts title="useWheelZoom.ts"
import type { RefObject } from 'react'
import type { HostInstance } from 'react-native'

export interface WheelZoom {
  factor: number // multiply the scale by this
  x: number // the pointer, from the top-left corner of the view
  y: number
}

// iOS and Android have no wheel, so this version does nothing.
export function useWheelZoom(
  _ref: RefObject<HostInstance | null>,
  _onZoom: (zoom: WheelZoom) => void,
): void {}
```

```ts title="useWheelZoom.web.ts"
import { useEffect, useRef, type RefObject } from 'react'
import type { HostInstance } from 'react-native'
import type { WheelZoom } from './useWheelZoom'

const PINCH_SPEED = 0.01
const WHEEL_SPEED = 0.002
const LINE_HEIGHT = 16

export function useWheelZoom(
  ref: RefObject<HostInstance | null>,
  onZoom: (zoom: WheelZoom) => void,
): void {
  const onZoomRef = useRef(onZoom)
  useEffect(() => {
    onZoomRef.current = onZoom
  })

  useEffect(() => {
    // On the web, the ref of a view is its DOM element.
    const element = ref.current as unknown as HTMLElement | null
    if (!element) return

    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      const delta =
        event.deltaMode === WheelEvent.DOM_DELTA_LINE
          ? event.deltaY * LINE_HEIGHT
          : event.deltaY
      const speed = event.ctrlKey ? PINCH_SPEED : WHEEL_SPEED
      const rect = element.getBoundingClientRect()
      onZoomRef.current({
        factor: Math.exp(-delta * speed),
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      })
    }

    element.addEventListener('wheel', onWheel, { passive: false })
    return () => element.removeEventListener('wheel', onWheel)
  }, [ref])
}
```

Three details in it matter:

- **`preventDefault`, with `passive: false`.** Without it, a trackpad pinch
  zooms the whole page. A passive listener can't call `preventDefault`.
- **`ctrlKey` gets its own speed.** A trackpad pinch arrives as a `wheel` event
  with `ctrlKey`, in small steps. Ctrl with a mouse wheel takes the same path.
- **Lines become pixels.** Some browsers report a wheel step in lines
  (`deltaMode`), not pixels.

Then apply each step about the pointer, and give the pinch the same step:

```tsx
const MIN = 1
const MAX = 4

// The offset that keeps `point` still while the scale goes from `from` to `to`.
function zoomAbout(offset: number, point: number, from: number, to: number) {
  'worklet'
  return point - (point - offset) * (to / from)
}

function Canvas({ children }: { children: ReactNode }) {
  const surface = useRef<HostInstance>(null)
  const offsetX = useSharedValue(0)
  const offsetY = useSharedValue(0)
  const lastScale = useSharedValue(1) // the scale before this step

  const pinch = usePinch({
    min: MIN,
    max: MAX,
    onUpdate: (event) => {
      'worklet'
      const from = lastScale.value
      offsetX.value = zoomAbout(offsetX.value, event.focal.x, from, event.scale)
      offsetY.value = zoomAbout(offsetY.value, event.focal.y, from, event.scale)
      lastScale.value = event.scale
    },
  })

  useWheelZoom(surface, ({ factor, x, y }) => {
    const from = pinch.scale.value
    const to = Math.min(MAX, Math.max(MIN, from * factor))
    offsetX.value = zoomAbout(offsetX.value, x, from, to)
    offsetY.value = zoomAbout(offsetY.value, y, from, to)
    pinch.scale.value = to
    lastScale.value = to
  })

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: offsetX.value },
      { translateY: offsetY.value },
      { scale: pinch.scale.value },
    ],
  }))

  return (
    <GestureDetector gesture={pinch.gesture}>
      <View ref={surface} style={styles.surface}>
        <Animated.View style={[styles.content, style]}>{children}</Animated.View>
      </View>
    </GestureDetector>
  )
}

const styles = StyleSheet.create({
  surface: { flex: 1, overflow: 'hidden' },
  content: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    transformOrigin: 'top left', // the origin that zoomAbout uses
  },
})
```

- **Keep your own offset.** The `focal` transform on the
  [`usePinch`](/use-pinch#focal-is-the-field-a-zoom-viewer-cant-skip) page is
  right for one gesture. A wheel zoom is many steps, and the pointer moves
  between them. With that transform, each move of the pointer at a scale above
  1 makes the content jump. Here each step keeps the point under the pointer
  where it is.
- **Give both the same `MIN` and `MAX`.** The wheel hook doesn't know the
  limits of `usePinch`.
- **A wheel over the view zooms, and doesn't scroll the page.** For a view
  inside a scrolling page, you can zoom on `ctrlKey` only: return before
  `preventDefault` when `event.ctrlKey` is `false`. A plain wheel then scrolls
  the page, and a trackpad pinch and Ctrl+wheel still zoom.

The "Zoom with the wheel" panel on the `usePinch` screen of the example app
runs this code. We checked it in desktop Chromium with a mouse wheel and
Ctrl+wheel. The point under the pointer stayed in place after each step, also
after the pointer moved. `MIN` and `MAX` held, and the page didn't zoom or
scroll. We didn't check a real trackpad, Safari or Firefox.

## The cancel path reports on the JS thread

We found this during the web pass, and it is **not a web-specific problem**.
It behaves the same on a device.

Hold a `useLongPress` past `minDuration`. Then move the pointer more than
`maxDistance` (10 points by default) without a release. RNGH cancels the
press, and `onLongPressEnd` reports it:

```tsx
const hold = useLongPress({
  onLongPress: () => setPhase('held'),
  onLongPressEnd: (event, { cancelled }) => {
    setPhase(cancelled ? 'cancelled' : 'released')
  },
})
```

Every end callback works this way: `onTap`, `onDoubleTap`, `onLongPressEnd`,
`onDragEnd`, `onPanEnd`, `onSwipeEnd`, `onPinchEnd` and `onRotateEnd`. Each
fires on both endings, and `cancelled` says which. See
[the cancel path](/threads#the-cancel-path) for the full contract.

Before this argument existed, only `onFinalize` reported a cancel, and
`onFinalize` is a worklet. So a screen that held its phase in React state had
to write `'worklet'` plus `scheduleOnRN` by hand. That is the ceremony that
Impulse exists to remove, and it is gone.

`onFinalize` is unchanged. It fires for every touch that reached the view,
recognized or not. That makes it the right place to undo what `onBegin` set.

## `useLongPress` cancels on travel, against RNGH's own contract

RNGH documents `maxDist` as bounding the wait only — *"if the finger travels
further than the defined distance **and the handler hasn't yet activated**, it
will fail"*. A recognized press should tolerate travel.

Its web implementation doesn't do that. `checkDistanceFail()` runs on every
pointer move, and when the gesture is already active, it calls `cancel()`.

So on web, a move past `maxDistance` during a hold ends the press. **Native isn't
checked.** RNGH's documentation says travel is allowed there, so this may
be a real platform split.

The practical cost: **hold-then-drag doesn't work on web at the default
`maxDistance`.** The movement of the drag cancels the press that gates it.
Raise `maxDistance` explicitly for that pattern. Don't rely on the documented
behaviour.

## Coexistence on web

A relation needs a ref that carries a `handlerTag`, and that rule comes from
RNGH's shared code, not its platform code. So a relation against React
Native's `ScrollView`, or RNGH 3's own `ScrollView`, does nothing
on web **and** on native.

See [Coexistence](/coexistence) for the working form.

## Known unknowns

These are open questions. We record them so the list is honest, not empty.

- **Touch screens and trackpads.** The pass above used a mouse. We didn't
  check a trackpad or a touch screen.
- **The browser's own gestures.** Text selection, press-and-hold context menus,
  and pull-to-refresh all compete for the same input. We checked no intent
  against them.
- **Mobile browsers.** We checked nothing on iOS Safari or Android Chrome, and
  those are the browsers most likely to differ.
- **The jsdom test per intent.** Principle 8 asks for one per intent. None
  exists.

## How to run the survey

```bash
pnpm run example:web
```

Then open each screen. Record what happens. An intent that you didn't test counts as
not checked, not as working.
