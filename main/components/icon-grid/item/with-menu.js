import {mergeProps} from '@base-ui/react'
import {defaultIconSizeCustomisations} from '@iconify/utils'
import {isSafeInteger} from '@sindresorhus/is'
import {useQuery} from '@tanstack/react-query'
import {isEqual} from '@ver0/deep-equal'
import {capitalCase, sentenceCase} from 'change-case'
import {findKey, identity, mapValues, range} from 'es-toolkit'
import {castArray, size} from 'es-toolkit/compat'
import {compact, filter, join, map, pick, pipe, union} from 'es-toolkit/fp'
import mime from 'mime'
import React from 'react'

import {component} from '../../../hocs'
import {useCallback} from '../../../hooks/use-callback'
import {useCustomizedIcons} from '../../../hooks/use-customized-icons'
import {useFavoritedIcons} from '../../../hooks/use-favorited-icons'
import {useIconQuery} from '../../../hooks/use-icon-query'
import {useMemo} from '../../../hooks/use-memo'
import {
  copy,
  fileSaver,
  getIconFilePaths,
  hasValues,
  numbers,
  sizeLabel
} from '../../../misc'
import {buildIcon} from '../../../misc/build-icon'
import {
  DEFAULT_ICON_CUSTOMISATIONS,
  DEFAULT_QUERY_OPTIONS,
  EMPTY,
  ICONIFY_API_URLS
} from '../../../misc/constants'
import {openInNewTab} from '../../../misc/open-in-new-tab'
import {stringToIcon} from '../../../misc/string-to-icon'
import {takumi} from '../../../misc/takumi'
import {timeAgo} from '../../../misc/time-ago'
import {File} from '../../file'
import {Menu} from '../../menu'
import {Popover} from '../../popover'
import {useProgress} from '../../progress'
import {Slot} from '../../slot'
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

export default Component =>
  component(({menu, ...props}) => {
    const context = Context.useSelectValue('iconId', 'index')
    const {icon} = stringToIcon(context.iconId)
    const customizedIcons = useCustomizedIcons()
    const favoritedIcons = useFavoritedIcons()
    const {iconCustomisations} = useCustomizedIcons.useSelect(context.iconId)
    const searchTerm = useSearchTerm()
    const progress = useProgress()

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

    return (
      <Menu
        data={[
          {
            icon: favoritedIcons.has(context.iconId) ? 'bookmark' : undefined,
            label: capitalCase(iconQuery.data.name),
            menu: [
              {
                label: 'To',
                menu: [
                  ...pipe(
                    iconQuery.data[buildIcon.key].paths,
                    Object.entries,
                    map(([a, b]) => {
                      const icon = iconQuery.data[buildIcon.key].as(a)

                      return {
                        label: a.toUpperCase(),
                        wrapper: children =>
                          hasValues(icon) && (
                            <Popover.Primitive
                              content={
                                <File contents={icon.data} name={b.label} />
                              }
                              render={children}
                              side='right'
                            />
                          )
                      }
                    })
                  ),
                  'Takumi',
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
                            onClick: () => {
                              progress.with(async () => {
                                pipe(
                                  await takumi(
                                    (a === 'jpeg' && !iconQuery.data.palette
                                      ? React.cloneElement
                                      : identity)(
                                      iconQuery.data[buildIcon.key].to
                                        .reactElement,
                                      mergeProps(
                                        iconQuery.data[buildIcon.key].to
                                          .reactElement.props,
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
                              })
                            },
                            ...rest
                          }))
                        )
                    }))
                  ),
                  'Components',
                  ...pipe(
                    iconQuery.data[buildIcon.key].to.frameworks,
                    Object.entries,
                    map(([a, b]) => ({
                      label: a,
                      wrapper: children => (
                        <Popover.Primitive
                          content={<File contents={b.data} name={b.fileName} />}
                          render={children}
                          side='right'
                        />
                      )
                    }))
                  ),
                  {
                    separator: true
                  },
                  {
                    label: 'Iconify API',
                    wrapper: children => (
                      <Popover.Primitive
                        content={
                          <File
                            contents={pipe(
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
                              Object.entries,
                              map(
                                ([a, b]) =>
                                  `# ${a}\n${pipe(
                                    ICONIFY_API_URLS,
                                    map(a => {
                                      const url = b()

                                      url.hostname = new URL(a).hostname

                                      return url
                                    }),
                                    join('\n')
                                  )}`
                              ),
                              join('\n\n'),
                              a => `# https://iconify.design/docs/api\n\n${a}`
                            )}
                            name='.md'
                          />
                        }
                        render={children}
                        side='right'
                      />
                    )
                  }
                ]
              },
              {
                label: 'Customisation',
                menu: [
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
                  ),
                  'More',
                  {
                    label: 'Restart animations', // ?
                    onClick: () => {
                      customizedIcons.set(context.iconId, () => ({
                        wrapSvgContentStart: `<!-- ${crypto.randomUUID()} -->`
                      }))
                    }
                  },
                  {
                    disabled: true,
                    label: 'Color'
                  },
                  {
                    label: 'Reset',
                    onClick: () => {
                      customizedIcons.delete(context.iconId)
                    }
                  }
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
              ...menu
            ],
            onClick: () => {
              favoritedIcons.toggle(context.iconId)
            }
          },
          {
            separator: true
          },
          'Info',
          {
            description: iconSetQuery.data.name,
            label: 'Set name',
            onClick: () => {
              prompt(iconSetQuery.data.prefix, iconSetQuery.data.name)
            }
          },
          {
            description: iconSetQuery.data.author.name,
            label: 'Author',
            onClick: () => {
              prompt(
                iconSetQuery.data.author.name,
                iconSetQuery.data.author.url
              )
            }
          },
          {
            description: iconSetQuery.data.category,
            icon: 'tag',
            label: 'Category'
          },
          {
            description: `${iconSetQuery.data.license.spdx}${iconSetQuery.data.license.osiApproved ? ' (OSI)' : ''}`,
            label: 'License',
            onClick: () => {
              prompt(
                iconSetQuery.data.license.name,
                iconSetQuery.data.license.url
              )
            }
          },
          'Specs',
          {
            description: iconSetQuery.data.grid,
            label: 'Grid'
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

                      if (Object.values(a).every(isSafeInteger)) return a
                    })
                }
              }
            ]
          },
          {
            description: findKey(
              iconSetQuery.data.chars,
              iconName => iconName === iconQuery.data.name
            ),
            label: 'Character',
            get onClick() {
              return () => {
                prompt(capitalCase(iconQuery.data.name), this.description)
              }
            }
          },
          'Misc',
          {
            description: iconAliases.length,
            label: 'Alias',
            menu: iconAliases.flatMap(iconAlias => [
              capitalCase(iconAlias),
              {
                label: 'View',
                onClick: () => {
                  prompt(undefined, iconAlias)
                }
              },
              {
                label: 'Search',
                onClick: () => {
                  searchTerm.set(iconAlias)
                }
              }
            ])
          },
          {
            description: size(iconQuery.data[buildIcon.key].idCases),
            label: 'ID cases',
            menu: pipe(
              iconQuery.data[buildIcon.key].idCases,
              Object.entries,
              map(([a, b]) => ({
                label: sentenceCase(a),
                menu: [
                  b,
                  {
                    label: 'Copy',
                    onClick: () => {
                      copy(b)
                    }
                  }
                ]
              }))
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
            }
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
    )
  })
