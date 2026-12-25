import { renderHook } from '@testing-library/react-native'
import { useDrag } from '../intents/drag'
import { useTap } from '../intents/tap'
import { resetWarnings } from '../internal/warnOnce'

type Callback = () => void

interface Babel {
  transformSync(
    source: string,
    options: Record<string, unknown>,
  ): { code: string }
}

const CLAMP = `function clamp(v) { 'worklet'; return Math.max(v, 0) }`
const FADE = `function fadeFor(x) { 'worklet'; return 1 - clamp(x) }`
const ON_UPDATE = `const onUpdate = () => { 'worklet'; fadeFor(1) }`

/**
 * Run `source` through the real Worklets plugin and return its `onUpdate`.
 *
 * `var` replaces `const` and `let`, as the Hermes profile of the React Native
 * preset does. With `const`, a wrong order throws here, as it does on web.
 */
function compile(...source: string[]): Callback {
  const babel = jest.requireActual<Babel>('@babel/core')
  const { code } = babel.transformSync(source.join('\n'), {
    plugins: [jest.requireActual('react-native-worklets/plugin')],
    // The plugin reads this file for its source map, so it must exist.
    filename: expect.getState().testPath,
    babelrc: false,
    configFile: false,
  })
  const hermes = code.replace(/^(\s*)(?:const|let) /gm, '$1var ')
  return new Function('global', `${hermes}\nreturn onUpdate`)(
    globalThis,
  ) as Callback
}

function worklet(fields: Record<string, unknown>): Callback {
  return Object.assign(() => {}, { __workletHash: 1, ...fields })
}

describe('undefined captures of a phase callback', () => {
  let warn: jest.SpyInstance

  beforeEach(() => {
    resetWarnings()
    warn = jest.spyOn(console, 'warn').mockImplementation(() => {})
    const worklets = jest.requireMock<typeof import('react-native-worklets')>(
      'react-native-worklets',
    )
    jest
      .spyOn(worklets, 'isWorkletFunction')
      .mockImplementation(
        ((value: unknown) =>
          typeof value === 'function' &&
          '__workletHash' in value) as typeof worklets.isWorkletFunction,
      )
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('names a helper that is defined below the worklet that calls it', () => {
    const onUpdate = compile(FADE, CLAMP, ON_UPDATE)
    renderHook(() => useDrag({ onUpdate }))

    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('`fadeFor` calls `clamp`'),
    )
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('define it above `fadeFor`'),
    )
  })

  it('names a helper that is defined below the callback itself', () => {
    const onUpdate = compile(CLAMP, ON_UPDATE, FADE)
    renderHook(() => useDrag({ onUpdate }))

    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('`onUpdate` calls `fadeFor`'),
    )
  })

  it('is silent when each helper comes first', () => {
    const onUpdate = compile(CLAMP, FADE, ON_UPDATE)
    renderHook(() => useDrag({ onUpdate }))

    expect(warn).not.toHaveBeenCalled()
  })

  it.each([
    ['a value that is not called', 'return limit'],
    ['an optional call', 'limit?.()'],
    ['a call behind a test', 'if (limit) limit()'],
    ['a call behind a typeof test', "typeof limit === 'function' && limit()"],
    ['a function that is passed on', 'return [limit]'],
  ])('is silent for %s', (_name, body) => {
    const onUpdate = compile(
      'var limit',
      `const onUpdate = () => { 'worklet'; ${body} }`,
    )
    renderHook(() => useDrag({ onUpdate }))

    expect(warn).not.toHaveBeenCalled()
  })

  it.each([
    [
      'an object closure, from worklets 0.10',
      { ok: 1, $clamp: undefined },
      'function f(){const{ok,$clamp}=this.__closure;return $clamp(ok);}',
    ],
    [
      'an array closure, from worklets 0.13',
      [1, undefined],
      '(function f(){const[ok,$clamp]=this.__closure;return $clamp(ok);})',
    ],
    [
      'a `let` closure, from worklets 0.14',
      [1, undefined],
      '(function f(){let[ok,$clamp]=this.__closure;return $clamp(ok);})',
    ],
  ])('reads %s', (_name, __closure, code) => {
    const onBegin = worklet({ __closure, __initData: { code } })
    renderHook(() => useTap({ onBegin }))

    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('`onBegin` calls `$clamp`'),
    )
  })

  it('is silent when the worklet carries no source', () => {
    const onBegin = worklet({ __closure: [undefined] })
    renderHook(() => useTap({ onBegin }))

    expect(warn).not.toHaveBeenCalled()
  })

  it('warns once for an inline callback that is new on each render', () => {
    const { rerender } = renderHook(() =>
      useDrag({ onUpdate: compile(FADE, CLAMP, ON_UPDATE) }),
    )
    rerender({})

    expect(warn).toHaveBeenCalledTimes(1)
  })
})
