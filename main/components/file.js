// https://github.com/pierrecomputer/pierre/tree/a6e7b939af8e934b8c674515252b48bfd5dffe11/packages/theming/src/collections

import {File as PierreFile} from '@pierre/diffs/react'
import {VscodeToolbarContainer} from '@vscode-elements/react-elements'
import {capitalCase} from 'change-case'
import {castArray} from 'es-toolkit/compat'
import {flatMapDeep, omit, pipe} from 'es-toolkit/fp'
import {sort} from 'fast-sort'
import mime from 'mime'

import {component} from '../hocs'
import {useMemo} from '../hooks/use-memo'
import {fileSaver} from '../misc'
import {THEME} from '../misc/constants'
import {pluralize} from '../misc/pluralize'
import {prettyBytes} from '../misc/pretty-bytes'
import {withImmerAtom} from '../misc/with-immer-atom'
import {Clipboard} from './clipboard'
import {Menu} from './menu'
import {Slot} from './slot'
import {useTheme} from './theme'
import {ToolbarButton} from './toolbar-button'

const style = pipe(THEME.CARD_STYLE, omit(['backgroundColor']), a => ({
  ...a,
  maxHeight: 300,
  maxWidth: 450,
  overflow: 'auto'
}))

const LIGHT_SHIKI_THEMES = [
  'ayu-light',
  'catppuccin-latte',
  'everforest-light',
  'github-light',
  'github-light-default',
  'github-light-high-contrast',
  'gruvbox-light-hard',
  'gruvbox-light-medium',
  'gruvbox-light-soft',
  'horizon-bright',
  'kanagawa-lotus',
  'light-plus',
  'material-theme-lighter',
  'min-light',
  'night-owl-light',
  'one-light',
  'rose-pine-dawn',
  'slack-ochin',
  'snazzy-light',
  'solarized-light',
  'vitesse-light'
]

const DARK_SHIKI_THEMES = [
  'andromeeda',
  'aurora-x',
  'ayu-dark',
  'ayu-mirage',
  'catppuccin-frappe',
  'catppuccin-macchiato',
  'catppuccin-mocha',
  'dark-plus',
  'dracula',
  'dracula-soft',
  'everforest-dark',
  'github-dark',
  'github-dark-default',
  'github-dark-dimmed',
  'github-dark-high-contrast',
  'gruvbox-dark-hard',
  'gruvbox-dark-medium',
  'gruvbox-dark-soft',
  'horizon',
  'houston',
  'kanagawa-dragon',
  'kanagawa-wave',
  'laserwave',
  'material-theme',
  'material-theme-darker',
  'material-theme-ocean',
  'material-theme-palenight',
  'min-dark',
  'monokai',
  'night-owl',
  'nord',
  'one-dark-pro',
  'plastic',
  'poimandres',
  'red',
  'rose-pine',
  'rose-pine-moon',
  'slack-dark',
  'solarized-dark',
  'synthwave-84',
  'tokyo-night',
  'vesper',
  'vitesse-black',
  'vitesse-dark'
]

const LIGHT_PIERRE_THEMES = [
  'pierre-light',
  'pierre-light-soft',
  'pierre-light-vibrant',
  'pierre-light-protanopia-deuteranopia',
  'pierre-light-tritanopia'
]

const DARK_PIERRE_THEMES = [
  'pierre-dark',
  'pierre-dark-soft',
  'pierre-dark-vibrant',
  'pierre-dark-protanopia-deuteranopia',
  'pierre-dark-tritanopia'
]

const THEME_DISPLAY_NAMES = {
  'pierre-dark': 'Pierre Dark',
  'pierre-dark-protanopia-deuteranopia':
    'Pierre Dark Protanopia & Deuteranopia',
  'pierre-dark-soft': 'Pierre Dark Soft',
  'pierre-dark-tritanopia': 'Pierre Dark Tritanopia',
  'pierre-dark-vibrant': 'Pierre Dark Vibrant',
  'pierre-light': 'Pierre Light',
  'pierre-light-protanopia-deuteranopia':
    'Pierre Light Protanopia & Deuteranopia',
  'pierre-light-soft': 'Pierre Light Soft',
  'pierre-light-tritanopia': 'Pierre Light Tritanopia',
  'pierre-light-vibrant': 'Pierre Light Vibrant'
}

const useStore = withImmerAtom({
  theme: {
    dark: 'pierre-dark',
    light: 'pierre-light'
  }
})

const Theme = Object.assign(
  component(props => {
    const store = useStore()
    const {theme} = store.useSelectValue('theme')

    return (
      <Menu
        data={Theme.menu.map(({menu, ...rest}) => ({
          menu: pipe(
            menu,
            Object.entries,
            flatMapDeep(([a, b]) =>
              b.map(b => ({
                checked: b === theme[a],
                label: THEME_DISPLAY_NAMES[b] ?? capitalCase(b),
                onClick: () => {
                  store.set(({draft}) => {
                    draft.theme[a] = b
                  })
                }
              }))
            ),
            a => [pluralize(a, 'theme'), ...a]
          ),
          ...rest
        }))}
        render={<ToolbarButton icon='wand' {...props} />}
      />
    )
  }),
  {
    menu: [
      {
        label: 'Light',
        menu: {
          light: sort([...LIGHT_PIERRE_THEMES, ...LIGHT_SHIKI_THEMES]).asc()
        }
      },
      {
        label: 'Dark',
        menu: {
          dark: sort([...DARK_PIERRE_THEMES, ...DARK_SHIKI_THEMES]).asc()
        }
      }
    ]
  }
)

const StyledPierreFile = component(props => {
  const theme = useTheme()
  const {theme: _theme} = useStore().useSelectValue('theme')

  return (
    <Slot style={style}>
      <PierreFile
        options={{
          disableFileHeader: true,
          theme: _theme,
          themeType: theme.isDark ? 'dark' : 'light'
        }}
        {...props}
      />
    </Slot>
  )
})

export const File = component(({contents, name, ...props}) => {
  const blob = useMemo(
    () =>
      pipe(
        contents,
        castArray,
        a =>
          new Blob(a, {
            type: mime.getType(name)
          })
      ),
    [contents]
  )

  return (
    <div
      style={{
        position: 'relative',
        width: 'fit-content'
      }}>
      <StyledPierreFile
        file={{
          contents,
          name,
          ...props
        }}
      />
      <div
        style={{
          display: 'flex',
          insetInline: 0,
          justifyContent: 'space-between',
          position: 'absolute',
          top: 0
        }}>
        <VscodeToolbarContainer>
          <Clipboard value={contents} />
          <ToolbarButton
            icon='download'
            onClick={async () => {
              await fileSaver(blob, name)
            }}>
            {prettyBytes(blob)}
          </ToolbarButton>
        </VscodeToolbarContainer>
        <Theme />
      </div>
    </div>
  )
})
