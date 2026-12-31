import {useQuery} from '@tanstack/react-query'
import {mapValues} from 'es-toolkit'
import {groupBy, pipe} from 'es-toolkit/fp'
import {sort} from 'fast-sort'

import {Collapsible} from '../../../components/collapsible'
import {component} from '../../../hocs'
import {useState} from '../../../hooks/use-state'
import {DEFAULT_QUERY_OPTIONS, ICON_SET_GROUPS} from '../../../misc/constants'
import {pluralize} from '../../../misc/pluralize'
import collapsibleList from '../collapsible-list'
import IconSet from './icon-set'

const CollapsibleList = collapsibleList()

const queryOptions = {
  ...DEFAULT_QUERY_OPTIONS,
  select: iconSets => {
    const categories = pipe(
      iconSets,
      Object.values,
      groupBy(ICON_SET_GROUPS.Category),
      a =>
        mapValues(a, iconSets =>
          iconSets.map(iconSet => ({
            prefix: iconSet.prefix
          }))
        )
    )

    return {
      iconSet: {
        category: {
          list: categories,
          names: pipe(categories, Object.keys, a => sort(a).asc())
        },
        prefixes: Object.keys(iconSets)
      }
    }
  }
}

export default component(() => {
  const query = useQuery(queryOptions)
  const [state, setState] = useState()

  const iconSetPrefixes =
    query.data.iconSet.category.list[state]?.map(iconSet => iconSet.prefix) ??
    query.data.iconSet.prefixes

  return (
    <Collapsible
      defaultOpen
      description={iconSetPrefixes.length}
      heading='icon sets'>
      <CollapsibleList
        ids={iconSetPrefixes}
        menu={[
          pluralize(query.data.iconSet.category.names, 'category'),
          ...query.data.iconSet.category.names.map(category => ({
            checked: category === state,
            label: category,
            onClick: () => {
              setState(state => state === category || category)
            }
          }))
        ]}
        renderItem={(...[, {context}]) => (
          <IconSet index={context.index} prefix={context.id} />
        )}
      />
    </Collapsible>
  )
})
