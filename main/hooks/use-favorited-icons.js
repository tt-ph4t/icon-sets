import {useBatchedCallback} from '@tanstack/react-pacer'
import {last, union, without} from 'es-toolkit'
import {castArray} from 'es-toolkit/compat'
import {forEach, pipe, uniq} from 'es-toolkit/fp'

import {filterValidIconIds} from '../misc'
import {EMPTY} from '../misc/constants'
import {useCallback} from './use-callback'
import {useLocalStorage} from './use-local-storage'

const defaultValue = EMPTY.ARRAY
const resetState = () => defaultValue

export const useFavoritedIcons = Object.assign(
  (key = 'useFavoritedIcons') => {
    const [state, setState] = useLocalStorage(key, {
      defaultValue
    })

    const batchedSetState = useBatchedCallback(items => {
      setState((...args) =>
        pipe(items, last, a => a(...args), filterValidIconIds)
      )
    })

    const set = pipe(state, filterValidIconIds, a => new Set(a))

    return {
      add: useCallback((...iconIds) => {
        batchedSetState(state => union(iconIds, state))
      }),
      delete: useCallback((...iconIds) => {
        batchedSetState(state => without(state, ...iconIds))
      }),
      get: useCallback(() => [...set]),
      has: useCallback((...iconIds) =>
        iconIds.every(iconId => set.has(iconId))
      ),
      reset: useCallback(() => {
        batchedSetState(resetState)
      }),
      toggle: useCallback((...iconIds) => {
        batchedSetState(state => {
          const a = new Set()
          const b = pipe(state, castArray, a => new Set(a))

          pipe(
            iconIds,
            uniq(),
            forEach(iconId => {
              b.has(iconId) ? b.delete(iconId) : a.add(iconId)
            })
          )

          return [...a, ...b]
        })
      })
    }
  },
  {
    actions: {
      add: 'Add',
      delete: 'Delete',
      toggle: 'Toggle'
    }
  }
)
