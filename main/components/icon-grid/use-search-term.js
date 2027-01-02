import {isString} from '@sindresorhus/is'
import {useBatchedCallback} from '@tanstack/react-pacer'
import {last, pipe} from 'es-toolkit/fp'

import {useCallback} from '../../hooks/use-callback'
import {isWordChar} from '../../misc'
import {withImmerAtom} from '../../misc/with-immer-atom'

const context = {
  default: '',
  isDefault: a => a === context.default,
  parse: a =>
    isString(a)
      ? context.isDefault(a) || isWordChar(a)
        ? a
        : context.parse(a.slice(1))
      : context.default
}

const key = Symbol()

const useStore = withImmerAtom({
  [key]: context.default
})

export default () => {
  const store = useStore()

  return {
    ...context,
    set: useBatchedCallback(items => {
      pipe(items, last(), context.parse, a => {
        store.set(({draft}) => {
          draft[key] = a
        })
      })
    }),
    useValue: useCallback(() => store.useSelectValue(key)[key])
  }
}
