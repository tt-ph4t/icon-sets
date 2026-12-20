import {isTruthy} from '@sindresorhus/is'
import {
  useIsFetching,
  useIsMutating,
  useIsRestoring
} from '@tanstack/react-query'
import {map, pipe} from 'es-toolkit/fp'
import {some} from 'es-toolkit/fp/iterator'

const hooks = [useIsFetching, useIsMutating, useIsRestoring]

export const useIsQueryBusy = (...args) =>
  pipe(
    hooks,
    map(a => a(...args)),
    some(isTruthy)
  )
