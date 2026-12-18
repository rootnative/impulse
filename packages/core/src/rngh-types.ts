import type { Gesture } from 'react-native-gesture-handler'

// Gesture Handler 3 exports the builder types with a `Legacy` prefix, and
// Gesture Handler 2 exports them without it. These names work with both.
export type LegacyPanGesture = ReturnType<typeof Gesture.Pan>
export type LegacyTapGesture = ReturnType<typeof Gesture.Tap>
export type LegacyPinchGesture = ReturnType<typeof Gesture.Pinch>
export type LegacyRotationGesture = ReturnType<typeof Gesture.Rotation>
export type LegacyLongPressGesture = ReturnType<typeof Gesture.LongPress>
export type LegacyComposedGesture = ReturnType<typeof Gesture.Race>
