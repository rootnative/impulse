import { isWorkletFunction } from 'react-native-worklets'
import { PHASE_CALLBACKS, type PhaseCallbacks } from './phaseCallbacks'
import { isDevBuild, warnOnce } from './warnOnce'

/** The fields that the Worklets Babel plugin writes on a worklet. */
interface WorkletFields {
  name: string
  /** An array since worklets 0.13, and an object keyed by name in 0.10. */
  __closure?: readonly unknown[] | Record<string, unknown>
  /** Absent in the plugin's bundle mode and without native-only data. */
  __initData?: { code?: string }
}

/** The statement that opens a worklet's source: `const[a,b]=this.__closure`. */
const CLOSURE_STATEMENT =
  /\b(?:const|let|var)\s*[[{]([^\]}]*)[\]}]\s*=\s*this\.__closure/

/**
 * Whether each use of `name` in `code` is a plain call.
 *
 * An `undefined` capture is often correct, such as an optional prop. A worklet
 * that tests the value first (`cb?.()`, `if (cb) cb()`) handles that case, so
 * any use that isn't a plain call returns `false`.
 */
function isOnlyCalled(code: string, name: string): boolean {
  const escaped = name.replace(/\$/g, '\\$&')
  const use = new RegExp(`(?:^|[^\\w$.])${escaped}(?![\\w$])`, 'g')
  let called = false
  while (use.exec(code) !== null) {
    if (!/^\s*\(/.test(code.slice(use.lastIndex))) {
      return false
    }
    called = true
  }
  return called
}

/** The names that a worklet captured as `undefined` and calls with no test. */
function undefinedHelpers({ __closure, __initData }: WorkletFields): string[] {
  const code = __initData?.code
  if (!__closure || !code) {
    return []
  }

  const values: unknown[] = Object.values(__closure)
  if (!values.includes(undefined)) {
    return []
  }

  const names = Array.isArray(__closure)
    ? (CLOSURE_STATEMENT.exec(code)?.[1] ?? '').split(',')
    : Object.keys(__closure)
  const body = code.replace(CLOSURE_STATEMENT, '')

  return names
    .map((name) => name.trim())
    .filter(
      (name, index) =>
        name !== '' && values[index] === undefined && isOnlyCalled(body, name),
    )
}

/**
 * Warn once for each helper that a phase callback, or a worklet it captures,
 * calls although it captured `undefined`.
 *
 * The Worklets Babel plugin turns a worklet into a variable, so JavaScript
 * doesn't hoist it. A worklet above its helper captures `undefined`, and iOS
 * and Android throw only when the call runs, on a touch. On web the module
 * throws at load, before this check can run.
 */
export function warnOnUndefinedCaptures(
  callbacks: PhaseCallbacks,
  hookName: string,
): void {
  // A consumer's own worklets mock can omit this export. A missing check must
  // not break their tests.
  if (!isDevBuild() || typeof isWorkletFunction !== 'function') {
    return
  }

  const seen = new Set<unknown>()

  const visit = (value: unknown, phase: string, isCallback: boolean): void => {
    if (!isWorkletFunction(value) || seen.has(value)) {
      return
    }
    seen.add(value)

    const worklet = value as unknown as WorkletFields
    const owner = isCallback ? phase : worklet.name || 'worklet'
    for (const helper of undefinedHelpers(worklet)) {
      warnOnce(
        `worklets:undefined:${hookName}:${phase}:${owner}:${helper}`,
        `${hookName} received an \`${phase}\` that can't run: \`${owner}\` ` +
          `calls \`${helper}\`, but captured it as undefined. JavaScript ` +
          `does not hoist a worklet, so if \`${helper}\` is a worklet, ` +
          `define it above \`${owner}\`. If \`${helper}\` is optional, call ` +
          `it as \`${helper}?.()\`. Without a fix, iOS and Android throw ` +
          'when the call runs.',
      )
    }

    for (const captured of Object.values(worklet.__closure ?? {})) {
      visit(captured, phase, false)
    }
  }

  for (const phase of PHASE_CALLBACKS) {
    visit(callbacks[phase], phase, true)
  }
}
