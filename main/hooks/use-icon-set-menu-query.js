import {useQuery} from '@tanstack/react-query'
import {noop} from 'es-toolkit'
import {flatMapDeep, groupBy, pipe} from 'es-toolkit/fp'

import {DEFAULT_QUERY_OPTIONS} from '../misc/constants'
import {useCallback} from './use-callback'

export const useIconSetMenuQuery = (getItemProps = noop) =>
  useQuery({
    ...DEFAULT_QUERY_OPTIONS,
    select: useCallback(
      iconSets =>
        pipe(
          iconSets,
          Object.values,
          groupBy(iconSet => iconSet.name[0].toUpperCase()),
          Object.entries,
          flatMapDeep(([a, b]) => [
            a,
            b.map(iconSet => ({
              label: iconSet.name,
              ...getItemProps(iconSet)
            }))
          ])
        ),
      [getItemProps]
    )
  })
