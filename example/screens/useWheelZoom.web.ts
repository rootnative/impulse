import { useEffect, useRef, type RefObject } from 'react'
import type { HostInstance } from 'react-native'
import type { WheelZoom } from './useWheelZoom'

/** A trackpad pinch comes as a wheel event with `ctrlKey`, in small steps. */
const PINCH_SPEED = 0.01
const WHEEL_SPEED = 0.002
/** Pixels in one line, for a wheel that reports its steps in lines. */
const LINE_HEIGHT = 16

/** Zoom with a mouse wheel or a trackpad pinch, about the pointer. */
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
      // Without this, a trackpad pinch zooms the whole page.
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

    // A passive listener can't call preventDefault.
    element.addEventListener('wheel', onWheel, { passive: false })
    return () => element.removeEventListener('wheel', onWheel)
  }, [ref])
}
