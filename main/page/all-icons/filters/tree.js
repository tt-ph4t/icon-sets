import {useQuery} from '@tanstack/react-query'
import {VscodeToolbarContainer} from '@vscode-elements/react-elements'
import {intersection, mapValues, union, without} from 'es-toolkit'
import {size} from 'es-toolkit/compat'
import {flatMapDeep, groupBy, map, pipe, uniq} from 'es-toolkit/fp'
import {reduce} from 'es-toolkit/fp/iterator'
import {sort} from 'fast-sort'

import {ToolbarButton} from '../../../components/toolbar-button'
import {Tree} from '../../../components/tree'
import {component} from '../../../hocs'
import {useCallback} from '../../../hooks/use-callback'
import {DEFAULT_QUERY_OPTIONS, EMPTY} from '../../../misc/constants'
import {pluralize} from '../../../misc/pluralize'
import {isFiltered, useStore} from '../misc'

const queryOptions = {
  ...DEFAULT_QUERY_OPTIONS,
  select: iconSets => ({
    iconSet: {
      groups: pipe(
        mapValues(
          {
            ...mapValues(
              {
                author: iconSet => iconSet.author.name,
                category: iconSet => iconSet.category,
                grid: iconSet => iconSet.grid,
                license: iconSet => iconSet.license.spdx,
                palette: iconSet =>
                  iconSet.palette ? 'Multiple colors' : 'Monotone'
              },
              a => pipe(iconSets, Object.values, groupBy(a))
            ),
            ...mapValues(
              {
                tag: iconSet => iconSet.tags,
                theme: iconSet =>
                  [iconSet.prefixes, iconSet.suffixes].flatMap(Object.values)
              },
              fn =>
                pipe(
                  iconSets,
                  Object.values,
                  flatMapDeep(fn),
                  uniq(),
                  reduce((a, b) => {
                    a[b] = pipe(
                      iconSets,
                      Object.values,
                      groupBy(a => fn(a).includes(b)),
                      a => a.true
                    )

                    return a
                  }, {})
                )
            )
          },
          a =>
            pipe(
              a,
              a =>
                mapValues(a, (iconSets = EMPTY.ARRAY) =>
                  iconSets.map(iconSet => ({
                    prefix: iconSet.prefix
                  }))
                ),
              Object.entries,
              a => sort(a).asc(([a]) => a),
              Object.fromEntries
            )
        ),
        Object.entries,
        a => sort(a).asc(([, a]) => size(a)),
        Object.fromEntries
      ),
      prefixes: Object.keys(iconSets)
    }
  })
}

export default component(() => {
  const query = useQuery(queryOptions)
  const store = useStore()

  const {selectedIconSetPrefixes} = store.useSelectValue(
    'selectedIconSetPrefixes'
  )

  const filtered = isFiltered(
    query.data.iconSet.prefixes,
    selectedIconSetPrefixes
  )

  const toggleIconSetPrefixes = useCallback((checked, prefixes) => {
    store.set(({draft}) => {
      draft.selectedIconSetPrefixes = intersection(
        query.data.iconSet.prefixes,
        checked
          ? without(draft.selectedIconSetPrefixes, ...prefixes)
          : union(draft.selectedIconSetPrefixes, prefixes)
      )
    })
  })

  return (
    <>
      <VscodeToolbarContainer>
        <ToolbarButton
          checked={!filtered}
          controlled
          icon='check-all'
          onChange={() => {
            toggleIconSetPrefixes(!filtered, query.data.iconSet.prefixes)
          }}
        />
      </VscodeToolbarContainer>
      <Tree
        data={pipe(
          query.data.iconSet.groups,
          Object.entries,
          map(([a, b]) => {
            const label = pluralize(b, a)

            return {
              id: label,
              label,
              open: true,
              tree: pipe(
                b,
                Object.entries,
                map(([label, iconSets]) => {
                  label = `${label} (${iconSets.length})`

                  const iconSetPrefixes = iconSets.map(
                    iconSet => iconSet.prefix
                  )

                  const checked = selectedIconSetPrefixes.some(iconSetPrefix =>
                    iconSetPrefixes.includes(iconSetPrefix)
                  )

                  return {
                    checked,
                    id: label,
                    label,
                    onClick: () => {
                      toggleIconSetPrefixes(checked, iconSetPrefixes)
                    }
                  }
                })
              )
            }
          })
        )}
      />
    </>
  )
})
