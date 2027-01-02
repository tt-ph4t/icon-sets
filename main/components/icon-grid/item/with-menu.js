import {mergeProps} from '@base-ui/react'
import {defaultIconSizeCustomisations} from '@iconify/utils'
import {isSafeInteger} from '@sindresorhus/is'
import {useQuery} from '@tanstack/react-query'
import {isEqual} from '@ver0/deep-equal'
import {capitalCase, sentenceCase} from 'change-case'
import {findKey, identity, mapValues, noop, range} from 'es-toolkit'
import {castArray, size} from 'es-toolkit/compat'
import {
  compact,
  filter,
  flatMapDeep,
  groupBy,
  join,
  map,
  pick,
  pipe,
  union
} from 'es-toolkit/fp'
import {every, reduce} from 'es-toolkit/fp/iterator'
import mime from 'mime'
import React from 'react'

import {IconGrid} from '../'
import {component} from '../../../hocs'
import {useCallback} from '../../../hooks/use-callback'
import {useCustomizedIcons} from '../../../hooks/use-customized-icons'
import {useFavoritedIcons} from '../../../hooks/use-favorited-icons'
import {useIconQuery} from '../../../hooks/use-icon-query'
import {useMemo} from '../../../hooks/use-memo'
import {useRemount} from '../../../hooks/use-remount'
import {
  copy,
  fileSaver,
  getIconFilePaths,
  hasValues,
  numbers,
  sizeLabel
} from '../../../misc'
import {buildContext} from '../../../misc/build-context'
import {buildIcon} from '../../../misc/build-icon'
import {
  DEFAULT_ICON_CUSTOMISATIONS,
  DEFAULT_QUERY_OPTIONS,
  EMPTY,
  ICON_SET_GROUPS,
  ICONIFY_API_URLS
} from '../../../misc/constants'
import {getId} from '../../../misc/get-id'
import {openInNewTab} from '../../../misc/open-in-new-tab'
import {stringToIcon} from '../../../misc/string-to-icon'
import {takumi} from '../../../misc/takumi'
import {timeAgo} from '../../../misc/time-ago'
import {File} from '../../file'
import {Menu} from '../../menu'
import {Slot} from '../../slot'
import {Tabs} from '../../tabs'
import useSearchTerm from '../use-search-term'
import Context from './context'

const flipDirections = {
  hFlip: 'Horizontal',
  vFlip: 'Vertical'
}

const rotate = {
  step: 90,
  values: range(DEFAULT_ICON_CUSTOMISATIONS.rotate, 4)
}

const aaaaaaaaaaaaaaaaaaaaaaaaa = value =>
  pipe(
    value,
    castArray,
    map(Math.round),
    filter(isSafeInteger),
    map(Math.abs),
    filter(Boolean)
  )

const RelatedIconSets = Object.assign(
  component(({getKey = noop}) => {
    const {prefix} = RelatedIconSets.Context.useSelectValue('prefix')

    const query = useQuery({
      ...DEFAULT_QUERY_OPTIONS,
      select: iconSets => {
        const key = getKey(iconSets[prefix])

        return pipe(
          iconSets,
          Object.values,
          groupBy(a => isEqual(getKey(a), key)),
          a => a.true,
          flatMapDeep(a => a.icons.map(b => getId(a.prefix, b)))
        )
      }
    })

    return (
      <IconGrid.PopoverStyle>
        <IconGrid iconIds={query.data} />
      </IconGrid.PopoverStyle>
    )
  }),
  {
    Alias: Object.assign(
      component(props => {
        const query = useQuery(RelatedIconSets.Alias.queryOptions)

        return (
          <IconGrid.PopoverStyle>
            <IconGrid iconIds={query.data} {...props} />
          </IconGrid.PopoverStyle>
        )
      }),
      {
        queryOptions: {
          ...DEFAULT_QUERY_OPTIONS,
          select: iconSets =>
            pipe(
              iconSets,
              Object.values,
              flatMapDeep(iconSet =>
                iconSet.icons.map(icon => getId(iconSet.prefix, icon))
              )
            )
        }
      }
    ),
    Character: component(({character}) => {
      const query = useQuery({
        ...DEFAULT_QUERY_OPTIONS,
        select: iconSets =>
          pipe(
            iconSets,
            Object.values,
            map(iconSet => {
              const icon = iconSet.chars[character]

              if (icon) return getId(iconSet.prefix, icon)
            }),
            compact()
          )
      })

      return (
        <IconGrid.PopoverStyle>
          <IconGrid iconIds={query.data} />
        </IconGrid.PopoverStyle>
      )
    }),
    Context: buildContext({
      prefix: undefined
    })
  }
)

