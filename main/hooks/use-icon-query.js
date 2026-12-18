import {first} from 'es-toolkit/compat'
import {pipe} from 'es-toolkit/fp'

import {useCustomizedIcons} from './use-customized-icons'
import {useIconQueries} from './use-icon-queries'

export const useIconQuery = (iconId, options) => {
  const {iconCustomisations} = useCustomizedIcons.useSelect(iconId)

  return pipe(
    {
      iconCustomisations,
      iconId,
      queryOptions: options
    },
    useIconQueries,
    first
  )
}
