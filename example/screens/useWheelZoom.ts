import type { RefObject } from 'react'
import type { HostInstance } from 'react-native'

/** One step of a wheel or trackpad zoom. */
export interface WheelZoom {
  /** Multiply the scale by this. */
  factor: number
  /** The pointer, from the top-left corner of the view. */
  x: number
  y: number
}

/**
 * Zoom with a mouse wheel or a trackpad pinch. iOS and Android have neither,
 * so this file does nothing. `useWheelZoom.web.ts` is the web version.
 */
export function useWheelZoom(
  _ref: RefObject<HostInstance | null>,
  _onZoom: (zoom: WheelZoom) => void,
): void {}
