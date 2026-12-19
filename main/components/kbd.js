import {isString} from '@sindresorhus/is'
import {detectPlatform, formatForDisplay} from '@tanstack/react-hotkeys'
import {capitalCase} from 'change-case'
import {castArray} from 'es-toolkit/compat'
import {filter, join, pipe, union} from 'es-toolkit/fp'
import {sort} from 'fast-sort'

import {component} from '../hocs'
import {useMemo} from '../hooks/use-memo'
import {copy} from '../misc'
import {Menu} from './menu'
import {ToolbarButton} from './toolbar-button'

const platform = detectPlatform()

const platforms = pipe(
  platform,
  castArray,
  union(sort(['mac', 'windows', 'linux']).asc())
)

const separator = '+'

export const Kbd = Object.assign(
  component(({keys, ...props}) => {
    const hotkey = useMemo(
      () =>
        pipe(
          keys,
          castArray,
          filter(a => isString(a) && a !== 'Unidentified'),
          join(separator)
        ),
      [keys]
    )

    return (
      <Menu
        data={platforms.flatMap(a => {
          const label = Kbd.text(hotkey, {
            platform: a
          })

          return [
            capitalCase(a),
            {
              checked: a === platform,
              label,
              onClick: async () => {
                await copy(label)
              }
            }
          ]
        })}
        render={<ToolbarButton {...props}>{Kbd.text(hotkey)}</ToolbarButton>}
      />
    )
  }),
  {
    text: (hotkey, options) =>
      formatForDisplay(hotkey, {
        platform,
        separatorToken: ` ${separator} `,
        useSymbols: false,
        ...options
      })
  }
)
