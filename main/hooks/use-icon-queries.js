import {defaultIconProps, mergeIconData} from '@iconify/utils'
import {useQueries, useQuery} from '@tanstack/react-query'
import {mapValues, pick} from 'es-toolkit'
import {map, pipe} from 'es-toolkit/fp'

import {buildIcon} from '../misc/build-icon'
import {DEFAULT_QUERY_OPTIONS} from '../misc/constants'
import {getQueryOptions} from '../misc/get-query-options'
import {stringToIcon} from '../misc/string-to-icon'
import {useCustomizedIcons} from './use-customized-icons'

const contextQueryOptions = {
  ...DEFAULT_QUERY_OPTIONS,
  select: iconSets =>
    mapValues(iconSets, iconSet => ({
      palette: iconSet.palette,
      setName: iconSet.name
    }))
}

const selectGlobalIconCustomisations = ({draft}) => ({
  color: draft.global.color
})

const defaultQueryOptions = pick(DEFAULT_QUERY_OPTIONS, ['select'])

export const useIconQueries = (...icons) => {
  const contextQuery = useQuery(contextQueryOptions)

  const globalIconCustomisations = useCustomizedIcons
    .useStore()
    .useSelectValue(selectGlobalIconCustomisations)

  return pipe(
    icons,
    map(({iconCustomisations, iconId, queryOptions = defaultQueryOptions}) => {
      const {icon} = stringToIcon(iconId)

      return getQueryOptions.icon(icon.prefix, icon.name, {
        delay: 250,
        enabled: contextQuery.isSuccess,
        gcTime: 6000,
        ...queryOptions,
        select: data =>
          queryOptions.select(
            buildIcon(
              {
                data: mergeIconData(defaultIconProps, data),
                id: iconId,
                ...icon,
                ...contextQuery.data[icon.prefix]
              },
              {
                ...iconCustomisations,
                ...globalIconCustomisations
              }
            )
          )
      })
    }),
    queries =>
      useQueries({
        queries
      })
  )
}
