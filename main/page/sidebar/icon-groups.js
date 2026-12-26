import {useQuery} from '@tanstack/react-query'
import {capitalCase} from 'change-case'
import {mapValues} from 'es-toolkit'
import {castArray} from 'es-toolkit/compat'
import {forEach, map, pipe} from 'es-toolkit/fp'
import {sort} from 'fast-sort'

import {Collapsible} from '../../components/collapsible'
import {IconGrid} from '../../components/icon-grid'
import {component} from '../../hocs'
import {useState} from '../../hooks/use-state'
import {DEFAULT_QUERY_OPTIONS, ID_SEPARATOR} from '../../misc/constants'
import {getId} from '../../misc/get-id'
import {pluralize} from '../../misc/pluralize'
import collapsibleList from './collapsible-list'

const CollapsibleList = collapsibleList()

const groupSelectors = {
  Author: iconSet => iconSet.author.name,
  Category: iconSet => iconSet.category,
  Grid: iconSet => iconSet.grid,
  License: iconSet => iconSet.license.spdx
}

const queryOptions = {
  ...DEFAULT_QUERY_OPTIONS,
  select: iconSets => {
    const data = {}

    const set = (a, b, iconIds) => {
      pipe(iconIds, castArray, c => {
        ;((data[a] ??= {})[b] ??= []).push(...c)
      })
    }

    pipe(
      iconSets,
      Object.values,
      forEach(iconSet => {
        pipe(
          iconSet.icons,
          map(icon => {
            const iconId = getId(iconSet.prefix, icon)

            set('Icon', capitalCase(icon), iconId)

            return iconId
          }),
          iconIds => {
            mapValues(groupSelectors, (a, b) => {
              set(b, a(iconSet), iconIds)
            })

            for (const tag of iconSet.tags) set('Tag', tag, iconIds)
          }
        )

        pipe(
          iconSet.chars,
          Object.entries,
          forEach(([character, icon]) => {
            set('Character', character, getId(iconSet.prefix, icon))
          })
        )

        pipe(
          iconSet.aliases,
          Object.entries,
          forEach(([alias, icons]) => {
            for (const icon of icons)
              set('Alias', capitalCase(alias), getId(iconSet.prefix, icon))
          })
        )
      })
    )

    return {
      CollapsibleListIdsMap: mapValues(data, (a, b) =>
        pipe(
          a,
          Object.keys,
          a => sort(a).asc(),
          map(a => getId(`[${b}]`, a))
        )
      ),
      groupedIconIds: data
    }
  }
}

export default component(() => {
  const query = useQuery(queryOptions)
  const [state, setState] = useState('Category')

  return (
    <Collapsible
      description={query.data.CollapsibleListIdsMap[state].length}
      heading='icon groups'>
      <CollapsibleList
        ids={query.data.CollapsibleListIdsMap[state]}
        menu={[
          pluralize(query.data.CollapsibleListIdsMap, 'group'),
          ...pipe(
            query.data.CollapsibleListIdsMap,
            Object.keys,
            a => sort(a).asc(),
            map(a => ({
              checked: a === state,
              label: a,
              onClick: () => {
                setState(a)
              }
            }))
          )
        ]}
        renderItem={(...[, {context}]) => {
          const [, heading] = context.id.split(ID_SEPARATOR)
          const iconIds = query.data.groupedIconIds[state][heading]

          return (
            <Collapsible description={iconIds.length} heading={heading}>
              <div
                style={{
                  height: 'var(--sidebar-content-height)'
                }}>
                <IconGrid iconIds={iconIds} />
              </div>
            </Collapsible>
          )
        }}
      />
    </Collapsible>
  )
})
