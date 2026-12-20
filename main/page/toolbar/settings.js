import {useHotkey} from '@tanstack/react-hotkeys'
import {isEqual} from '@ver0/deep-equal'
import {castArray} from 'es-toolkit/compat'
import {map, pipe} from 'es-toolkit/fp'

import {Kbd} from '../../components/kbd'
import {Menu} from '../../components/menu'
import {useTheme} from '../../components/theme'
import {ToolbarButton} from '../../components/toolbar-button'
import {component} from '../../hocs'
import Font from './font'

const useThemeMenu = () => {
  const theme = useTheme()
  const hotkey = 't'

  useHotkey(hotkey, () => {
    theme.set(theme.cycled.peek(1).value)
  })

  return [
    {
      description: Kbd.text(hotkey),
      disabled: true,
      label: 'Theme'
    },
    ...theme.ids.map(themeId => ({
      checked: themeId.value === theme.id,
      label: themeId.label,
      onClick: () => {
        theme.set(themeId.value)
      }
    }))
  ]
}

const useFontMenu = () => {
  const store = Font.useStore()
  const {current} = store.useSelectValue('current')

  return [
    'Font',
    ...pipe(
      Font.families,
      Object.entries,
      map(([a, b]) => {
        const checked = isEqual(current, b)

        return {
          checked,
          label: a,
          menu: pipe(
            b,
            Object.values,
            map(label => ({
              checked,
              disabled: true,
              label
            }))
          ),
          onClick: () => {
            store.set(({draft}) => {
              draft.current = checked ? draft.default : b
            })
          }
        }
      })
    )
  ]
}

export default component(({menu, ...props}) => {
  const themeMenu = useThemeMenu()
  const fontMenu = useFontMenu()

  return (
    <Menu
      data={pipe(menu, castArray, a => [...themeMenu, ...fontMenu, ...a])}
      render={<ToolbarButton icon='settings' {...props} />}
    />
  )
})