export default Component =>
  component(({menu, [useRemount.key]: remount, ...props}) => {
    const context = Context.useSelectValue('iconId', 'index')
    const {icon} = stringToIcon(context.iconId)
    const customizedIcons = useCustomizedIcons()
    const favoritedIcons = useFavoritedIcons()
    const {iconCustomisations} = useCustomizedIcons.useSelect(context.iconId)
    const searchTerm = useSearchTerm()

    const {global: globalIconCustomisations} = useCustomizedIcons
      .useStore()
      .useSelectValue('global')

    const iconQuery = useIconQuery(context.iconId, {
      select: identity
    })

    const iconSetQuery = useQuery({
      ...DEFAULT_QUERY_OPTIONS,
      enabled: iconQuery.isSuccess,
      select: useCallback(
        ({[icon.prefix]: {icons, ...iconSet}}) => iconSet,
        [icon.prefix]
      )
    })

    const iconSize = mapValues(
      defaultIconSizeCustomisations,
      (...[, a]) => iconCustomisations[a] ?? iconQuery.data.data[a]
    )

    const isDefaultIconSizeCustomisations = pipe(
      iconCustomisations,
      pipe(defaultIconSizeCustomisations, Object.keys, pick),
      a => isEqual(a, defaultIconSizeCustomisations)
    )

    const iconAliases = useMemo(
      () =>
        pipe(
          iconQuery.data.name,
          castArray,
          union(iconSetQuery.data.aliases[iconQuery.data.name] ?? EMPTY.ARRAY)
        ),
      [iconQuery.data.name, iconSetQuery.data.aliases]
    )

    const iconCharacter = useMemo(
      () => findKey(iconSetQuery.data.chars, a => a === iconQuery.data.name),
      [iconSetQuery.data.chars, iconQuery.data.name]
    )

    return (
      <RelatedIconSets.Context prefix={iconSetQuery.data.prefix}>
        <Menu
          data={[
            {
              label: capitalCase(iconQuery.data.name),
              menu: [
                remount.menu,
                {
                  label: 'To',
                  menu: [
                    {
                      description: size(iconQuery.data[buildIcon.key].idCases),
                      label: 'ID cases',
                      popover: () => (
                        <File
                          content={pipe(
                            iconQuery.data[buildIcon.key].idCases,
                            Object.entries,
                            map(([a, b]) => `# ${sentenceCase(a)}\n${b}`),
                            join('\n\n')
                          )}
                        />
                      )
                    },
                    {
                      label: 'Iconify API',
                      popover: () => (
                        <Tabs.Card
                          data={mapValues(
                            {
                              CSS: () => {
                                const url = new URL(
                                  `${ICONIFY_API_URLS[0]}/${iconSetQuery.data.prefix}.css?icons=${iconQuery.data.name}`
                                )

                                url.searchParams.set(
                                  'color',
                                  globalIconCustomisations.color
                                )

                                return url
                              },
                              JSON: () => {
                                const url = new URL(
                                  `${ICONIFY_API_URLS[0]}/${iconSetQuery.data.prefix}.json?icons=${iconQuery.data.name}`
                                )

                                url.searchParams.set('pretty', true)

                                return url
                              },
                              SVG: () => {
                                const url = new URL(
                                  `${ICONIFY_API_URLS[0]}/${iconSetQuery.data.prefix}/${iconQuery.data.name}.svg`
                                )

                                url.searchParams.set(
                                  'color',
                                  globalIconCustomisations.color
                                )

                                mapValues(iconSize, (a, b) => {
                                  url.searchParams.set(b, a)
                                })

                                url.searchParams.set(
                                  'flip',
                                  pipe(
                                    iconCustomisations,
                                    pipe(flipDirections, Object.keys, pick),
                                    Object.entries,
                                    map(([a, b]) => b && flipDirections[a]),
                                    compact(),
                                    String,
                                    a => a.toLowerCase()
                                  )
                                )

                                url.searchParams.set(
                                  'rotate',
                                  iconCustomisations.rotate
                                )

                                url.searchParams.set('box', true)

                                return url
                              }
                            },
                            a => ({
                              render: () => (
                                <File
                                  content={pipe(
                                    ICONIFY_API_URLS,
                                    map(b => {
                                      const url = a()

                                      url.hostname = new URL(b).hostname

                                      return url
                                    }),
                                    join('\n')
                                  )}
                                />
                              )
                            })
                          )}
                        />
                      )
                    },
                    {
                      label: '@iconify/utils',
                      popover: () => (
                        <Tabs.Card
                          data={pipe(
                            iconQuery.data[buildIcon.key].paths,
                            Object.entries,
                            reduce((a, [b, c]) => {
                              const icon = iconQuery.data[buildIcon.key].as(b)

                              a[b.toUpperCase()] = {
                                disabled: !hasValues(icon),
                                render: () => (
                                  <File content={icon.data} name={c.label} />
                                )
                              }

                              return a
                            }, {})
                          )}
                        />
                      )
                    },
                    {
                      label: '@svgt/core',
                      popover: () => (
                        <Tabs.Card
                          data={pipe(
                            iconQuery.data[buildIcon.key].to.frameworks,
                            Object.entries,
                            reduce((a, [b, c]) => {
                              a[b] = {
                                render: () => (
                                  <File content={c.data} name={c.fileName} />
                                )
                              }

                              return a
                            }, {})
                          )}
                        />
                      )
                    },
                    'takumi-js',
                    ...pipe(
                      takumi.formats,
                      Object.entries,
                      map(([a, b]) => ({
                        label: a.toUpperCase(),
                        menu:
                          b &&
                          pipe(
                            [
                              {
                                label: 'View',
                                onClick: openInNewTab.objectURL
                              },
                              ClipboardItem.supports(b) && {
                                label: 'Copy',
                                onClick: async value => {
                                  await copy(value, {
                                    format: b
                                  })
                                }
                              },
                              {
                                label: 'Download',
                                onClick: async data => {
                                  await fileSaver(
                                    data,
                                    getIconFilePaths(iconQuery.data, a).label
                                  )
                                }
                              }
                            ],
                            compact(), // ?
                            map(({onClick, ...rest}) => ({
                              onClick: async () => {
                                pipe(
                                  await takumi(
                                    (a === 'jpeg' && !iconSetQuery.data.palette
                                      ? React.cloneElement
                                      : identity)(
                                      iconQuery.data[buildIcon.key].to.react,
                                      mergeProps(
                                        iconQuery.data[buildIcon.key].to.react
                                          .props,
                                        {
                                          style: {
                                            backgroundColor: 'white'
                                          }
                                        }
                                      )
                                    ),
                                    {
                                      ...iconSize,
                                      format: a
                                    }
                                  ),
                                  castArray,
                                  blobParts =>
                                    new Blob(blobParts, {
                                      type: mime.getType(a)
                                    }),
                                  onClick
                                )
                              },
                              ...rest
                            }))
                          )
                      }))
                    )
                  ]
                },
                {
                  label: 'Customisation',
                  menu: [
                    {
                      label: 'Reset',
                      onClick: () => {
                        customizedIcons.delete(context.iconId)
                      }
                    },
                    true,
                    'Rotate',
                    ...rotate.values.map(value => ({
                      checked: value === iconCustomisations.rotate,
                      label: `${value * rotate.step}deg`,
                      onClick: () => {
                        customizedIcons.set(context.iconId, () => ({
                          rotate: value
                        }))
                      }
                    })),
                    'Flip',
                    ...pipe(
                      flipDirections,
                      Object.entries,
                      map(([flipDirection, label]) => {
                        const checked = iconCustomisations[flipDirection]

                        return {
                          checked,
                          label,
                          onClick: () => {
                            customizedIcons.set(context.iconId, () => ({
                              [flipDirection]: !checked
                            }))
                          }
                        }
                      })
                    )
                  ]
                },
                'Favorite',
                ...pipe(
                  useFavoritedIcons.actions,
                  Object.entries,
                  map(([a, b]) => ({
                    label: b,
                    onClick: () => {
                      favoritedIcons[a](context.iconId)
                    }
                  }))
                ),
                ...castArray(menu)
              ]
            },
            true,
            'Info',
            {
              description: iconSetQuery.data.name,
              label: 'Set name',
              onClick: () => {
                prompt(iconSetQuery.data.prefix, iconSetQuery.data.name)
              },
              popover: () => (
                <RelatedIconSets getKey={iconSet => iconSet.prefix} />
              )
            },
            {
              description: iconSetQuery.data.author.name,
              label: 'Author',
              onClick: () => {
                prompt(
                  iconSetQuery.data.author.url,
                  iconSetQuery.data.author.name
                )
              },
              popover: () => <RelatedIconSets getKey={ICON_SET_GROUPS.Author} />
            },
            {
              description: iconSetQuery.data.category,
              icon: 'tag',
              label: 'Category',
              popover: () => (
                <RelatedIconSets getKey={ICON_SET_GROUPS.Category} />
              )
            },
            {
              description: iconSetQuery.data.license.spdx,
              label: 'License',
              onClick: () => {
                prompt(
                  iconSetQuery.data.license.url,
                  `${iconSetQuery.data.license.name}${iconSetQuery.data.license.osiApproved ? ' (OSI)' : ''}`
                )
              },
              popover: () => (
                <RelatedIconSets getKey={ICON_SET_GROUPS.License} />
              )
            },
            'Specs',
            {
              description: iconSetQuery.data.grid,
              label: 'Grid',
              popover: () => <RelatedIconSets getKey={ICON_SET_GROUPS.Grid} />
            },
            {
              description: sizeLabel(iconSize),
              icon: 'symbol-ruler',
              label: 'Size',
              menu: [
                {
                  checked: isDefaultIconSizeCustomisations,
                  disabled: isDefaultIconSizeCustomisations,
                  label: 'Default',
                  onClick: () => {
                    customizedIcons.set(
                      context.iconId,
                      () => defaultIconSizeCustomisations
                    )
                  }
                },
                {
                  label: 'Set',
                  onClick: () => {
                    const value = aaaaaaaaaaaaaaaaaaaaaaaaa(
                      numbers(prompt(undefined, sizeLabel(iconSize)), {
                        splitter: /[,\sx]+/u
                      })
                    )

                    if (hasValues(value)) {
                      const size = {
                        height: value[1] ?? iconSize.height,
                        width: value[0] ?? iconSize.width
                      }

                      if (!isEqual(size, iconSize))
                        customizedIcons.set(context.iconId, () => size)
                    }
                  }
                },
                {
                  label: 'Scale',
                  onClick: () => {
                    const [scale] = aaaaaaaaaaaaaaaaaaaaaaaaa(
                      numbers(prompt(undefined, 1), {
                        splitter: ' '
                      })
                    )

                    if (hasValues(scale))
                      customizedIcons.set(context.iconId, () => {
                        const a = mapValues(iconSize, a => a * scale)

                        if (pipe(a, Object.values, every(isSafeInteger)))
                          return a
                      })
                  }
                }
              ]
            },
            {
              description: iconCharacter,
              label: 'Character',
              onClick: () => {
                pipe(iconQuery.data.name, capitalCase, a =>
                  prompt(a, iconCharacter)
                )
              },
              popover: () => (
                <RelatedIconSets.Character character={iconCharacter} />
              )
            },
            {
              description: ICON_SET_GROUPS.Palette(iconSetQuery.data),
              label: 'Palette',
              popover: () => (
                <RelatedIconSets getKey={ICON_SET_GROUPS.Palette} />
              )
            },
            'Misc',
            {
              description: iconAliases.length,
              label: 'Alias',
              popover: () => (
                <Tabs.Card
                  data={iconAliases.reduce((a, b) => {
                    a[capitalCase(b)] = {
                      render: () => <RelatedIconSets.Alias searchTerm={b} />
                    }

                    return a
                  }, {})}
                />
              )
            },
            {
              description: iconSetQuery.data.version,
              label: 'Version'
            },
            {
              description: timeAgo.unix(iconSetQuery.data.lastModified),
              icon: 'history',
              label: 'Last modified',
              onClick: () => {
                prompt('Unix time', iconSetQuery.data.lastModified)
              },
              popover: () => (
                <RelatedIconSets
                  getKey={iconSet => timeAgo.unix(iconSet.lastModified)}
                />
              )
            },
            {
              description: context.index + 1,
              label: 'Order'
            }
          ]}
          render={
            <Slot
              style={{
                position: 'relative'
              }}
            />
          }>
          <div {...props}>
            <Component />
          </div>
        </Menu>
      </RelatedIconSets.Context>
    )
  })
