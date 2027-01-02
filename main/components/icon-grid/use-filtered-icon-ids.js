import uFuzzy from '@leeoniya/ufuzzy'
import {isNumber} from '@sindresorhus/is'
import {castArray, first} from 'es-toolkit/compat'
import {filter, map, pipe} from 'es-toolkit/fp'

import {useMemo} from '../../hooks/use-memo'
import useSearchTerm from './use-search-term'

const uf = new uFuzzy()

export default (iconIds, searchTerm_) => {
  const searchTerm = useSearchTerm()
  const needle = searchTerm_ ?? searchTerm.useValue()

  return useMemo(() => {
    if (searchTerm.isDefault(needle)) return iconIds

    return pipe(
      iconIds,
      a => uf.search(a, needle),
      first,
      castArray,
      filter(isNumber),
      map(a => iconIds[a])
    )
  }, [needle, iconIds])
}
