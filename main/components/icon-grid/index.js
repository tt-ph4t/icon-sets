import {useBatcher} from '@tanstack/react-pacer'
import {
  VscodeFormContainer,
  VscodeFormGroup,
  VscodeFormHelper,
  VscodeLabel
} from '@vscode-elements/react-elements'
import {useSetState} from 'ahooks'
import {sentenceCase} from 'change-case'
import {
  clone,
  flow,
  head,
  initial,
  last,
  mapValues,
  pick,
  sampleSize,
  shuffle,
  tail,
  uniq
} from 'es-toolkit'
import {reverse} from 'es-toolkit/compat'
import {map, pipe} from 'es-toolkit/fp'
import {sort} from 'fast-sort'
import root from 'react-shadow'

import {component} from '../../hocs'
import {useEffect} from '../../hooks/use-effect'
import {useFavoritedIcons} from '../../hooks/use-favorited-icons'
import {useMemo} from '../../hooks/use-memo'
import {useRemount} from '../../hooks/use-remount'
import {filterValidIconIds, hasValues, validateIconId} from '../../misc'
import {SORT_DIRECTIONS, THEME} from '../../misc/constants'
import {pluralize} from '../../misc/pluralize'
import {prettyBytes} from '../../misc/pretty-bytes'
import {Button} from '../button'
import {Menu} from '../menu'
import {Slot} from '../slot'
import Grid from './grid'
import Item from './item'
import Search from './search'
import useFilteredIconIds from './use-filtered-icon-ids'

const actions = mapValues(
  {
    head,
    initial,
    last,
    reverse,
    shuffle,
    tail,
    uniq
  },
  fn => flow(clone, fn, filterValidIconIds)
)

const noIcons = (
  <VscodeFormContainer
    style={{
      alignItems: 'center',
      display: 'flex',
      height: '100%',
      justifyContent: 'center',
      maxWidth: 'unset'
    }}>
    <VscodeFormGroup variant='settings-group'>
      <VscodeLabel required>No Icons</VscodeLabel>
    </VscodeFormGroup>
  </VscodeFormContainer>
)

export const IconGrid = Object.assign(
  useRemount.with(
    component(
      ({
        children,
        iconIds,
        searchTerm,
        [useRemount.key]: remount,
        ...props
      }) => {
        iconIds = useMemo(() => filterValidIconIds(iconIds), [iconIds])

        const favoritedIcons = useFavoritedIcons()
        const filteredIconIds = useFilteredIconIds(iconIds, searchTerm)

        const [state, setState] = useSetState({
          iconIds
        })

        const batcher = useBatcher(
          items => {
            setState(state => ({
              iconIds: last(items)(state.iconIds)
            }))
          },
          {
            wait: 300
          }
        )

        const hasFilteredIconIds = hasValues(filteredIconIds)

        useEffect(() => {
          batcher.addItem(() => filteredIconIds)
        }, [filteredIconIds])

        return (
          <div
            style={{
              '--size': '100%',

              height: 'var(--size)',
              position: 'relative',
              width: 'var(--size)'
            }}>
            <VscodeFormContainer
              style={{
                position: 'absolute',
                right: 'calc(var(--spacing) * 2)',
                top: 0,
                zIndex: 1
              }}>
              <VscodeFormGroup variant='settings-group'>
                <VscodeFormHelper
                  style={{
                    alignItems: 'flex-end',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'calc(var(--spacing) * 2)'
                  }}>
                  <batcher.Subscribe
                    selector={batcherState =>
                      pick(batcherState, ['isPending'])
                    }>
                    {batcherState => (
                      <Button.Group>
                        <Menu
                          data={
                            hasFilteredIconIds && [
                              'Favorite',
                              ...pipe(
                                useFavoritedIcons.actions,
                                Object.entries,
                                map(([a, b]) => ({
                                  label: b,
                                  onClick: () => {
                                    favoritedIcons[a](...state.iconIds)
                                  }
                                }))
                              ),
                              'Sort',
                              ...pipe(
                                SORT_DIRECTIONS,
                                Object.entries,
                                map(([a, b]) => ({
                                  ...b,
                                  onClick: () => {
                                    batcher.addItem(iconIds =>
                                      sort(iconIds)[a]()
                                    )
                                  }
                                }))
                              ),
                              'More',
                              ...pipe(
                                actions,
                                Object.entries,
                                map(([a, b]) => ({
                                  label: sentenceCase(a),
                                  onClick: () => {
                                    batcher.addItem(b)
                                  }
                                }))
                              ),
                              {
                                label: 'Sample',
                                onClick: () => {
                                  batcher.addItem(() =>
                                    sampleSize(filteredIconIds, 1)
                                  )
                                }
                              },
                              true,
                              {
                                description: prettyBytes(0),
                                label: 'Download'
                              }
                            ]
                          }
                          render={
                            <Button.Group.Item>
                              {pluralize(state.iconIds, 'icon')}
                            </Button.Group.Item>
                          }
                        />
                        <Button.Group.Item
                          icon={remount.icon}
                          onClick={remount}
                          secondary={!batcherState.isPending}
                        />
                      </Button.Group>
                    )}
                  </batcher.Subscribe>
                  {children}
                </VscodeFormHelper>
              </VscodeFormGroup>
            </VscodeFormContainer>
            {hasFilteredIconIds ? (
              <Grid
                colWidth={100}
                count={state.iconIds.length}
                renderItem={(...[, {context}]) => {
                  const iconId = state.iconIds[context.index]

                  if (validateIconId(iconId))
                    return (
                      <div
                        style={{
                          alignItems: 'center',
                          display: 'flex',
                          justifyContent: 'center'
                        }}>
                        <Item iconId={iconId} index={context.index} />
                      </div>
                    )
                }}
                {...props}
              />
            ) : (
              noIcons
            )}
          </div>
        )
      }
    )
  ),
  {
    PopoverStyle: component(props => (
      <Slot
        style={{
          ...THEME.CARD_STYLE,
          height: 350,
          width: 550
        }}>
        <root.div {...props} />
      </Slot>
    )),
    Search
  }
)
